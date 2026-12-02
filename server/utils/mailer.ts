import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import nodemailer from 'nodemailer'

export interface Mail {
  to: string
  subject: string
  html: string
  replyTo?: string
}

let transporter: nodemailer.Transporter | null = null

function getTransporter() {
  const { smtp } = useRuntimeConfig()
  if (!smtp.host) return null
  transporter ??= nodemailer.createTransport({
    host: smtp.host,
    port: Number(smtp.port) || 587,
    secure: Number(smtp.port) === 465,
    auth: smtp.user ? { user: smtp.user, pass: smtp.pass } : undefined,
  })
  return transporter
}

/**
 * Mengirim email lewat SMTP. Jika SMTP belum diatur (mode pengembangan),
 * email disimpan sebagai file HTML di folder `.outbox/` agar bisa dicek.
 */
export async function sendMail(mail: Mail) {
  const t = getTransporter()
  if (!t) {
    const dir = join(process.cwd(), '.outbox')
    await mkdir(dir, { recursive: true })
    const html = mail.html
    const file = join(dir, `${Date.now()}-${mail.to.replace(/[^a-z0-9]/gi, '_')}.html`)
    await writeFile(file, `<!-- To: ${mail.to} | Subject: ${mail.subject} -->\n${html}`)
    console.info(`[mail] SMTP belum diatur, email disimpan ke ${file}`)
    return
  }
  await t.sendMail({
    from: useRuntimeConfig().smtp.from || useRuntimeConfig().smtp.user,
    to: mail.to,
    replyTo: mail.replyTo,
    subject: mail.subject,
    html: mail.html,
  })
}

// ---- Template ---------------------------------------------------------------

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

export const rupiah = (n: number) => 'Rp' + n.toLocaleString('id-ID')

