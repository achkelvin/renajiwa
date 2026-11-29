/**
 * Membuat pesanan: Voice, Video, Chat, atau MHCU + konsul hasil.
 * Offline (Jakarta) tidak bisa dipesan di sini — by request lewat WhatsApp admin.
 * Status awal "menunggu pembayaran"; slot ditahan sampai admin melepasnya (dibatalkan).
 */
export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const fail = (statusCode: number, statusMessage: string) =>
    createError({ statusCode, statusMessage, message: statusMessage })
  const unavailable = (lang: Lang) =>
    fail(503, lang === 'en' ? 'Booking is temporarily unavailable. Please contact the admin on WhatsApp.' : 'Pemesanan sedang tidak bisa diproses. Hubungi admin lewat WhatsApp.')

  const lang = toLang(body?.lang)
  const service = serviceById(body?.serviceId)
  if (!service) throw fail(400, errorText('service', lang))
  if (!service.bookable) throw fail(400, errorText('notBookable', lang))

  const invalid = personError(body?.person, lang)
  if (invalid) throw fail(400, invalid)
  const person = cleanPerson(body.person)
  if (!SITE.featureFlags.discountsEnabled) person.discount = 'none'
  const minor = isMinor(person.birthDate)
  if (body.consent !== true) throw fail(400, errorText('consent', lang))

  // tanda persetujuan elektronik (legal bagian C dan D)
  const signName = String(body.signature ?? '').trim().slice(0, 80)
  if (signName.length < 3) throw fail(400, errorText(minor ? 'guardianSignature' : 'signature', lang))
  if (minor && body.guardianConsent !== true) throw fail(400, errorText('guardianConsent', lang))
  const relation = body.guardianRelation === 'wali' ? 'wali' : 'orang tua'

  const found = typeof body.slotId === 'string' ? findSlot(service.id, body.slotId) : null
  if (!found) throw fail(400, errorText('slot', lang))

  const now = Date.now()
  const startMs = wibToMs(found.date, found.time)
  const code = newCode()
  // tahan slot sampai sesi dimulai; admin melepasnya bila pesanan dibatalkan
  let held = false
  try {
    held = await kvSet(slotKey(body.slotId), code, { nx: true, exSeconds: (startMs - now) / 1000 })
  } catch (e) {
    console.error('[bookings] gagal menahan slot:', e)
    throw unavailable(lang)
  }
  if (!held) throw fail(409, errorText('taken', lang))

  const price = priceFor(service.id, person.discount, minor)
  const topics: string[] = Array.isArray(body.topics)
    ? body.topics.filter((t: unknown) => TOPICS.includes(t as any)).slice(0, TOPICS.length)
    : []

  const at = new Date(now).toISOString()
  const order: Order = {
    code,
    createdAt: at,
    status: 'menunggu pembayaran',
    serviceId: service.id,
    slotId: body.slotId,
    date: found.date,
    time: found.time,
    base: price.base,
    total: price.total,
    discount: price.discountApplied,
    payDeadline: new Date(payDeadlineFor(startMs, now)).toISOString(),
    person,
    topics,
    signature: { name: signName, at, ...(minor ? { guardian: { name: signName, relation } } : {}) },
    lang,
  }
  try {
    await saveOrder(order)
  } catch (e) {
    await kvDel(slotKey(body.slotId)).catch(() => {})
    console.error('[bookings] gagal menyimpan pesanan:', e)
    throw unavailable(lang)
  }

  const base = process.env.VERCEL ? SITE.brand.siteUrl : getRequestURL(event).origin
  const [emailSent, sheetSynced] = await Promise.all([notifyOrder(order, base), syncSheet(order)])

  return {
    code,
    status: order.status,
    serviceId: service.id,
    date: found.date,
    time: found.time,
    base: price.base,
    total: price.total,
    discountApplied: price.discountApplied,
    payDeadline: order.payDeadline,
    emailSent,
    sheetSynced,
  }
})
