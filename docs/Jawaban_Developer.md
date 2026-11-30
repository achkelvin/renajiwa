# Jawaban untuk 5 pertanyaan (docspec 01_Catatan_Perubahan_Web, bagian D)

**1. Tempat penyimpanan pendaftaran?**
Tiga lapis:
- **Email** ke renajiwa@gmail.com untuk setiap pesanan (isi formulir lengkap + tombol *Konfirmasi* / *Batalkan & lepas
  jadwal*), dan email ringkasan + rekening ke klien.
- **Upstash Redis** (penyimpanan Vercel, paket gratis) menyimpan pesanan, status, dan slot yang ditahan.
- **Google Sheet** "Pendaftaran" memakai `05_Template_Sheet_Pendaftaran.xlsx`, lewat Apps Script web app.
  Baris ditulis saat pesanan dibuat dan diperbarui saat status berubah. Cara pasang: `Google_Sheet_Apps_Script.md`.

**2. Slot < 12 jam (MHCU < 24 jam) dan slot pagi disembunyikan otomatis?**
Ya. Jadwal dihitung per layanan: slot yang mulai kurang dari 12 jam lagi (MHCU 24 jam) tidak tampil dan tidak bisa
dipesan (server juga menolaknya). Slot sebelum 12.00 WIB disembunyikan setelah pukul 20.00 WIB hari sebelumnya.

**3. Timer batas bayar?**
Ya. Ringkasan pesanan (langkah 3) menampilkan "Bayar sebelum: [tanggal, jam WIB]" dan hitung mundur. Batas = 3 jam
sejak memesan (1 jam bila sesi < 24 jam lagi), dan untuk sesi sebelum 12.00 WIB paling lambat 20.00 WIB hari
sebelumnya. Timer berhenti saat klien menekan "Kirim bukti ke WhatsApp admin" (status → *menunggu verifikasi*).
Batas bayar juga tertulis di email klien, email admin, dan Sheet.

**4. Double-booking dicegah?**
Ya. Saat pesanan dibuat, slot langsung **ditahan** di Redis (operasi atomik: bila dua orang menekan bersamaan, hanya
satu yang berhasil; yang lain diminta memilih jadwal lain). Slot yang ditahan tampil dicoret dan tidak bisa dipilih.
Slot dilepas saat admin menekan **Batalkan & lepas jadwal** di email (tahap 1: manual, sesuai SOP). Pelepasan
otomatis saat batas bayar lewat bisa ditambahkan nanti (lihat `06_Panduan_CalCom_Tahap2.md` atau cron Vercel).

**5. vercel.app dari Indonesia dan Türkiye?**
Belum bisa dijamin dari sini: perlu dites dari jaringan nyata di kedua negara (operator seluler dan WiFi berbeda).
Laporan sebelumnya menyebut sebagian ISP pernah memblokir `*.vercel.app`. Rekomendasi:
- Pakai **domain sendiri** (mis. `renajiwa.my.id`, ±Rp15–30 ribu/tahun) yang diarahkan ke Vercel. Pemblokiran
  biasanya menyasar `*.vercel.app`, bukan domain kustom.
- Deploy kedua sebagai cadangan di **Netlify** (bukan pages.dev, sesuai brief), dengan domain/subdomain sendiri.
  Catatan: penyimpanan (Redis) dan email tetap dipakai bersama, jadi pesanan dari kedua alamat masuk ke tempat yang sama.

## Yang perlu disiapkan pemilik
- Vercel env: `NUXT_TESTIMONIALS_SECRET` (sudah), Upstash Redis (sudah), `NUXT_SHEET_WEBHOOK_URL` dan
  `NUXT_SHEET_WEBHOOK_SECRET` (baru, opsional).
- Teks hukum v2 sudah dipasang; Nadiah perlu membacanya sekali sebelum dianggap final.
- Testimoni tampil (`showTestimonials: true`); Nadiah memoderasi lewat tombol Setujui/Tolak di email.
