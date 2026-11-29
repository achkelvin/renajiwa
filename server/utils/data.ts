// Jadwal psikolog (docspec 02_Brief_Website_v2 bagian 8).
// Harga, jam layanan, dan aturan waktu diatur di shared/utils/site.ts.
// Slot yang sedang ditahan pesanan disimpan di kv (Upstash Redis), jadi tidak tampil ke orang lain.

export interface Slot {
  id: string
  time: string // HH:MM WIB
  available: boolean
}
export interface ScheduleDay {
  date: string // YYYY-MM-DD (WIB)
  slots: Slot[]
}

const toMin = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5))
const toHHMM = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

/** Kunci penahan slot di kv. */
export const slotKey = (slotId: string) => `renajiwa:slot:${slotId}`

/** Jam mulai sesi dalam satu hari: sesi 60 menit + jeda, selama masih selesai sebelum jam tutup. */
function startTimes(from: string, to: string) {
  const { bufferMinutes } = SITE.bookingRules
  const out: number[] = []
  for (let t = toMin(from); t + 60 <= toMin(to); t += 60 + bufferMinutes) out.push(t)
  return out
}

/**
 * Apakah slot masih boleh dipesan sekarang:
 * - minimal `minNoticeHours` sebelum sesi (12 jam; MHCU 24 jam),
 * - sesi sebelum 12.00 WIB tidak bisa dipesan setelah 20.00 WIB hari sebelumnya
 *   (bukti bayar harus masuk paling lambat jam itu).
 */
export function bookableNow(date: string, time: string, minNoticeHours: number, now = Date.now()) {
  const start = wibToMs(date, time)
  if (start < now + minNoticeHours * 3600_000) return false
  const r = SITE.bookingRules
  if (time < r.morningSessionBefore) {
    const prevDay = msToWib(wibToMs(date, '00:00') - 1).date
    if (now >= wibToMs(prevDay, r.morningProofDeadline)) return false
  }
  return true
}

/** Slot (tanpa status tahan) untuk `horizonDays` ke depan, mengikuti aturan layanan. */
function rawSchedule(serviceId: ServiceId, now = Date.now()) {
  const { serviceHours, horizonDays } = SITE.bookingRules
  const notice = serviceById(serviceId)?.minNoticeHours ?? 12
  const pid = SITE.psychologist.id
  const today = msToWib(now).date
  const out: { date: string; slots: { id: string; time: string }[] }[] = []
  for (let i = 0; i < horizonDays; i++) {
    const d = new Date(Date.parse(`${today}T00:00:00Z`) + i * 86400_000)
    const date = d.toISOString().slice(0, 10)
    const weekend = d.getUTCDay() === 0 || d.getUTCDay() === 6
    const hours = weekend ? serviceHours.weekend : serviceHours.weekday
    const slots = startTimes(hours.from, hours.to)
      .map(toHHMM)
      .filter((time) => bookableNow(date, time, notice, now))
      .map((time) => ({ id: `${pid}_${date}_${time.replace(':', '')}`, time }))
    if (slots.length) out.push({ date, slots })
  }
  return out
}

/** Jadwal untuk sebuah layanan, dengan slot yang sedang ditahan ditandai tidak tersedia. */
export async function buildSchedule(serviceId: ServiceId, now = Date.now()): Promise<ScheduleDay[]> {
  const days = rawSchedule(serviceId, now)
  const ids = days.flatMap((d) => d.slots.map((s) => s.id))
  let held: (string | null)[] = []
  try {
    held = await kvMGet(ids.map(slotKey))
  } catch (e) {
    console.warn('[schedule] gagal membaca slot yang ditahan:', (e as Error).message)
  }
  const heldSet = new Set(ids.filter((_, i) => held[i]))
  return days.map((d) => ({ date: d.date, slots: d.slots.map((s) => ({ ...s, available: !heldSet.has(s.id) })) }))
}

/** Cari slot yang masih boleh dipesan untuk layanan ini (tanpa cek tahan). */
export function findSlot(serviceId: ServiceId, slotId: string, now = Date.now()) {
  for (const day of rawSchedule(serviceId, now)) {
    const slot = day.slots.find((s) => s.id === slotId)
    if (slot) return { date: day.date, time: slot.time }
  }
  return null
}

/** Kode pesanan, mis. RJ-7K2Q9M. */
export function newCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let s = ''
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)]
  return `RJ-${s}`
}
