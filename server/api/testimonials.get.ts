// Testimoni yang tampil di beranda: kiriman /testimoni yang disetujui admin dan klien izinkan tampil,
// ditambah SITE.testimonials. Kosong selama flag showTestimonials mati. Cache 5 menit.
export default defineCachedEventHandler(
  async () => {
    if (!SITE.featureFlags.showTestimonials) return []
    const local = SITE.testimonials.filter((t) => t.consent === true)
    try {
      const approved = (await allTestimonials())
        .filter((t) => t.status === 'approved' && t.consent === true && t.display !== 'internal')
        .map((t) => ({ quote: t.quote, name: displayName(t), service: t.service, consent: true }))
      return [...approved, ...local]
    } catch (e) {
      console.warn('[testimonials] gagal membaca penyimpanan:', (e as Error).message)
      return local
    }
  },
  { maxAge: 300, swr: true, name: 'testimonials', getKey: () => 'approved' },
)
