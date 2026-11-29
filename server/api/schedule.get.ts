// GET /api/schedule?service=voice — jadwal yang bisa dipesan untuk layanan itu.
export default defineEventHandler(async (event) => {
  const service = serviceById(getQuery(event).service) ?? serviceById(SITE.defaultService)!
  return {
    psychologist: { id: SITE.psychologist.id, name: SITE.psychologist.name },
    serviceId: service.id,
    schedules: await buildSchedule(service.id),
  }
})
