// Menerima testimoni dari /testimoni (legal v2 bagian F). Disimpan sebagai "pending";
// admin menerima email dengan tautan Setujui / Tolak. "Hanya masukan internal" tidak pernah tampil.
export default defineEventHandler(async (event) => {
  const body = await readBody(event).catch(() => ({}))
  // jebakan bot: kolom tersembunyi harus kosong
  if (body?.website) return { ok: true }

  const lang = toLang(body?.lang)
  const err = (id: string, en: string) => createError({ statusCode: 400, statusMessage: lang === 'en' ? en : id })
  const quote = String(body?.quote ?? '').trim()
  const display = (['initials', 'anonymous', 'internal'] as const).find((d) => d === body?.display)
  const initials = String(body?.initials ?? '').replace(/[^\p{L}.\s]/gu, '').trim().slice(0, 6)
  const email = String(body?.email ?? '').trim().slice(0, 120)
  const service = serviceById(body?.service)?.name

  if (quote.length < 20) throw err('Pengalamanmu minimal 20 karakter.', 'Please write at least 20 characters.')
  if (quote.length > 600) throw err('Pengalamanmu maksimal 600 karakter.', 'Please keep it under 600 characters.')
  if (body?.usedService !== true) throw err('Centang bahwa kamu pernah memakai layanan Rena Jiwa.', 'Please confirm you have used Rena Jiwa.')
  if (!display) throw err('Pilih apakah testimoni boleh ditampilkan.', 'Please choose whether we may show this testimonial.')
  if (display === 'initials' && !initials) throw err('Isi inisialmu, atau pilih tampil tanpa nama.', 'Fill in your initials, or choose anonymous.')
  if (body?.noIdentifying !== true || body?.canWithdraw !== true) throw err('Mohon centang semua pernyataan.', 'Please tick all the statements.')
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw err('Format email tidak valid.', 'Invalid email address.')

  const now = new Date().toISOString()
  const t: StoredTestimonial = {
    id: newId(),
    quote,
    display,
    initials: display === 'initials' ? initials : undefined,
    service,
    email: email || undefined,
    consent: display !== 'internal',
    consentTime: now,
    status: 'pending',
    createdAt: now,
  }
  try {
    await saveTestimonial(t)
  } catch (e) {
    console.error('[testimonials] gagal menyimpan:', e)
    throw createError({
      statusCode: 503,
      statusMessage: lang === 'en' ? 'Could not save right now. Please try again later.' : 'Belum bisa menyimpan. Coba lagi nanti.',
    })
  }

  // email moderasi ke admin
  const base = process.env.VERCEL ? SITE.brand.siteUrl : getRequestURL(event).origin
  const link = (action: 'approve' | 'reject') =>
    `${base}/api/testimonials/moderate?id=${t.id}&action=${action}&sig=${signModeration(t.id, action)}`
  const internal = display === 'internal'
  const title = internal ? 'Masukan internal baru (tidak untuk ditampilkan)' : 'Testimoni baru menunggu persetujuan'
  try {
    await sendMail({
      to: useRuntimeConfig().adminEmail,
      replyTo: t.email,
      subject: `[Rena Jiwa] ${title}`,
      html: adminEmail(
        title,
        [
          ['Tampil sebagai', internal ? 'Tidak ditampilkan (masukan internal)' : displayName(t)],
          ['Layanan', t.service || '-'],
          ['Email (tidak ditampilkan)', t.email || '-'],
          ['Pengalaman', t.quote],
          ['Persetujuan', `Pernah memakai layanan, tanpa detail pengenal, paham boleh menarik — ${deadlineText(now)}`],
        ],
        internal
          ? []
          : [
              { href: link('approve'), label: 'Setujui & tampilkan (setelah disetujui Nadiah)', primary: true },
              { href: link('reject'), label: 'Tolak' },
            ],
      ),
    })
  } catch (e) {
    console.error('[testimonials] email moderasi gagal:', e)
  }
  return { ok: true }
})
