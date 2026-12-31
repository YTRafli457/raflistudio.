# Rafli Studio • Versi 2.3

Portofolio Muhammad Rafli Firdaus. Situs publik tersedia di [rafli.studio](https://rafli.studio).

## Situs SELA Lyrics

Rafli Studio dan halaman unduhan SELA memakai proyek Vercel dan data admin yang sama. Server memilih beranda, nama situs, favicon, URL kanonis, robots.txt dan sitemap sesuai nama host. Tautan ke Rafli Studio ada di atas dan bawah halaman produk. Rute `/sela/releases` melayani statistik yang sama di kedua host.

Target migrasi adalah `sela.rafli.studio` dan `play.rafli.studio`. Di `lib/domains.js`, aktifkan `siteReady` dan `playerReady` masing-masing sesudah DNS dan HTTPS tujuan teruji. Sebelum itu, tautan lama tetap tersedia. Saat `siteReady` aktif, permintaan GET dan HEAD ke `rafli.studio/sela` dialihkan permanen ke beranda SELA. URL `/player` pada host SELA mengarah ke pemutar. Jalankan `npm run test:seo` untuk memeriksa kedua situs dan kontrol admin.

## Berkas dan penyimpanan

- Halaman publik dirender melalui `api/page.js`. Rute dan header diatur di `vercel.json`. Modul tampilan bersama berada di `public/view.js` dan definisi isian di `public/model.js`.
- Ikon kecil di samping teks pembuka memakai lima garis SVG dalam `public/signal.js`. Satu siklus berlangsung 9,6 detik. Animasi mengikuti tombol jeda dan preferensi pengurangan gerak perangkat.
- Halaman admin menggunakan `public/admin.html` dan `admin-src.js`. Script admin dan font dihasilkan oleh `npm run build`.
- `api/site.js` menangani login, logout dan penyimpanan. `lib/core.js` mengatur validasi, sesi, migrasi, data yang boleh dipublikasikan dan prasyarat versi saat menyimpan. `lib/seed.js` hanya berisi data awal kategori dan tag.
- `api/upload.js`, `api/library.js` dan `api/media.js` menangani unggah, pustaka dan penyajian file. Format WebP untuk gambar kecil dihasilkan dengan Sharp. File baru disimpan di Cloudinary dengan akses authenticated. File lama tetap bisa dibaca dari Blob. Ikon platform bersumber dari Simple Icons 16.41.0 dan merek tetap milik pemilik masing-masing.
- Proyek Vercel yang ada menggunakan preset Other dengan Node.js 22 atau lebih baru, output `public`, dan perintah `npm run build`. Gunakan `npm ci` untuk memasang paket dari berkas pengunci.
- Variabel sisi server adalah `KODE_ADMIN`, `BLOB_READ_WRITE_TOKEN`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, dan `CLOUDINARY_API_SECRET`. Pertahankan nilai di Vercel, jangan simpan di repositori. Salinan sumber ini tidak memuat kredensial atau media asli pengguna.
- Vercel Blob privat berfungsi sebagai penyimpanan dokumen. Sebelum penyimpanan pertama, kode membaca `portfolio/site.json` dan memetakan data lama saat dibuka. Penyimpanan pertama membuat `portfolio/studio-v2.json` tanpa menimpa versi pertama. Versi kedua kemudian menjadi sumber utama. Jalur media lama tetap di `karya/`. Versi pratinjau memblokir perubahan data dan unggah baru.
- Direktori `tests` hanya untuk pengujian lokal. Tidak disertakan di deployment. Berisi salinan data publik saat migrasi, audio nada pendek, dan klip biru untuk pengujian. Foto uji menggunakan ilustrasi mikrofon lokal. Tidak ada entri contoh yang dikirim ke situs.

## Unggahan Cloudinary

Pertahankan folder `api`, `lib`, dan `public` sejajar dengan `package.json` serta `package-lock.json`. Unggah isi folder hasil ekstraksi ke akar repositori. Saat mengubah dependensi, perbarui kedua file paket bersama-sama.

Admin memakai `upload_stream` untuk berkas hingga 4 MiB. Berkas lebih besar dikirim langsung ke Cloudinary setelah server memeriksa sesi dan menandatangani parameter. Batas pilihan admin adalah 60 MiB per berkas dan tetap mengikuti batas akun Cloudinary. API Secret hanya dipakai server.

Media baru memakai awalan `cl-` dan ID aset di `raflistudio/karya/`. URL dalam data tetap memakai `/api/media?id=...`. Endpoint memeriksa izin publik atau sesi admin sebelum mengambil aset. Pustaka menggabungkan gambar, video, audio, dan file lama. Jangan putuskan Blob karena data situs, sesi penyimpanan, dan media lama masih dibutuhkan.

Untuk menguji, unggah satu gambar lewat Pustaka media. Buka ulang pustaka dan periksa pratinjau. Uji audio atau video dari draf sebelum menerbitkan. Saat kembali ke versi lama, pertahankan kedua penyimpanan dan gunakan versi yang memahami ID Cloudinary jika konten sudah menggunakannya.

## Pengujian lokal

Jalankan `npm ci`, lalu pasang Python Playwright dan Chromium di lingkungan pengujian. Jalankan `bash tests/check.sh` dari akar proyek. Gunakan variabel opsional `CHROME_PATH` jika sudah memiliki executable Chromium. Tes menggunakan server lokal di 127.0.0.1 port 4281 dan penyimpanan simulasi dalam memori. Skrip membuat kode tes sementara dan menghapusnya saat selesai. Skrip UI menulis tangkapan layar pengujian ke direktori induk proyek.
