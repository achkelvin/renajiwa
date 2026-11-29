// Tautan dari email admin: /api/testimonials/moderate?id=…&action=approve|reject&sig=…
export default defineEventHandler(async (event) => {
  const { id, action, sig } = getQuery(event) as Record<string, string>
  if (!id || (action !== 'approve' && action !== 'reject') || !verifyModeration(id, action, sig || ''))
    return adminPage(event, 'Tautan tidak valid.', 403)
  const t = await getTestimonial(id)
  if (!t) return adminPage(event, 'Testimoni tidak ditemukan.', 404)
  if (action === 'approve' && (!t.consent || t.display === 'internal'))
    return adminPage(event, 'Ini masukan internal; klien tidak mengizinkan untuk ditampilkan.', 409)

  t.status = action === 'approve' ? 'approved' : 'rejected'
  await saveTestimonial(t)
  // kosongkan cache agar beranda langsung berubah
  const cache = useStorage('cache')
  for (const k of await cache.getKeys('nitro:handlers:testimonials')) await cache.removeItem(k)
  return adminPage(
    event,
    action === 'approve'
      ? SITE.featureFlags.showTestimonials
        ? 'Testimoni disetujui dan tampil di beranda.'
        : 'Testimoni disetujui. Akan tampil setelah fitur testimoni dinyalakan (showTestimonials).'
      : 'Testimoni ditolak dan tidak akan tampil.',
  )
})
