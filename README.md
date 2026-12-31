# Portofolio Candra Febriyanto

Portofolio bilingual Next.js dengan Sanity Studio di `/studio`. Halaman Indonesia ada di `/id` dan halaman Inggris di `/en`. Halaman utama memuat profil, proyek pilihan, prestasi, pengalaman, keahlian, proses kerja, sertifikasi, testimoni, dan kontak.

## Jalankan di komputer lokal

Gunakan Node.js 22 atau yang lebih baru.

```sh
npm ci
npm run dev
```

Buka `http://localhost:3000`. Selama Sanity belum dihubungkan, halaman publik memakai konten awal lokal agar desain bisa ditinjau.

## Memperbarui CV dan konten

Untuk mengganti CV, buka **Profil & foto** di Sanity Studio, unggah PDF di kolom **CV PDF — Bahasa Indonesia** atau **CV PDF — English**, lalu pilih **Publish**. Jika hanya satu versi diunggah, file itu dipakai di kedua bahasa. Tombol **Unduh CV** memakai PDF bawaan dari folder `public/` hingga ada unggahan yang diterbitkan.

Tanpa Sanity, edit konten di `lib/sample.ts`, terjemahan tombol dan judul di `lib/portfolio.ts`, serta empat langkah proses kerja di `components/highlights.tsx`. Menu **Prestasi** dan bagian setelah **Proyek pilihan** muncul ketika ada proyek dengan kolom `award` terisi. Tahun diambil dari `awardYear`. Setiap prestasi tertaut ke studi kasus proyek tersebut.

## Hubungkan Sanity

