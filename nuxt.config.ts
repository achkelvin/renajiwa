import { defineNuxtConfig } from 'nuxt/config'

export default defineNuxtConfig({
  compatibilityDate: '2026-01-01',
  modules: ['@nuxtjs/tailwindcss'],
  devtools: { enabled: false },
  // Nilai diisi lewat .env (lihat .env.example). Contoh: NUXT_SMTP_HOST, NUXT_ADMIN_EMAIL.
  runtimeConfig: {
    smtp: { host: '', port: '587', user: '', pass: '', from: '' },
    // alamat penerima formulir; bawaan dari brief, bisa ditimpa NUXT_ADMIN_EMAIL
    adminEmail: 'renajiwa@gmail.com',
    // kunci rahasia untuk tautan admin di email (testimoni dan pesanan). NUXT_TESTIMONIALS_SECRET, wajib di produksi
    testimonialsSecret: '',
    // Google Sheet "Pendaftaran" lewat Apps Script web app (lihat docs/Google_Sheet_Apps_Script.md).
    // NUXT_SHEET_WEBHOOK_URL dan NUXT_SHEET_WEBHOOK_SECRET. Kosong = hanya email.
    sheetWebhookUrl: '',
    sheetWebhookSecret: '',
    public: {},
  },
  app: {
    head: {
      htmlAttrs: { lang: 'id' },
      title: 'Rena Jiwa — Konseling kesehatan mental online',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'Untuk siapa saja yang butuh didengar. Konsultasi dengan psikolog klinis lewat telepon, video, atau chat.',
        },
        { name: 'theme-color', content: '#384538' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/brand/icon.svg' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          // font sesuai brief: Lora (judul) dan Inter (isi)
          href: 'https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,500;0,600;1,500&family=Inter:wght@400;500;600&display=swap',
        },
      ],
    },
  },
})
