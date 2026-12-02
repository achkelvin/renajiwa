// POST /api/orders/RJ-XXXXXX/proof — klien menekan "Kirim bukti ke WhatsApp admin".
// Status menjadi "menunggu verifikasi" dan batas bayar berhenti (pesanan tidak dilepas).
export default defineEventHandler(async (event) => {
  const code = String(getRouterParam(event, 'code') ?? '')
  const order = /^RJ-[A-Z0-9]{6}$/.test(code) ? await getOrder(code) : null
  if (!order) throw createError({ statusCode: 404, statusMessage: 'Pesanan tidak ditemukan.' })
  if (order.status === 'menunggu pembayaran') {
    order.status = 'menunggu verifikasi'
    order.proofAt = new Date().toISOString()
    await saveOrder(order)
    await syncSheet(order)
    await notifyStatus(order, 'menunggu verifikasi', process.env.VERCEL ? SITE.brand.siteUrl : getRequestURL(event).origin)
  }
  return { code: order.code, status: order.status }
})
