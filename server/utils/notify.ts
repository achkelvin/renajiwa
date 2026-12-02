/**
 * Email untuk setiap pesanan:
 * 1. ke admin — seluruh isi formulir + tautan Konfirmasi / Lepas jadwal
 * 2. ke klien — ringkasan pesanan, rekening tujuan, dan batas bayar
 * Mengembalikan false jika pengiriman gagal; pesanan tetap tercatat.
 */
export async function notifyOrder(o: Order, base: string) {
  const config = useRuntimeConfig()
  const s = serviceById(o.serviceId)!
  const schedule = `${tanggal(o.date)}, ${o.time} WIB`
  const discountNote = o.discount
    ? ` (diskon ${o.discount === 'student' ? 'pelajar/mahasiswa' : 'diaspora'} 10% dari ${rupiah(o.base)} — cek bukti via WhatsApp)`
    : o.person.discount !== 'none'
      ? ' (diskon diminta tetapi tidak berlaku untuk layanan/usia ini)'
      : ''
  const p = o.person
  try {
    await sendMail({
      to: config.adminEmail || 'admin@localhost',
      replyTo: p.email,
      subject: `[${s.name}] ${o.code} — ${p.nickname || p.fullName} — ${schedule}`,
      html: adminEmail(
        `Pesanan baru ${o.code} — menunggu pembayaran`,
        [
          ['ID pesanan', o.code],
          ['Status', o.status],
          ['Layanan', `${s.name} · ${s.minutes} menit`],
          ['Psikolog', SITE.psychologist.name],
          ['Jadwal', schedule],
          ['Total', rupiah(o.total) + discountNote],
          ['Batas bayar', deadlineText(o.payDeadline)],
          ...personRows(p),
          ['Topik', o.topics.join(', ') || '-'],
          [
            'Persetujuan elektronik',
            `${o.signature.name}${o.signature.guardian ? ` (${o.signature.guardian.relation})` : ''} — ${deadlineText(o.signature.at)}`,
          ],
        ],
        [
          { href: orderActionLink(base, o.code, 'confirm'), label: 'Pembayaran sesuai — konfirmasi', primary: true },
          { href: orderActionLink(base, o.code, 'cancel'), label: 'Batalkan & lepas jadwal' },
        ],
      ),
    })
    await sendMail({
      to: p.email,
      subject: o.lang === 'en' ? `Booking ${o.code} — awaiting payment` : `Pesanan ${o.code} — menunggu pembayaran`,
      html: clientEmail(o),
    })
    return true
  } catch (e) {
    console.error(`[mail] gagal mengirim email untuk ${o.code}:`, e)
    return false
  }
}

/** Membersihkan objek data diri dari body permintaan menjadi Person yang rapi. */
export function cleanPerson(p: any): Person {
  const base = emptyPerson()
  for (const k of Object.keys(base) as (keyof Person)[]) (base as any)[k] = typeof p?.[k] === 'string' ? p[k].trim() : ''
  if (!DISCOUNT_OPTIONS.includes(base.discount)) base.discount = 'none'
  return base
}

/** Kabari klien saat status pesanan berubah. Gagal kirim tidak menggagalkan perubahan status. */
export async function notifyStatus(o: Order, status: NotifiedStatus, base: string) {
  try {
    const { subject, html } = statusEmail(o, status, base)
    await sendMail({ to: o.person.email, replyTo: SITE.brand.email, subject, html })
    return true
  } catch (e) {
    console.error(`[mail] gagal mengirim email status ${status} untuk ${o.code}:`, e)
    return false
  }
}
