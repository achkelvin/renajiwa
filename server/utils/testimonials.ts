// Testimoni dari formulir /testimoni (docspec 03_Draf_Legal_v2 bagian F).
// Disimpan lewat server/utils/kv.ts; tampil hanya setelah admin menyetujui lewat tautan email.
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

/** Cara tampil: inisial, anonim, atau hanya masukan internal (tidak pernah tampil). */
export type TestimonialDisplay = 'initials' | 'anonymous' | 'internal'

export interface StoredTestimonial {
  id: string
  quote: string
  display: TestimonialDisplay
  /** inisial bila display = initials */
  initials?: string
  service?: string
  email?: string
  /** klien setuju ditampilkan (false untuk "hanya masukan internal") */
  consent: boolean
  consentTime: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt: string
}

const HASH = 'renajiwa:testimonials'

export async function allTestimonials(): Promise<StoredTestimonial[]> {
  const list = (await hValues(HASH)).map((v) => JSON.parse(v) as StoredTestimonial)
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function getTestimonial(id: string) {
  const raw = await hGet(HASH, id)
  return raw ? (JSON.parse(raw) as StoredTestimonial) : null
}

export const saveTestimonial = (t: StoredTestimonial) => hSet(HASH, t.id, JSON.stringify(t))

export const newId = () => Date.now().toString(36) + randomBytes(4).toString('hex')

/** Nama yang tampil di situs. */
export const displayName = (t: StoredTestimonial) => (t.display === 'initials' && t.initials ? t.initials : 'Anonim')

/** Tanda tangan untuk tautan admin di email (testimoni dan pesanan). */
function secret() {
  const s = useRuntimeConfig().testimonialsSecret
  if (!s && process.env.VERCEL) throw new Error('NUXT_TESTIMONIALS_SECRET belum diisi')
  return s || 'dev-secret'
}

export const signModeration = (id: string, action: string) =>
  createHmac('sha256', secret()).update(`${id}:${action}`).digest('hex').slice(0, 32)

export function verifyModeration(id: string, action: string, sig: string) {
  const a = Buffer.from(signModeration(id, action))
  const b = Buffer.from(String(sig))
  return a.length === b.length && timingSafeEqual(a, b)
}

/** Halaman HTML kecil untuk hasil klik tautan admin. */
export function adminPage(event: Parameters<typeof setHeader>[0], msg: string, status = 200) {
  setResponseStatus(event, status)
  setHeader(event, 'content-type', 'text/html; charset=utf-8')
  return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<body style="font-family:system-ui;background:#f5f1e8;color:#384538;display:grid;place-items:center;min-height:90vh">
<div style="max-width:420px;text-align:center"><h1 style="font-size:22px">${msg}</h1>
<p><a href="/" style="color:#a9532b">Buka situs Rena Jiwa</a></p></div></body>`
}