export const tanggal = (date: string, lang: Lang = 'id') =>
  new Date(date + 'T00:00:00Z').toLocaleDateString(lang === 'en' ? 'en-GB' : 'id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  })

function table(rows: [string, unknown][]) {
  return `<table cellpadding="8" style="border-collapse:collapse;width:100%;font-size:14px">${rows
    .map(
      ([k, v]) =>
        `<tr><td style="border-bottom:1px solid #eee;color:#666;width:35%;vertical-align:top">${esc(k)}</td><td style="border-bottom:1px solid #eee;white-space:pre-wrap">${esc(v)}</td></tr>`,
    )
    .join('')}</table>`
}

function layout(title: string, body: string, lang: Lang = 'id') {
  return `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#1f2a28">
  <h2 style="color:#1e554d">${esc(title)}</h2>${body}
  <p style="font-size:12px;color:#888;margin-top:32px">${MAIL[lang].footer}</p></div>`
}

/** "Senin, 7 Desember 2026, 20.15 WIB" dari waktu ISO. */
export function deadlineText(iso: string, lang: Lang = 'id') {
  const { date, time } = msToWib(Date.parse(iso))
  return `${tanggal(date, lang)}, ${time} WIB`
}

/** Teks email ke klien dalam dua bahasa. Email ke admin selalu bahasa Indonesia. */
const MAIL = {
  id: {
    footer: 'Rena Jiwa — email ini dikirim otomatis. Layanan ini bukan layanan gawat darurat.',
    hello: (n: string) => `Halo ${n}, pesananmu kami terima`,
    code: 'ID pesanan',
    service: 'Layanan',
    schedule: 'Jadwal',
    price: 'Harga',
    payTitle: 'Pembayaran',
    payLead: (a: string) => `Transfer <b>${a}</b> ke salah satu rekening berikut (a.n. Nadiah Cahyani):`,
    deadline: (d: string) => `<b>Bayar sebelum: ${d}.</b> Setelah batas ini, jadwal dilepas.`,
    after: (wa: string) =>
      `Setelah transfer, kirim bukti pembayaran beserta ID pesanan ke WhatsApp admin <b>${wa}</b>. Kami verifikasi paling lama 2 jam kerja (08.00–21.00 WIB). Metode pembayaran lain? Tanyakan ke admin. Biaya transfer ditanggung pengirim.`,
    reschedule: 'Ganti jadwal gratis jika lebih dari 24 jam sebelum sesi. Kurang dari itu: biaya admin Rp50.000 atau sesi dianggap terpakai.',
  },
  en: {
    footer: 'Rena Jiwa — this email was sent automatically. This is not an emergency service.',
    hello: (n: string) => `Hi ${n}, we've received your booking`,
    code: 'Booking ID',
    service: 'Service',
    schedule: 'Time',
    price: 'Price',
    payTitle: 'Payment',
    payLead: (a: string) => `Transfer <b>${a}</b> to one of these accounts (account name Nadiah Cahyani):`,
    deadline: (d: string) => `<b>Pay before: ${d}.</b> After this time, the slot is released.`,
    after: (wa: string) =>
      `After transferring, send the receipt with your booking ID to the admin on WhatsApp <b>${wa}</b>. We verify it within 2 working hours (08:00–21:00 WIB). Another payment method? Ask the admin. Transfer fees are paid by the sender.`,
    reschedule: 'Rescheduling is free more than 24 hours before the session. Within 24 hours: a Rp50,000 admin fee or the session counts as used.',
  },
}

/** Email ke admin: seluruh isi formulir, dengan tombol aksi opsional. */
export function adminEmail(title: string, rows: [string, unknown][], actions: { href: string; label: string; primary?: boolean }[] = []) {
  const buttons = actions.length
    ? `<p style="margin:24px 0">${actions
        .map((a) =>
          a.primary
            ? `<a href="${esc(a.href)}" style="background:#384538;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;display:inline-block;margin:0 8px 8px 0">${esc(a.label)}</a>`
            : `<a href="${esc(a.href)}" style="color:#a9532b;display:inline-block;padding:10px 0">${esc(a.label)}</a>`,
        )
        .join('')}</p>`
    : ''
  return layout(title, buttons + table(rows))
}

/** Email ke klien: ringkasan pesanan + rekening + batas bayar. */
export function clientEmail(o: Order) {
  const t = MAIL[o.lang]
  const s = serviceById(o.serviceId)!
  const name = o.person.nickname || o.person.fullName
  return layout(
    t.hello(name),
    `<p>${t.code}: <b style="font-size:18px;letter-spacing:2px">${esc(o.code)}</b></p>
    ${table([
      [t.service, `${s.name} · ${s.minutes} ${o.lang === 'en' ? 'min' : 'menit'}`],
      [t.schedule, `${tanggal(o.date, o.lang)}, ${o.time} WIB`],
      [t.price, rupiah(o.total) + (o.discount ? ` (${o.lang === 'en' ? 'was' : 'dari'} ${rupiah(o.base)})` : '')],
    ])}
    <h3 style="margin-top:24px">${t.payTitle}</h3>
    <p>${t.payLead(rupiah(o.total))}</p>
    ${table(SITE.payment.banks.map((b) => [b.bank, b.account]))}
    <p>${t.deadline(deadlineText(o.payDeadline, o.lang))}</p>
    <p>${t.after(esc(SITE.contact.whatsappDisplay))}</p>
    <p style="font-size:13px;color:#666">${t.reschedule}</p>`,
    o.lang,
  )
}

/** Teks email perubahan status pesanan ke klien. */
const STATUS_MAIL = {
  id: {
    'menunggu verifikasi': {
      subject: (c: string) => `Pesanan ${c} — bukti pembayaran sedang dicek`,
      title: (n: string) => `Terima kasih, ${n}`,
      body: 'Bukti pembayaranmu sedang kami cek. Kami kabari lagi lewat email setelah pembayaran terverifikasi (paling lama 2 jam kerja, 08.00–21.00 WIB). Jadwalmu tetap kami tahan.',
    },
    terkonfirmasi: {
      subject: (c: string) => `Pesanan ${c} — sesi terkonfirmasi`,
      title: (n: string) => `${n}, sesimu terkonfirmasi`,
      body: 'Pembayaran sudah kami terima. Link sesi akan dikirim admin lewat WhatsApp atau email sebelum sesi dimulai. Simpan ID pesanan ini.',
    },
    dibatalkan: {
      subject: (c: string) => `Pesanan ${c} — dibatalkan`,
      title: (n: string) => `${n}, pesananmu dibatalkan`,
      body: 'Pesanan ini dibatalkan dan jadwalnya sudah dilepas. Jika kamu sudah transfer atau merasa ini keliru, hubungi admin lewat WhatsApp. Kamu bisa memesan jadwal baru kapan saja:',
    },
  },
  en: {
    'menunggu verifikasi': {
      subject: (c: string) => `Booking ${c} — checking your payment`,
      title: (n: string) => `Thank you, ${n}`,
      body: "We're checking your payment receipt and will email you once it's verified (within 2 working hours, 08:00–21:00 WIB). Your slot stays reserved.",
    },
    terkonfirmasi: {
      subject: (c: string) => `Booking ${c} — session confirmed`,
      title: (n: string) => `${n}, your session is confirmed`,
      body: "We've received your payment. The admin will send the session link by WhatsApp or email before the session starts. Keep this booking ID.",
    },
    dibatalkan: {
      subject: (c: string) => `Booking ${c} — cancelled`,
      title: (n: string) => `${n}, your booking was cancelled`,
      body: "This booking was cancelled and its slot released. If you've already paid or think this is a mistake, contact the admin on WhatsApp. You can book a new time anytime:",
    },
  },
} as const

export type NotifiedStatus = keyof (typeof STATUS_MAIL)['id']

/** Email ke klien saat status pesanan berubah. */
export function statusEmail(o: Order, status: NotifiedStatus, base: string) {
  const t = MAIL[o.lang]
  const m = STATUS_MAIL[o.lang][status]
  const s = serviceById(o.serviceId)!
  const name = o.person.nickname || o.person.fullName
  const rebook = status === 'dibatalkan' ? ` <a href="${esc(base)}/konseling" style="color:#a9532b">${esc(base)}/konseling</a>` : ''
  return {
    subject: m.subject(o.code),
    html: layout(
      m.title(name),
      `<p>${m.body}${rebook}</p>
      ${table([
        [t.code, o.code],
        [t.service, `${s.name} · ${s.minutes} ${o.lang === 'en' ? 'min' : 'menit'}`],
        [t.schedule, `${tanggal(o.date, o.lang)}, ${o.time} WIB`],
      ])}
      <p>WhatsApp admin: <b>${esc(SITE.contact.whatsappDisplay)}</b></p>
      ${status === 'terkonfirmasi' ? `<p style="font-size:13px;color:#666">${t.reschedule}</p>` : ''}`,
      o.lang,
    ),
  }
}
