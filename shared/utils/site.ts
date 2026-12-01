// Data situs Rena Jiwa, mengikuti docspec/02_Brief_Website_v2.md (bagian 14).
// Dipakai bersama oleh server (harga, jadwal) dan halaman (tampilan).
// Ubah nilai di sini untuk mengganti harga, diskon, paket, kontak, atau menyalakan fitur.

export type ServiceId = 'voice' | 'video' | 'chat' | 'offline' | 'mhcu'
export type DiscountId = 'none' | 'student' | 'diaspora'
export type PackageId = 'mulai' | 'seimbang' | 'tumbuh' | 'intensif'

export interface SiteService {
  id: ServiceId
  name: string
  minutes: number
  priceIDR: number
  /** bisa dipesan langsung lewat situs */
  bookable: boolean
  discountable: boolean
  /** pemesanan minimal sekian jam sebelum sesi */
  minNoticeHours: number
  /** label "Paling direkomendasikan" */
  recommended?: boolean
}

export interface SitePackage {
  id: PackageId
  name: string
  contents: Partial<Record<ServiceId, number>>
  priceIDR: number
}

export interface Testimonial {
  quote: string
  /** inisial atau "Anonim" */
  name: string
  service?: string
  /** wajib true; testimoni tanpa persetujuan tidak ditampilkan */
  consent: boolean
}

export const SITE = {
  brand: {
    name: 'Rena Jiwa',
    /**
     * Alamat situs (tanpa garis miring di akhir). Sementara memakai subdomain gratis Vercel;
     * ganti ke domain sendiri (mis. https://renajiwa.my.id) setelah dibeli dan dihubungkan.
     */
    siteUrl: 'https://renajiwa.vercel.app',
    tagline: 'Awal baru dimulai dari bercerita',
    instagram: '@rena.jiwa',
    email: 'renajiwa@gmail.com',
  },
  contact: {
    whatsappDisplay: '+62 857-9373-1917',
    whatsapp: '6285793731917',
  },
  featureFlags: {
    /** menu "Pilih Psikolog/Helper" dan jadwal per psikolog — nyalakan saat ada psikolog mitra */
    showPsychologistPicker: false,
    /**
     * Testimoni di beranda dan tautan ke /testimoni (footer, beranda). Nyalakan setelah Nadiah
     * menyetujui tampilannya. Halaman /testimoni tetap bisa dibuka langsung.
     */
    showTestimonials: true,
    /** layanan Offline (Jakarta). false = sembunyikan baris, FAQ, dan tombol "Tanya admin" */
    offlineEnabled: true,
    /** blok diskon dan pilihan diskon di formulir. false = promo selesai */
    discountsEnabled: true,
  },
  /** layanan yang terpilih otomatis saat membuka /konseling */
  defaultService: 'voice' as ServiceId,
  // urutan tampil: Voice, Video, Chat, Offline; MHCU kartu terpisah
  services: [
    { id: 'voice', name: 'Voice Call', minutes: 60, priceIDR: 150000, bookable: true, discountable: true, minNoticeHours: 12, recommended: true },
    { id: 'video', name: 'Video Call', minutes: 60, priceIDR: 200000, bookable: true, discountable: true, minNoticeHours: 12 },
    { id: 'chat', name: 'Chat', minutes: 60, priceIDR: 110000, bookable: true, discountable: true, minNoticeHours: 12 },
    { id: 'offline', name: 'Offline (Jakarta)', minutes: 60, priceIDR: 250000, bookable: false, discountable: false, minNoticeHours: 12 },
    { id: 'mhcu', name: 'MHCU + konsul hasil', minutes: 30, priceIDR: 250000, bookable: true, discountable: false, minNoticeHours: 24 },
  ] as SiteService[],
  discounts: [
    { id: 'student', name: 'Pelajar/Mahasiswa', value: 0.1 },
    { id: 'diaspora', name: 'Diaspora', value: 0.1 },
  ] as { id: Exclude<DiscountId, 'none'>; name: string; value: number }[],
  /** Paket dibeli lewat admin (WhatsApp) dan dicatat manual di Sheet "Paket". */
  packages: [
    { id: 'mulai', name: 'Mulai', contents: { voice: 3 }, priceIDR: 400000 },
    { id: 'seimbang', name: 'Seimbang', contents: { voice: 2, video: 2 }, priceIDR: 600000 },
    { id: 'tumbuh', name: 'Tumbuh', contents: { voice: 4, video: 1, chat: 1 }, priceIDR: 780000 },
    { id: 'intensif', name: 'Intensif', contents: { voice: 4, video: 2 }, priceIDR: 850000 },
  ] as SitePackage[],
  packageValidityMonths: 3,
  /** Vercel Analytics (dipakai app/plugins/analytics.client.ts). */
  analytics: { vercel: true },
  /** Transfer bank. Rekening hanya tampil di ringkasan pesanan (langkah 3) dan email klien. */
  payment: {
    banks: [
      { bank: 'BCA', account: '7180568179', name: 'Nadiah Cahyani' },
      { bank: 'Mandiri', account: '1770011516751', name: 'Nadiah Cahyani' },
    ],
  },
  /** Testimoni tambahan yang ditulis langsung di sini (biasanya kosong; isi lewat /testimoni). */
  testimonials: [] as Testimonial[],
  psychologist: {
    id: 'nadiah',
    name: 'Nadiah Cahyani, S.Psi., M.Psi., Psikolog',
    strpk: 'XY00001618097195',
    sipp: '20240070-2024-01-3924',
    verifyUrl: 'https://v.ipkindonesia.or.id/vkartu/RDQ5MjQ',
    /** Kode QR kartu anggota (gambar di public/brand). */
    verifyQr: '/brand/verify-qr.jpg',
    /** Tautan yang tersimpan di kode QR (HIMPSI). */
    himpsiUrl: 'https://himpsi.or.id/cari-psikolog/hasil?token=rXAW',
  },
  /** Aturan waktu (Asia/Jakarta), brief bagian 8. */
  bookingRules: {
    serviceHours: { weekday: { from: '17:00', to: '21:00' }, weekend: { from: '09:00', to: '21:00' } },
    adminHours: { from: '08:00', to: '21:00' },
    /** jeda setelah sesi (menit) */
    bufferMinutes: 15,
    /** jendela pemesanan (hari ke depan) */
    horizonDays: 30,
    /** batas kirim bukti bayar sejak memesan */
    payWindowHours: 3,
    /** ... bila sesi kurang dari 24 jam lagi */
    payWindowHoursIfUnder24h: 1,
    verifyWindowWorkingHours: 2,
    /** sesi sebelum jam ini: bukti bayar paling lambat `morningProofDeadline` hari sebelumnya */
    morningSessionBefore: '12:00',
    morningProofDeadline: '20:00',
    freeRescheduleHours: 24,
    lateRescheduleFeeIDR: 50000,
  },
  emergency: [
    { country: 'Indonesia', countryEn: 'Indonesia', number: '119' },
    { country: 'Türkiye', countryEn: 'Türkiye', number: '112' },
    { country: 'Uni Eropa', countryEn: 'European Union', number: '112' },
    { country: 'Amerika Serikat', countryEn: 'United States', number: '988' },
    { country: 'Inggris', countryEn: 'United Kingdom', number: 'Samaritans 116 123' },
    { country: 'Australia', countryEn: 'Australia', number: 'Lifeline 13 11 14' },
  ],
}

