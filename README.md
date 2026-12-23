# Rafli Studio • Versi 2.2

Portofolio Muhammad Rafli Firdaus. Situs publik tersedia di [raflistudio.vercel.app](https://raflistudio.vercel.app) dan pengelolaan di [studio admin](https://raflistudio.vercel.app/admin).

## Berkas dan penyimpanan

- Halaman publik dirender melalui `api/page.js`. Rute dan header diatur di `vercel.json`. Modul tampilan bersama berada di `public/view.js` dan definisi isian di `public/model.js`.
- Ikon kecil di samping teks pembuka memakai lima garis SVG dalam `public/signal.js`. Satu siklus berlangsung 9,6 detik. Animasi mengikuti tombol jeda dan preferensi pengurangan gerak perangkat.
- Halaman admin menggunakan `public/admin.html` dan `admin-src.js`. Script admin dan font dihasilkan oleh `npm run build`.
- `api/site.js` menangani login, logout dan penyimpanan. `lib/core.js` mengatur validasi, sesi, migrasi, data yang boleh dipublikasikan dan prasyarat versi saat menyimpan. `lib/seed.js` hanya berisi data awal kategori dan tag.
- `api/upload.js`, `api/library.js` dan `api/media.js` menangani unggah, pustaka dan penyajian file. Format WebP untuk gambar kecil dihasilkan dengan Sharp. File asli tetap di Blob. Ikon platform bersumber dari Simple Icons 16.41.0 dan merek tetap milik pemilik masing-masing.
- Proyek Vercel yang ada menggunakan preset Other dengan Node.js 22 atau lebih baru, output `public`, dan perintah `npm run build`. Gunakan `npm ci` untuk memasang paket dari berkas pengunci.
- Variabel sisi server adalah `KODE_ADMIN` dan `BLOB_READ_WRITE_TOKEN`. Pertahankan nilai di Vercel, jangan simpan di repositori. Salinan sumber ini tidak memuat kredensial atau media asli pengguna.
- Vercel Blob privat berfungsi sebagai penyimpanan dokumen. Sebelum penyimpanan pertama, kode membaca `portfolio/site.json` dan memetakan data lama saat dibuka. Penyimpanan pertama membuat `portfolio/studio-v2.json` tanpa menimpa versi pertama. Versi kedua kemudian menjadi sumber utama. Jalur media lama tetap di `karya/`. Versi pratinjau memblokir perubahan data dan unggah baru.
- Direktori `tests` hanya untuk pengujian lokal. Tidak disertakan di deployment. Berisi salinan data publik saat migrasi, audio nada pendek, dan klip biru untuk pengujian. Foto uji menggunakan ilustrasi mikrofon lokal. Tidak ada entri contoh yang dikirim ke situs.

## Pengujian lokal

Jalankan `npm ci`, lalu pasang Python Playwright dan Chromium di lingkungan pengujian. Jalankan `bash tests/check.sh` dari akar proyek. Gunakan variabel opsional `CHROME_PATH` jika sudah memiliki executable Chromium. Tes menggunakan server lokal di 127.0.0.1 port 4281 dan penyimpanan simulasi dalam memori. Skrip membuat kode tes sementara dan menghapusnya saat selesai. Skrip UI menulis tangkapan layar pengujian ke direktori induk proyek.

## Pemulihan

Di Vercel, pilih proyek yang sama dan buka Deployments. Rilis sebelum perluasan adalah `dpl_B2wKzagbWSTjBti7cZVUyrFQQmAF`. Jika dibutuhkan, pilih deployment tersebut sebagai tujuan rollback. Simpan dulu salinan privat kedua dokumen data dan folder media. Setelah rollback, admin lama hanya mengenali data versi pertama. Jangan mengedit dua versi bersamaan. Kembalikan kode versi kedua untuk memuat kembali dokumen versi kedua. Rollback kode tidak memulihkan media yang sudah dihapus permanen.


## Perbaikan admin versi 2.1

Sebelum menyimpan dokumen versi kedua, server membandingkan penanda versi yang diterima saat membaca dengan metadata Blob terbaru. Server memakai nilai ETag asli dari metadata untuk penulisan bersyarat. Perbedaan penanda W/ pada respons terkompresi tidak lagi diperlakukan sebagai perubahan isi. Pemeriksaan versi juga berlaku untuk tab versi lama yang masih terbuka.

Jika dua tab mengubah kolom berbeda, admin mencoba menggabungkannya. Untuk isian yang bertabrakan, periksa pilihan **Yang sudah tersimpan** dan **Isianmu**. Pilih **Kembali mengedit** untuk membatalkan tanpa kehilangan isian. Saat isi dan urutan daftar berubah bersamaan, periksa rincian sebelum memilih satu daftar penuh. Jika sesi berakhir saat menyimpan, masuk kembali di tab yang sama untuk melanjutkan. Isian sementara hanya ada di tab itu sampai berhasil disimpan. Menutup atau memuat ulang tab dapat menghapus isian sementara.

Pengujian konflik di dua tab berada di `tests/conflict.py`. Penyimpanan tiruan mengembalikan penanda lemah untuk pembacaan dan penanda kuat untuk metadata. Pengujian juga mencakup simpan berulang, penolakan versi usang dan pemulihan isian setelah sesi berakhir. Versi ini tidak mengubah struktur data.
