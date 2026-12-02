// Tautan dari email admin: /api/orders/moderate?code=RJ-…&action=confirm|cancel&sig=…
// confirm → "terkonfirmasi"; cancel → "dibatalkan" dan slot dilepas.
export default defineEventHandler(async (event) => {
  const { code, action, sig } = getQuery(event) as Record<string, string>
  if (!code || (action !== 'confirm' && action !== 'cancel') || !verifyModeration(code, `order-${action}`, sig || ''))
    return adminPage(event, 'Tautan tidak valid.', 403)
  const order = await getOrder(code)
  if (!order) return adminPage(event, 'Pesanan tidak ditemukan.', 404)

  const base = process.env.VERCEL ? SITE.brand.siteUrl : getRequestURL(event).origin
  const before = order.status
  if (action === 'confirm') {
    if (order.status === 'dibatalkan')
      return adminPage(event, `${code} sudah dibatalkan dan slotnya dilepas. Buat pesanan baru bila perlu.`, 409)
    order.status = 'terkonfirmasi'
    order.verifiedAt = new Date().toISOString()
    order.proofAt ??= order.verifiedAt
  } else {
    order.status = 'dibatalkan'
    // lepas slot hanya bila masih ditahan oleh pesanan ini
    if ((await kvGet(slotKey(order.slotId))) === order.code) await kvDel(slotKey(order.slotId))
  }
  await saveOrder(order)
  await syncSheet(order)
  // kabari klien hanya bila status benar-benar berubah (tautan bisa diklik dua kali)
  if (order.status !== before) await notifyStatus(order, order.status as NotifiedStatus, base)
  return adminPage(
    event,
    action === 'confirm'
      ? `${code} terkonfirmasi. Kirim link sesi ke klien lewat WhatsApp atau email.`
      : `${code} dibatalkan dan jadwal ${order.date} ${order.time} WIB dilepas.`,
  )
})
