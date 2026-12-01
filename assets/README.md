# Aset Media Undangan Pernikahan

Folder ini menyimpan file audio latar dan panduan penggantian gambar placeholder.

## 1. Musik Latar
- File aktif saat ini: `wedding-music.wav` (musik instrumental ambient lembut).
- Jika ingin mengganti dengan lagu pilihan Anda sendiri:
  1. Simpan file MP3 Anda di folder ini sebagai `assets/wedding-music.mp3`.
  2. Pada file `index.html`, ubah atribut `src` pada elemen `<audio id="bg-music">` (atau tambahkan `<source src="assets/wedding-music.mp3" type="audio/mpeg">` di atas sumber `.wav`).

## 2. Foto Mempelai & Galeri
- Saat ini seluruh foto menggunakan URL terkurasi dari Unsplash agar langsung tampil tanpa konfigurasi tambahan.
- Untuk memakai foto pribadi:
  1. Letakkan foto di folder `assets/images/` (disarankan format `.webp` atau `.jpg` terkompresi di bawah 300 KB).
  2. Ganti atribut `src` pada tag `<img>` terkait di `index.html` dan properti `src` pada array `WEDDING_CONFIG.gallery` di `script.js`.