1. Buat proyek dan dataset `production` di [Sanity Manage](https://www.sanity.io/manage). Dataset publik cukup untuk portofolio ini. Untuk dataset privat, tambahkan token baca ke `SANITY_READ_TOKEN` di sisi server.
2. Salin `.env.example` menjadi `.env.local`. Isi `NEXT_PUBLIC_SANITY_PROJECT_ID` dengan ID proyek dan `NEXT_PUBLIC_SANITY_DATASET` dengan nama dataset. Mulai ulang Next.js setelah mengubah variabel.
3. Pada proyek Sanity, buka **API → CORS Origins**. Tambahkan `http://localhost:3000` dan origin Vercel produksi setelah deploy. Aktifkan **Allow credentials** pada kedua origin agar login Studio bisa berjalan.
4. Isi konten lewat `/studio`, atau gunakan seed di bawah untuk memasukkan konten awal dari mockup.

### Impor konten awal

Buat token Editor di Sanity dan isi `SANITY_WRITE_TOKEN` di `.env.local`. Jalankan perintah berikut satu kali dari folder proyek.

```sh
npm run sanity:seed
```

Seed mengunggah foto profil, gambar proyek, galeri, dan gambar sertifikat, lalu membuat dokumen awal dengan ID tetap. Entri yang sudah ada atau punya draf akan dilewati. Untuk proyek yang sudah ada, isi kolom baru seperti prestasi, tahun, dan hasil melalui Studio. Token tulis hanya diperlukan saat impor awal dan dapat dicabut setelahnya.

### Edit dan terbitkan

- **Profil & foto** untuk nama, posisi, ringkasan, foto, cover, ketersediaan kerja, kontak, dan metadata SEO. Tautan LinkedIn, Behance, serta WhatsApp Bisnis hanya tampil bila diisi. Klik bidang **Foto profil** untuk mengganti gambar.
- **Teks website** untuk judul bagian, navigasi, tombol, dan teks singkat Indonesia serta Inggris.
- **Proyek** untuk menambah proyek, galeri, tautan, kontribusi, teknologi, prestasi, tahun, dan studi kasus. Isi tantangan, pendekatan di bagian **Isi studi kasus**, dan hasil. Gunakan **Generate** pada alamat studi kasus, lalu cek alamatnya sebelum terbit.
- **Pengalaman** menampilkan daftar kategori Kerja, Magang, Bootcamp, Organisasi, dan Relawan di Studio. Website menampilkan kelompok dalam urutan yang sama dengan tanggal mulai terbaru di tiap kategori.
- **Kelompok keahlian** untuk menambah kategori atau entri pada kategori yang sudah ada.
- **Sertifikasi & pelatihan** untuk judul, tanggal, gambar sertifikat, dan tautan verifikasi. Gambar yang diunggah dapat dibuka dari kartu sertifikat.
- **Semua testimoni** untuk kutipan, nama, konteks, dan urutan kartu.

Lengkapi kedua kolom bahasa, lalu pilih **Publish**. Urutan proyek, kategori keahlian, dan testimoni mengikuti angka urutan. Sertifikat tersusun dari yang terbaru.

Gunakan **Sembunyikan dari website** pada proyek, pengalaman, sertifikat, testimoni, kelompok keahlian, keahlian, atau gambar galeri. Pilih **Publish** untuk menerapkan perubahan. Nonaktifkan sakelar dan terbitkan lagi untuk menampilkannya kembali. Gunakan **Sembunyikan dari bagian Prestasi** untuk menyembunyikan penghargaan sambil tetap menampilkan proyek. Sakelar ini hanya mengatur tampilan website. Dokumen yang sudah terbit tetap tersedia di dataset publik Sanity.

### Tinjau testimoni pengunjung

Di halaman Testimoni, pengunjung mengisi nama, hubungan kerja, kutipan, dan persetujuan publikasi. Formulir tidak meminta alamat email pengunjung.

1. Untuk menerima kiriman langsung, buat token **Editor** khusus lewat **Sanity Manage → API → Tokens**. Simpan sebagai `SANITY_TESTIMONIAL_TOKEN` di **Vercel → Environment Variables → Production** dengan opsi **Sensitive**, lalu deploy ulang. Jangan memakai awalan `NEXT_PUBLIC_` atau memasukkan token ke Git.
2. Buka [Sanity Studio](https://candrafolio.vercel.app/studio) → **Testimoni masuk**. Kiriman langsung disimpan sebagai draf privat. Hanya pengguna Sanity yang berhak melihat draf yang dapat membacanya.
3. Periksa nama, konteks, dan kutipan. Teks asli disalin ke kedua bahasa agar dapat langsung ditinjau. Sesuaikan terjemahan dan urutan kartu, lalu pilih **Publish** untuk menyetujui. Untuk menolak, buang draf melalui menu dokumen. Testimoni yang sudah terbit dapat ditarik kembali melalui **Semua testimoni → Unpublish**.
4. Situs hanya mengambil dokumen terbit. Tunggu sekitar satu menit dan muat ulang jika hasilnya belum terlihat.

Tombol **Kirim testimoni** mengirim langsung ke `/api/testimonials`. Server menulis ke Sanity tanpa membuka aplikasi email. Jika token belum tersedia atau akses ditolak, pengunjung melihat pesan gagal dan isian tetap tersedia di formulir. Untuk mengaktifkannya setelah mengganti token, deploy ulang environment Production.

Jalankan `npm test` untuk menguji validasi, perlindungan draf, dan penanganan kegagalan tanpa menulis ke Sanity.

## Deployment otomatis

Repositori `Chndraf/candrafolio` terhubung langsung ke Vercel. Setiap push ke `main` memicu build produksi. Jika build berhasil, Vercel menerbitkannya di [candrafolio.vercel.app](https://candrafolio.vercel.app). Jika gagal, periksa log di **Deployments** pada dasbor Vercel. Versi terakhir yang berhasil tetap aktif.

Untuk mengubah konten, buka [Sanity Studio](https://candrafolio.vercel.app/studio) dan pilih **Publish**. Perubahan konten tidak memerlukan push. Situs memeriksa ulang cache setelah 60 detik saat halaman dikunjungi.

### Menyiapkan proyek Vercel baru

1. Impor repo ini sebagai proyek Next.js. Tambahkan `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, dan `NEXT_PUBLIC_SITE_URL` pada environment Production. Gunakan URL utama berawalan `https://` untuk `NEXT_PUBLIC_SITE_URL`.
2. Untuk dataset privat, tambahkan `SANITY_READ_TOKEN` sebagai variabel server. Studio menggunakan login Sanity masing-masing editor.
3. Deploy, tambahkan origin produksi ke CORS Sanity, lalu masuk melalui `https://domain-kamu/studio`.
4. Opsional. Untuk penyegaran cache saat Publish atau Unpublish, isi `SANITY_REVALIDATE_SECRET` dan buat [webhook Sanity](https://www.sanity.io/docs/content-lake/webhooks) ke `https://domain-kamu/api/revalidate` dengan secret yang sama. Aktifkan pemicu Create, Update, dan Delete untuk dokumen yang sudah terbit. Konten juga diperiksa ulang melalui cache 60 detik.

Periksa bahasa Indonesia dan Inggris, `sitemap.xml`, serta tautan studi kasus setelah deploy. Coba unggah gambar sertifikat dan ganti foto profil lewat Studio, terbitkan, lalu buka kembali halaman publik.
