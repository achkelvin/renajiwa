// Penyimpanan kecil bersama: Upstash Redis lewat REST (Vercel → Storage → Upstash Redis mengisi
// KV_REST_API_URL dan KV_REST_API_TOKEN). Tanpa variabel itu (lokal): file .data/kv.json.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

function redis() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
  return url && token ? { url, token } : null
}

async function cmd<T>(args: (string | number)[]): Promise<T> {
  const r = redis()!
  const res = await $fetch<{ result: T }>(r.url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${r.token}` },
    body: args.map(String),
  })
  return res.result
}

// ---- cadangan lokal (pengembangan) ----
const FILE = join(process.cwd(), '.data', 'kv.json')
type Local = { str: Record<string, { v: string; exp?: number }>; hash: Record<string, Record<string, string>> }
let cache: Local | null = null
async function local(): Promise<Local> {
  if (cache) return cache
  try {
    cache = JSON.parse(await readFile(FILE, 'utf8'))
  } catch {
    cache = { str: {}, hash: {} }
  }
  return cache!
}
async function persist() {
  if (process.env.VERCEL) throw new Error('Penyimpanan belum diatur: hubungkan Upstash Redis di Vercel.')
  await mkdir(join(process.cwd(), '.data'), { recursive: true })
  await writeFile(FILE, JSON.stringify(cache, null, 2))
}
const alive = (e?: { exp?: number }) => !!e && (!e.exp || e.exp > Date.now())

/** Simpan nilai. `nx` = hanya bila belum ada (untuk menahan slot). Mengembalikan false bila sudah ada. */
export async function kvSet(key: string, value: string, opts: { nx?: boolean; exSeconds?: number } = {}) {
  if (redis()) {
    const args: (string | number)[] = ['SET', key, value]
    if (opts.exSeconds) args.push('EX', Math.max(1, Math.ceil(opts.exSeconds)))
    if (opts.nx) args.push('NX')
    return (await cmd<string | null>(args)) === 'OK'
  }
  const db = await local()
  if (opts.nx && alive(db.str[key])) return false
  db.str[key] = { v: value, exp: opts.exSeconds ? Date.now() + opts.exSeconds * 1000 : undefined }
  await persist()
  return true
}

export async function kvGet(key: string) {
  if (redis()) return cmd<string | null>(['GET', key])
  const e = (await local()).str[key]
  return alive(e) ? e!.v : null
}

export async function kvDel(key: string) {
  if (redis()) return void (await cmd(['DEL', key]))
  delete (await local()).str[key]
  await persist()
}

/** Nilai beberapa kunci sekaligus (null bila tidak ada). */
export async function kvMGet(keys: string[]): Promise<(string | null)[]> {
  if (!keys.length) return []
  if (redis()) return cmd<(string | null)[]>(['MGET', ...keys])
  const db = await local()
  return keys.map((k) => (alive(db.str[k]) ? db.str[k]!.v : null))
}

export async function hGet(hash: string, field: string) {
  if (redis()) return cmd<string | null>(['HGET', hash, field])
  return (await local()).hash[hash]?.[field] ?? null
}

export async function hSet(hash: string, field: string, value: string) {
  if (redis()) return void (await cmd(['HSET', hash, field, value]))
  const db = await local()
  ;(db.hash[hash] ??= {})[field] = value
  await persist()
}

export async function hValues(hash: string): Promise<string[]> {
  if (redis()) return (await cmd<string[]>(['HVALS', hash])) ?? []
  return Object.values((await local()).hash[hash] ?? {})
}
