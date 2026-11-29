<template>
  <!-- Sumber: docspec 03_Draf_Legal_v2.md bagian A (v2, 28 November 2026) -->
  <LegalPage :title="m.footer.privacy" updated="28 November 2026">
    <p>
      Rena Jiwa ("kami") menghargai privasimu. Kebijakan ini menjelaskan data apa yang kami kumpulkan, untuk apa, dan
      hakmu atas data tersebut, sesuai Undang-Undang Pelindungan Data Pribadi (UU No. 27 Tahun 2022) dan, bagi pengguna
      di Uni Eropa, prinsip GDPR.
    </p>

    <h3>1. Data yang kami kumpulkan</h3>
    <p>Kami hanya meminta data yang diperlukan:</p>
    <ul>
      <li>
        <b>Data pendaftaran:</b> nama panggilan atau nama, nomor WhatsApp, email, kota dan negara domisili, usia, urutan
        kelahiran (anak ke berapa dari berapa bersaudara), serta layanan dan jadwal yang dipilih.
      </li>
      <li>
        <b>Topik umum</b> yang ingin dibahas (pilihan singkat). Jangan menuliskan cerita detail di formulir; ceritamu
        disampaikan langsung di sesi.
      </li>
      <li><b>Bukti pembayaran</b> yang kamu kirim. Kami tidak meminta nomor kartu atau kata sandi apa pun.</li>
      <li>
        <b>Bukti untuk diskon</b> (identitas pelajar atau bukti domisili luar negeri): hanya diperiksa lalu tidak
        disimpan. Kami mencatat bahwa diskon terverifikasi beserta tanggalnya.
      </li>
      <li>
        <b>Catatan sesi</b> yang dibuat psikolog sesuai kewajiban profesi, dan <b>hasil skrining MHCU</b> bila kamu memilih
        layanan tersebut.
      </li>
      <li><b>Data testimoni</b> bila kamu memilih mengirimkannya.</li>
      <li><b>Data teknis ringan</b> dari analitik situs (halaman yang dibuka, jenis perangkat) tanpa mengidentifikasi kamu secara pribadi.</li>
    </ul>
    <p>
      Data tentang kesehatan jiwa termasuk <b>data pribadi yang bersifat spesifik</b>. Kami memperlakukannya dengan tingkat
      perlindungan lebih tinggi.
    </p>

    <h3>2. Untuk apa data dipakai</h3>
    <ul>
      <li>Menjadwalkan dan melaksanakan sesi.</li>
      <li>Menghubungi kamu terkait jadwal, pembayaran, dan layanan.</li>
      <li>Memverifikasi pembayaran dan diskon.</li>
      <li>Memenuhi kewajiban profesi dan hukum.</li>
      <li>Memperbaiki layanan (dalam bentuk agregat, tanpa identitas).</li>
    </ul>
    <p>
      Dasar pemrosesan adalah <b>persetujuanmu</b>, pelaksanaan layanan, dan kewajiban hukum. Kami <b>tidak menjual</b>
      datamu dan tidak memakainya untuk iklan pihak ketiga.
    </p>

    <h3>3. Dengan siapa data dibagikan</h3>
    <p>
      Hanya dengan penyedia layanan yang diperlukan untuk menjalankan layanan: hosting website, penyimpanan dan email
      (Google), pesan (WhatsApp), serta konferensi telepon atau video (misalnya Google Meet atau WhatsApp). Pembayaran
      dilakukan lewat transfer bank sehingga bank terlibat dalam transaksimu.
    </p>
    <p>
      Sebagian penyedia ini berada di luar Indonesia, sehingga datamu dapat diproses di luar negeri dengan perlindungan
      yang wajar. Dengan menyetujui kebijakan ini, kamu menyetujui pemindahan data tersebut.
    </p>
    <p>
      Kami <b>tidak</b> membagikan isi sesi kepada pihak lain, kecuali dalam kondisi yang dijelaskan di bagian Batas
      Kerahasiaan pada <NuxtLink to="/syarat-layanan">Syarat Layanan</NuxtLink>.
    </p>

    <h3>4. Penggunaan kecerdasan buatan (AI)</h3>
    <p>
      Kami tidak memakai AI untuk memproses isi sesi atau catatan sesimu. Jika ini berubah, kami akan memberi tahu dan
      meminta persetujuanmu lebih dulu.
    </p>

    <h3>5. Penyimpanan dan keamanan</h3>
    <p>
      Akses data dibatasi pada psikolog dan admin. Akun yang menyimpan data dilindungi kata sandi kuat dan autentikasi dua
      langkah. Jika terjadi kebocoran data, kami memberi tahu pihak terdampak dan pihak berwenang sesuai batas waktu dalam
      UU PDP.
    </p>
    <p><b>Lama penyimpanan:</b></p>
    <ul>
      <li>Catatan sesi, hasil skrining, dan data pendaftaran: <b>5 tahun</b> sejak sesi terakhir, lalu dihapus atau dianonimkan.</li>
      <li>Bukti pembayaran: sesuai kebutuhan pembukuan.</li>
      <li>Bukti diskon: tidak disimpan.</li>
      <li>Testimoni: sampai kamu menarik persetujuan.</li>
    </ul>

    <h3>6. Hakmu</h3>
    <p>
      Kamu berhak meminta akses, perbaikan, penghapusan, dan pembatasan pemrosesan datamu, menarik persetujuan, serta
      mengajukan keberatan. Hubungi <a :href="`mailto:${SITE.brand.email}`">{{ SITE.brand.email }}</a>; kami menanggapi
      paling lambat 14 hari kerja. Penghapusan dapat dibatasi bila ada kewajiban menyimpan catatan menurut hukum atau kode
      etik.
    </p>

    <h3>7. Anak di bawah 18 tahun</h3>
    <p>Layanan untuk klien di bawah 18 tahun hanya dengan pendaftaran dan persetujuan tertulis orang tua/wali.</p>

    <h3>8. Cookie dan analitik</h3>
    <p>Situs ini memakai analitik ringan untuk mengetahui halaman yang sering dikunjungi. Kami tidak memakai cookie iklan.</p>

    <h3>9. Pengaduan</h3>
    <p>
      Pertanyaan atau pengaduan tentang data pribadi: <a :href="`mailto:${SITE.brand.email}`">{{ SITE.brand.email }}</a>.
      Dugaan pelanggaran etik profesi dapat disampaikan juga kepada organisasi profesi psikolog (IPK Indonesia atau HIMPSI).
    </p>

    <h3>10. Perubahan</h3>
    <p>Kebijakan ini dapat diperbarui. Perubahan penting akan diumumkan di situs.</p>

    <h3>11. Kontak</h3>
    <p>
      Rena Jiwa · <a :href="`mailto:${SITE.brand.email}`">{{ SITE.brand.email }}</a> · WhatsApp
      {{ SITE.contact.whatsappDisplay }} · Instagram {{ SITE.brand.instagram }}
    </p>
  </LegalPage>
</template>

<script setup lang="ts">
const { m } = useLocale()
</script>