/** Layanan yang tampil (Offline disembunyikan bila flag mati). */
export const visibleServices = () =>
  SITE.services.filter((s) => s.id !== 'offline' || SITE.featureFlags.offlineEnabled)

export const serviceById = (id: unknown) => SITE.services.find((s) => s.id === id)
export const packageById = (id: unknown) => SITE.packages.find((p) => p.id === id)

/** Harga normal isi paket (jumlah harga satuan). */
export const packageNormalPrice = (p: SitePackage) =>
  Object.entries(p.contents).reduce((sum, [id, n]) => sum + (serviceById(id)?.priceIDR ?? 0) * (n ?? 0), 0)

/** Persen hemat paket, dibulatkan ke bawah (mis. 11). */
export const packageSavingPct = (p: SitePackage) => Math.floor((1 - p.priceIDR / packageNormalPrice(p)) * 100)

/**
 * Harga akhir sebuah layanan. Diskon hanya untuk layanan yang bisa didiskon,
 * selama promo masih tercantum (`discountsEnabled`), satu diskon per sesi.
 * Diskon pelajar tidak berlaku bila klien di bawah 18 tahun (didaftarkan orang tua/wali).
 */
export function priceFor(serviceId: ServiceId, discount: DiscountId = 'none', isMinor = false) {
  const s = serviceById(serviceId)
  if (!s) return { base: 0, total: 0, discountApplied: null as null | DiscountId }
  const d = SITE.discounts.find((x) => x.id === discount)
  const eligible = !!d && s.discountable && SITE.featureFlags.discountsEnabled && !(discount === 'student' && isMinor)
  const total = eligible ? Math.round(s.priceIDR * (1 - d!.value)) : s.priceIDR
  return { base: s.priceIDR, total, discountApplied: eligible ? discount : null }
}

const WIB_MS = 7 * 3600_000

/** Waktu mulai sesi (UTC ms) dari tanggal dan jam WIB. */
export const wibToMs = (date: string, time: string) => Date.parse(`${date}T${time}:00+07:00`)

/** Tanggal "YYYY-MM-DD" dan jam "HH:MM" WIB dari waktu UTC ms. */
export function msToWib(ms: number) {
  const iso = new Date(ms + WIB_MS).toISOString()
  return { date: iso.slice(0, 10), time: iso.slice(11, 16) }
}

/**
 * Batas kirim bukti bayar untuk pesanan yang dibuat `nowMs` untuk sesi `startMs`:
 * 3 jam (1 jam bila sesi kurang dari 24 jam lagi), dan untuk sesi sebelum 12.00 WIB
 * paling lambat 20.00 WIB hari sebelumnya. Tidak pernah melewati waktu mulai sesi.
 */
export function payDeadlineFor(startMs: number, nowMs = Date.now()) {
  const r = SITE.bookingRules
  const hours = startMs - nowMs < 24 * 3600_000 ? r.payWindowHoursIfUnder24h : r.payWindowHours
  let deadline = nowMs + hours * 3600_000
  const { date, time } = msToWib(startMs)
  if (time < r.morningSessionBefore) {
    const prevDay = msToWib(Date.parse(`${date}T00:00:00+07:00`) - 1).date
    deadline = Math.min(deadline, wibToMs(prevDay, r.morningProofDeadline))
  }
  return Math.min(deadline, startMs)
}

/** Tautan WhatsApp admin dengan pesan terisi. */
export const waLink = (text: string) => `https://wa.me/${SITE.contact.whatsapp}?text=${encodeURIComponent(text)}`
