# Google Sheet "Pendaftaran" (tahap 1)

Setiap pesanan dari `/konseling` ditulis ke Google Sheet, dan barisnya diperbarui saat status berubah
(klien menekan "Kirim bukti", admin mengonfirmasi atau melepas jadwal lewat tautan di email).

Sheet memakai template `05_Template_Sheet_Pendaftaran.xlsx` (sheet **Pendaftaran**, **Paket**, **Aturan**).
Kolom yang diisi situs: ID, Waktu daftar, Nama panggilan, WhatsApp, Email, Kota/negara, Usia (18+/<18), Anak ke,
Dari (bersaudara), Layanan, Tanggal sesi, Jam (WIB), Kategori diskon, Topik umum, Pernah konseling, Status,
Batas bayar, Bukti diterima, Diverifikasi, Persetujuan (nama diketik), Waktu persetujuan.
Kolom yang diisi admin: Bukti diskon valid, Kode paket, Catatan. **Harga normal** dan **Harga bayar** (Q, R)
tetap memakai rumus di Sheet dan tidak pernah ditimpa.

## Langkah pemasangan (sekali saja, ±10 menit)

1. Unggah `05_Template_Sheet_Pendaftaran.xlsx` ke Google Drive akun Rena Jiwa → buka dengan Google Sheets
   (**File → Save as Google Sheets**). Jangan bagikan Sheet ke publik.
2. Di Sheet: **Extensions → Apps Script**. Hapus isi `Code.gs`, tempel skrip di bawah, simpan.
3. **Project Settings (ikon gerigi) → Script properties → Add script property**:
   `SECRET` = teks acak panjang (simpan, dipakai di langkah 6).
4. **Deploy → New deployment → Select type: Web app**.
   - Execute as: **Me** (akun Rena Jiwa)
   - Who has access: **Anyone** (situs memanggilnya tanpa login; permintaan tanpa `SECRET` yang benar ditolak)
5. **Deploy** → izinkan akses → salin **Web app URL** (berakhiran `/exec`).
6. Vercel → proyek renajiwa → **Settings → Environment Variables**:
   - `NUXT_SHEET_WEBHOOK_URL` = Web app URL
   - `NUXT_SHEET_WEBHOOK_SECRET` = nilai `SECRET` dari langkah 3
7. **Deployments → ⋯ → Redeploy**. Buat satu pesanan uji dan pastikan barisnya muncul.

Bila skrip diubah, pakai **Deploy → Manage deployments → Edit → Version: New version** agar URL tetap sama.

## Skrip (`Code.gs`)

```js
// Rena Jiwa — menerima pesanan dari situs dan menulisnya ke sheet "Pendaftaran".
// Body: { secret, id, row: { "<judul kolom>": nilai, ... } }
const SHEET = 'Pendaftaran'
const NEVER_WRITE = ['Harga normal', 'Harga bayar'] // kolom rumus

function doPost(e) {
  const body = JSON.parse(e.postData.contents || '{}')
  const secret = PropertiesService.getScriptProperties().getProperty('SECRET')
  if (!secret || body.secret !== secret) return json({ ok: false, error: 'unauthorized' })

  const lock = LockService.getScriptLock()
  lock.waitLock(10000)
  try {
    const sh = SpreadsheetApp.getActive().getSheetByName(SHEET)
    const header = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String)
    const idCol = header.indexOf('ID') + 1
    const ids = sh.getRange(2, idCol, Math.max(sh.getMaxRows() - 1, 1), 1).getValues().map((r) => String(r[0]))

    // baris yang sudah ada (update status), atau baris pertama yang ID-nya kosong
    let r = ids.indexOf(String(body.id))
    if (r < 0) r = ids.indexOf('')
    const rowNum = r < 0 ? sh.getLastRow() + 1 : r + 2

    Object.keys(body.row || {}).forEach((key) => {
      const c = header.indexOf(key)
      if (c < 0 || NEVER_WRITE.indexOf(key) >= 0) return
      sh.getRange(rowNum, c + 1).setValue(body.row[key])
    })
    return json({ ok: true, row: rowNum })
  } finally {
    lock.releaseLock()
  }
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)
}
```

Catatan: data yang dikirim hanya kolom dasar di atas, tanpa cerita detail. Data diri lengkap (jenis kelamin,
agama, pendidikan, dst.) tetap hanya ada di email admin.
