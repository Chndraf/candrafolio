# Portofolio Candra Febriyanto

Portofolio bilingual Next.js dengan Sanity Studio di `/studio`. Halaman Indonesia ada di `/id` dan halaman Inggris di `/en`. Desain mengikuti mockup yang disetujui, termasuk cover, galeri proyek, linimasa, keahlian berbasis teks, sertifikat, dan kartu testimoni.

## Jalankan di komputer lokal

Gunakan Node.js 22 atau yang lebih baru.

```sh
npm ci
npm run dev
```

Buka `http://localhost:3000`. Selama Sanity belum dihubungkan, halaman publik memakai konten awal lokal agar desain bisa ditinjau.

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

Seed mengunggah foto profil dan gambar proyek, lalu membuat dokumen awal dengan ID tetap. Entri yang sudah ada atau punya draf akan dilewati. Token tulis hanya diperlukan saat impor awal dan dapat dicabut setelahnya.

### Edit dan terbitkan

- **Profil & foto** untuk nama, posisi, ringkasan, foto, cover, kontak, dan metadata SEO. Klik bidang **Foto profil** untuk mengganti gambar.
- **Teks website** untuk judul bagian, navigasi, tombol, dan teks singkat Indonesia serta Inggris.
- **Proyek** untuk menambah proyek, gambar, tautan, kontribusi, teknologi, dan isi studi kasus. Gunakan **Generate** pada alamat studi kasus, lalu cek alamatnya sebelum terbit.
- **Pengalaman** untuk magang, organisasi, dan kegiatan relawan. Linimasa tersusun dari bulan mulai terbaru.
- **Kelompok keahlian** untuk menambah kategori atau entri pada kategori yang sudah ada.
- **Sertifikasi & pelatihan** untuk judul, tanggal, gambar sertifikat, dan tautan verifikasi. Gambar yang diunggah dapat dibuka dari kartu sertifikat.
- **Testimoni** untuk kutipan, nama, konteks, dan urutan kartu.

Lengkapi kedua kolom bahasa, lalu pilih **Publish**. Urutan proyek, kategori keahlian, dan testimoni mengikuti angka urutan. Sertifikat tersusun dari yang terbaru.

## Deploy ke Vercel

1. Impor repo ini sebagai proyek Next.js. Tambahkan `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, dan `NEXT_PUBLIC_SITE_URL` pada environment Production. Gunakan URL utama berawalan `https://` untuk `NEXT_PUBLIC_SITE_URL`.
2. Untuk dataset privat, tambahkan `SANITY_READ_TOKEN` sebagai variabel server. Studio menggunakan login Sanity masing-masing editor.
3. Deploy, tambahkan origin produksi ke CORS Sanity, lalu masuk melalui `https://domain-kamu/studio`.
4. Opsional. Untuk penyegaran cache saat Publish atau Unpublish, isi `SANITY_REVALIDATE_SECRET` dan buat [webhook Sanity](https://www.sanity.io/docs/content-lake/webhooks) ke `https://domain-kamu/api/revalidate` dengan secret yang sama. Aktifkan pemicu Create, Update, dan Delete untuk dokumen yang sudah terbit. Konten juga diperiksa ulang melalui cache 60 detik.

Periksa bahasa Indonesia dan Inggris, `sitemap.xml`, serta tautan studi kasus setelah deploy. Coba unggah gambar sertifikat dan ganti foto profil lewat Studio, terbitkan, lalu buka kembali halaman publik.
