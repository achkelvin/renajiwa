// Pesanan (docspec 01_Catatan_Perubahan_Web bagian C):
// menunggu pembayaran → menunggu verifikasi → terkonfirmasi | dibatalkan.
// Tahap 1: admin mengubah status lewat tautan di email; slot dilepas saat dibatalkan.

export type OrderStatus = 'menunggu pembayaran' | 'menunggu verifikasi' | 'terkonfirmasi' | 'dibatalkan'

export interface Order {
  code: string
  createdAt: string
  status: OrderStatus
  serviceId: ServiceId
  slotId: string
  date: string
  time: string
  base: number
  total: number
  discount: DiscountId | null
  /** batas kirim bukti bayar (ISO) */
  payDeadline: string
  proofAt?: string
  verifiedAt?: string
  person: Person
  topics: string[]
  /** tanda persetujuan elektronik: nama yang diketik + waktu server */
  signature: { name: string; at: string; guardian?: { name: string; relation: string } }
  lang: Lang
}

const HASH = 'renajiwa:orders'

export async function getOrder(code: string) {
  const raw = await hGet(HASH, code)
  return raw ? (JSON.parse(raw) as Order) : null
}

export const saveOrder = (o: Order) => hSet(HASH, o.code, JSON.stringify(o))

/** Tautan aksi admin di email (ditandatangani). */
export function orderActionLink(base: string, code: string, action: 'confirm' | 'cancel') {
  return `${base}/api/orders/moderate?code=${code}&action=${action}&sig=${signModeration(code, `order-${action}`)}`
}

const fmtWib = (iso: string) => {
  const { date, time } = msToWib(Date.parse(iso))
  return `${date} ${time}`
}

const DISCOUNT_SHEET: Record<string, string> = { none: 'tidak ada', student: 'pelajar/mahasiswa', diaspora: 'diaspora' }

/**
 * Baris untuk Google Sheet "Pendaftaran" (docspec 05_Template_Sheet_Pendaftaran.xlsx).
 * Kunci = judul kolom. "Harga normal" dan "Harga bayar" diisi rumus di Sheet, jadi tidak dikirim.
 */
export function sheetRow(o: Order): Record<string, string | number> {
  const p = o.person
  return {
    'ID': o.code,
    'Waktu daftar': fmtWib(o.createdAt),
    'Nama panggilan': p.nickname || p.fullName,
    'WhatsApp': p.whatsapp,
    'Email': p.email,
    'Kota/negara': `${p.city}, ${p.country}`,
    'Usia (18+/<18)': isMinor(p.birthDate) ? '<18' : '18+',
    'Anak ke': Number(p.siblingOrder),
    'Dari (bersaudara)': Number(p.siblingTotal),
    'Layanan': serviceById(o.serviceId)?.name.replace(' Call', '').replace(' (Jakarta)', '') ?? o.serviceId,
    'Tanggal sesi': o.date,
    'Jam (WIB)': o.time,
    'Kategori diskon': DISCOUNT_SHEET[p.discount] ?? 'tidak ada',
    'Topik umum': o.topics.join(', '),
    'Pernah konseling': p.counseledBefore,
    'Status': o.status,
    'Batas bayar': fmtWib(o.payDeadline),
    'Bukti diterima': o.proofAt ? fmtWib(o.proofAt) : '',
    'Diverifikasi': o.verifiedAt ? fmtWib(o.verifiedAt) : '',
    'Persetujuan (nama diketik)': o.signature.guardian
      ? `${o.signature.name} (${o.signature.guardian.relation})`
      : o.signature.name,
    'Waktu persetujuan': fmtWib(o.signature.at),
  }
}

/**
 * Kirim ke Google Sheet lewat Apps Script web app (NUXT_SHEET_WEBHOOK_URL).
 * Kosong = dilewati (email tetap terkirim). Gagal tidak membatalkan pesanan.
 */
export async function syncSheet(o: Order) {
  const { sheetWebhookUrl, sheetWebhookSecret } = useRuntimeConfig()
  if (!sheetWebhookUrl) return false
  try {
    await $fetch(sheetWebhookUrl, {
      method: 'POST',
      body: { secret: sheetWebhookSecret, id: o.code, row: sheetRow(o) },
      timeout: 8000,
    })
    return true
  } catch (e) {
    console.error(`[sheet] gagal menulis ${o.code}:`, (e as Error).message)
    return false
  }
}
