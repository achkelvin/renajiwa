<template>
  <!-- Sumber: docspec 03_Draf_Legal_v2.md bagian B, C, D, E (v2, 28 November 2026) -->
  <LegalPage :title="m.footer.terms" updated="28 November 2026">
    <p>Dengan memesan layanan Rena Jiwa, kamu menyetujui syarat berikut.</p>

    <h2>Syarat Layanan</h2>

    <h3>1. Tentang layanan</h3>
    <p>
      Rena Jiwa menyediakan konsultasi psikologi dengan psikolog klinis melalui voice call, video call, chat, dan (atas
      permintaan, di Jakarta) tatap muka. Cek Kesehatan Mental (MHCU) adalah <b>skrining</b>, bukan diagnosis.
    </p>

    <h3>2. Bukan layanan darurat</h3>
    <p>
      Layanan ini <b>bukan</b> layanan gawat darurat. Jika kamu atau orang lain dalam bahaya, segera hubungi layanan
      darurat setempat atau IGD terdekat (daftar nomor ada di footer situs).
    </p>

    <h3>3. Kelayakan</h3>
    <p>
      Klien berusia 18 tahun ke atas dapat mendaftar sendiri. Klien di bawah 18 tahun harus didaftarkan orang tua/wali
      dengan persetujuan tertulis (lihat bagian D).
    </p>

    <h3>4. Harga dan promo</h3>
    <ul>
      <li>Harga tercantum di halaman Layanan dalam Rupiah. <b>Harga yang berlaku adalah harga yang tertera saat kamu memesan.</b></li>
      <li>
        Promo atau diskon berlaku <b>selama masih tercantum di website</b>. Kami dapat mengubah atau menghentikan promo
        kapan saja tanpa memengaruhi pesanan yang sudah terkonfirmasi.
      </li>
      <li>
        Hal yang tidak termasuk dalam harga (misalnya biaya sewa tempat untuk sesi tatap muka) diinformasikan lebih dulu
        oleh admin.
      </li>
    </ul>

    <h3>5. Pemesanan dan jadwal</h3>
    <ul>
      <li>Jam layanan: Senin–Jumat 17.00–21.00 WIB, akhir pekan 09.00–21.00 WIB. Jam kerja admin: 08.00–21.00 WIB.</li>
      <li>Pemesanan minimal <b>12 jam</b> sebelum sesi. Untuk MHCU, minimal <b>24 jam</b> sebelum sesi.</li>
      <li>Untuk sesi yang dimulai sebelum pukul 12.00 WIB, bukti pembayaran harus kami terima paling lambat pukul 20.00 WIB hari sebelumnya.</li>
      <li>Jadwal ditampilkan dalam WIB dan waktu lokalmu bila berbeda.</li>
    </ul>

    <h3>6. Pembayaran</h3>
    <ul>
      <li>
        Pembayaran dilakukan sebelum sesi melalui <b>transfer bank (BCA atau Mandiri, a.n. Nadiah Cahyani)</b>. Metode
        pembayaran lain dapat ditanyakan ke admin melalui WhatsApp.
      </li>
      <li>Biaya transfer, termasuk biaya dan selisih kurs transfer internasional, ditanggung pengirim.</li>
      <li><b>Status pesanan:</b> <i>menunggu pembayaran</i>, <i>menunggu verifikasi</i>, <i>terkonfirmasi</i>, atau <i>dibatalkan</i>.</li>
      <li>
        Setelah memesan, kamu memiliki <b>3 jam</b> untuk mengirim bukti pembayaran (<b>1 jam</b> bila sesi kurang dari 24
        jam lagi). Jika bukti belum kami terima dalam batas itu, slot dilepas dan pesanan dibatalkan.
      </li>
      <li>
        Setelah bukti pembayaran diterima, kami memverifikasinya paling lama <b>2 jam kerja</b>. Selama masa ini pesananmu
        tidak dibatalkan.
      </li>
      <li>Sesi terkonfirmasi setelah pembayaran diverifikasi. Link sesi dikirim melalui WhatsApp atau email.</li>
    </ul>

    <h3>7. Diskon</h3>
    <ul>
      <li>
        Diskon 10% berlaku untuk (a) pelajar/mahasiswa berusia 18 tahun ke atas yang mendaftar sendiri dengan bukti
        identitas pelajar yang berlaku, dan (b) WNI yang dapat membuktikan domisili di luar negeri.
      </li>
      <li>
        Berlaku untuk Chat, Voice Call, dan Video Call. Tidak berlaku untuk Offline, MHCU, dan paket, serta tidak dapat
        digabung dengan diskon lain.
      </li>
      <li>
        Bukti diskon dikirim bersama bukti pembayaran. Jika bukti tidak sah, admin memberi tahu harga normal dan kamu
        memiliki <b>tambahan 1 jam</b> untuk menyelesaikan selisih pembayaran.
      </li>
    </ul>

    <h3>8. Paket</h3>
    <ul>
      <li>Paket dibeli melalui admin dan dibayar di muka.</li>
      <li>Berlaku <b>3 bulan</b> sejak pembelian. Sesi yang tidak terpakai setelah masa berlaku dianggap hangus.</li>
      <li>Paket tidak dapat diuangkan kembali dan tidak dapat dipindahtangankan.</li>
      <li>Setiap sesi paket tetap dijadwalkan sesuai aturan jadwal dan ganti jadwal di bawah.</li>
      <li>Offline dan MHCU tidak termasuk dalam paket.</li>
    </ul>

    <h3>9. Ganti jadwal dan pembatalan</h3>
    <ul>
      <li>Ganti jadwal gratis jika diberitahukan <b>lebih dari 24 jam</b> sebelum sesi.</li>
      <li>Kurang dari 24 jam: dikenakan biaya admin Rp50.000 atau sesi dianggap terpakai.</li>
      <li>Pemesanan yang dibuat kurang dari 24 jam sebelum sesi tidak dapat diganti jadwalnya tanpa biaya.</li>
      <li>Tidak hadir tanpa kabar: sesi dianggap terpakai.</li>
      <li>Terlambat hadir: sesi tetap berakhir sesuai jadwal.</li>
      <li>Jika sesi dibatalkan oleh psikolog atau Rena Jiwa: jadwal ulang gratis atau pengembalian dana penuh.</li>
    </ul>

    <h3>10. Pelaksanaan sesi</h3>
    <p>
      Sesi berdurasi sesuai layanan (60 menit; sesi pembahasan hasil MHCU 30 menit). Kami meminta kamu berada di tempat
      yang cukup privat dan dengan koneksi yang baik. <b>Sesi tidak direkam</b> tanpa persetujuan tertulis dari kamu dan
      psikolog. Dilarang merekam sesi tanpa izin tertulis.
    </p>

    <h3>11. Kerahasiaan dan batasnya</h3>
    <p>Isi sesi dijaga sesuai kode etik psikologi. Kerahasiaan dapat dikecualikan bila:</p>
    <ul>
      <li>ada indikasi risiko serius terhadap keselamatan klien atau orang lain,</li>
      <li>ada kewajiban berdasarkan hukum atau perintah pihak berwenang,</li>
      <li>klien memberi persetujuan tertulis untuk membagikan informasi.</li>
    </ul>
    <p>Pengecualian dilakukan seperlunya dan sebisa mungkin dibicarakan dengan klien.</p>

    <h3>12. Batas tanggung jawab</h3>
    <p>
      Psikolog memberikan layanan profesional dengan sebaik-baiknya, tetapi <b>tidak menjanjikan hasil tertentu</b>.
      Perubahan yang kamu alami bergantung pada banyak faktor. Layanan ini bukan pengganti penanganan medis atau psikiatri
      bila diperlukan; kami dapat menyarankan rujukan.
    </p>

    <h3>13. Testimoni</h3>
    <p>
      Testimoni bersifat sukarela, tidak diberi imbalan, dan hanya ditampilkan setelah dibaca admin serta disetujui
      psikolog. Kamu dapat menarik persetujuan kapan saja lewat
      <a :href="`mailto:${SITE.brand.email}`">{{ SITE.brand.email }}</a>.
    </p>

    <h3>14. Hak kekayaan intelektual</h3>
    <p>Nama, logo, dan konten Rena Jiwa dilindungi. Dilarang menyalin atau memakainya tanpa izin tertulis.</p>

    <h3>15. Perubahan syarat</h3>
    <p>Syarat ini dapat diperbarui. Syarat yang berlaku adalah yang tercantum saat kamu memesan.</p>

    <h3>16. Hukum yang berlaku</h3>
    <p>Syarat ini tunduk pada hukum Republik Indonesia. Perselisihan diupayakan diselesaikan secara musyawarah terlebih dahulu.</p>

    <h3>17. Kontak</h3>
    <p><a :href="`mailto:${SITE.brand.email}`">{{ SITE.brand.email }}</a> · WhatsApp {{ SITE.contact.whatsappDisplay }}</p>

    <h2 id="persetujuan">C. Persetujuan Layanan (Informed Consent)</h2>
    <p>Ditampilkan di formulir pendaftaran sebelum sesi pertama. Saya memahami dan menyetujui bahwa:</p>
    <ol>
      <li>
        Saya akan mengikuti konsultasi psikologi dengan psikolog klinis Rena Jiwa melalui medium yang saya pilih (voice
        call, video call, chat, atau tatap muka).
      </li>
      <li>
        Layanan ini membantu saya memahami dan mengelola masalah psikologis, namun <b>tidak menjamin hasil tertentu</b>, dan
        bukan layanan gawat darurat.
      </li>
      <li>
        Isi sesi bersifat <b>rahasia</b>, dengan pengecualian seperti dijelaskan dalam Syarat Layanan (risiko serius
        terhadap keselamatan, kewajiban hukum, atau persetujuan saya).
      </li>
      <li>Sesi <b>tidak direkam</b> tanpa persetujuan tertulis dari saya dan psikolog.</li>
      <li>
        Data pribadi saya diproses sesuai Kebijakan Privasi, termasuk bahwa data kesehatan jiwa adalah data pribadi yang
        bersifat spesifik dan dapat diproses di luar Indonesia.
      </li>
      <li>Saya boleh <b>menghentikan layanan atau menarik persetujuan</b> kapan saja, dengan memberi tahu psikolog atau admin.</li>
      <li>
        Jika saya berada dalam bahaya atau berpikir menyakiti diri sendiri atau orang lain, saya akan menghubungi layanan
        darurat setempat atau IGD terdekat.
      </li>
      <li>
        Informasi yang saya berikan benar sepengetahuan saya, dan saya berusia 18 tahun ke atas atau didaftarkan oleh orang
        tua/wali.
      </li>
    </ol>
    <p><b>Tanda persetujuan elektronik</b>: nama lengkap yang diketik di formulir, disimpan bersama tanggal dan waktu.</p>

    <h2 id="persetujuan-wali">D. Persetujuan Orang Tua/Wali</h2>
    <p>Untuk klien di bawah 18 tahun. Orang tua/wali menyatakan bahwa:</p>
    <ol>
      <li>
        Saya mendaftarkan anak saya untuk mengikuti konsultasi psikologi di Rena Jiwa dan telah membaca Kebijakan Privasi
        dan Syarat Layanan.
      </li>
      <li>Saya menyetujui pemrosesan data pribadi anak saya sesuai Kebijakan Privasi.</li>
      <li>
        Saya memahami bahwa kerahasiaan sesi anak dijaga, dengan pengecualian risiko serius terhadap keselamatan atau
        kewajiban hukum, dan bahwa psikolog dapat membahas hal yang diperlukan dengan saya demi keselamatan anak.
      </li>
      <li>Saya dapat dihubungi melalui nomor WhatsApp atau email yang saya isi di formulir.</li>
    </ol>
    <p>
      Tanda persetujuan elektronik: nama lengkap yang diketik, hubungan dengan anak (orang tua/wali), tanggal dan waktu
      (disimpan).
    </p>

    <h2 id="persetujuan-mhcu">E. Persetujuan Cek Kesehatan Mental (MHCU)</h2>
    <p>Ditampilkan sebelum skrining dimulai. Saya memahami dan menyetujui bahwa:</p>
    <ol>
      <li>MHCU adalah <b>skrining</b>, bukan diagnosis, dan hasilnya tidak menggantikan pemeriksaan oleh tenaga kesehatan.</li>
      <li>Link skrining bersifat pribadi. Saya tidak membagikannya kepada orang lain.</li>
      <li>
        Hasil skrining dan jawaban saya disimpan sebagai catatan layanan sesuai Kebijakan Privasi dan hanya dibahas bersama
        psikolog dalam sesi pembahasan hasil (30 menit).
      </li>
      <li>Materi dan isi skrining tidak boleh disebarluaskan atau disalin.</li>
      <li>Jika hasilnya menunjukkan hal yang perlu perhatian lebih, psikolog dapat menyarankan langkah lanjutan, termasuk rujukan.</li>
      <li>Jika saya dalam bahaya, saya akan menghubungi layanan darurat setempat atau IGD terdekat.</li>
    </ol>
    <p>Tanda persetujuan elektronik: nama lengkap yang diketik, tanggal, dan waktu (disimpan).</p>
  </LegalPage>
</template>

<script setup lang="ts">
const { m } = useLocale()
</script>
