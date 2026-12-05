# Nusantara Journey Travel App

Website katalog dan aplikasi web progresif (PWA) untuk Nusantara Journey Tour & Travel di Batam. Pengunjung dapat melihat paket perjalanan, membaca dan mengirim ulasan, lalu menghubungi tim melalui WhatsApp. Tim mengelola paket dan moderasi ulasan dari dashboard admin.

**Situs produksi:** [nusantarajourney.vercel.app](https://nusantarajourney.vercel.app/)

## Fitur

- Katalog paket dengan pencarian, filter, dan halaman detail yang menampilkan urutan kegiatan itinerary per hari.
- Informasi layanan, visi dan misi, testimoni, serta kontak usaha.
- Formulir ulasan pelanggan dengan rating. Ulasan menunggu persetujuan admin sebelum ditampilkan; ulasan panjang memiliki tombol **Baca selengkapnya** dan tanggal kirim.
- Dashboard admin untuk mengelola paket, foto/video, dan ulasan.
- Tema terang/gelap, tampilan responsif, carousel, dan dukungan instalasi serta akses offline PWA.
- Cloudflare Turnstile untuk login admin dan Edge Functions Gemini untuk membuat draf deskripsi paket serta mengubah catatan itinerary menjadi draf rundown per hari.
- Rate limit server-side kiriman ulasan: maksimal tiga ulasan per alamat IP per jam.

Pemesanan dan pembayaran online belum tersedia. Pengunjung menghubungi tim untuk bertanya dan memesan melalui WhatsApp.

## Menjalankan secara lokal

Pastikan Node.js tersedia, lalu jalankan server statis dari direktori proyek:

```sh
npx serve .
```

Buka alamat localhost yang ditampilkan. Server lokal disarankan agar tautan relatif dan service worker/PWA berfungsi dengan benar. Halaman utama ada di `index.html`; dashboard admin ada di `admin.html`.

## Teknologi

- HTML, CSS, dan JavaScript tanpa framework atau proses build.
- Supabase Database, Auth, Storage, dan Edge Functions.
- Vercel untuk hosting situs.
- Cloudflare Turnstile dan Gemini untuk fitur terkait admin.

## Konfigurasi dan keamanan

Frontend membaca URL Supabase, publishable/anon key, dan sitekey Turnstile dari `supabase-config.js`. Publishable/anon key dan sitekey memang digunakan di browser; batasi akses melalui kebijakan RLS dan konfigurasi Supabase yang benar.

Jangan menaruh `service_role` key, Turnstile secret, atau `GEMINI_API_KEY` di file frontend atau Git. Simpan secret di pengaturan server Supabase. `.env.example` hanya contoh nama variabel dan bukan konfigurasi yang otomatis dibaca situs statis.

Panduan menyiapkan Supabase, skema database, Edge Functions, migrasi rate limit, CAPTCHA, dan media ada di [`supabase/README.md`](supabase/README.md).

Untuk mengimpor rundown, buka editor paket di dashboard admin. Tempel catatan atau pilih berkas `.txt`/`.md`, lalu pilih **Ubah catatan jadi rundown**. Hasil AI masuk sebagai draf yang perlu diperiksa dan disunting admin sebelum paket disimpan. Fitur ini memerlukan koneksi internet dan sesi admin aktif.

Kebutuhan dan cakupan produk dirangkum di [`PRD Nusantara Journey Travel App.md`](PRD%20Nusantara%20Journey%20Travel%20App.md).

Instruksi dan contoh prompt AI untuk draf deskripsi serta rundown itinerary ada di [`Prompts.md`](Prompts.md).

## Data usaha dan paket

- Nomor WhatsApp yang digunakan situs: `0823 8957 1315`.
- Paket, harga, itinerary, fasilitas, dan materi foto awal dapat berupa contoh atau estimasi. Verifikasi semuanya dengan pemilik sebelum dianggap sebagai penawaran resmi.
- Migrasi untuk memperbarui nomor WhatsApp di proyek Supabase yang sudah ada tersedia di [`supabase/update-whatsapp-number.sql`](supabase/update-whatsapp-number.sql). Pastikan migrasi sesuai kondisi database sebelum menerapkannya.

## Rilis dan pemeliharaan

- Situs saat ini dihosting di Vercel. Perubahan yang di-push ke branch produksi dapat memicu deployment sesuai pengaturan proyek Vercel.
- Perubahan HTML/CSS/JavaScript tidak memerlukan proses build.
- Perubahan skema atau migrasi SQL harus diterapkan ke proyek Supabase secara terpisah. Edge Function juga perlu di-deploy secara terpisah.
- Setelah perubahan, tinjau alur katalog, detail paket, login admin, unggah media, moderasi ulasan, dan tautan WhatsApp pada layar desktop dan ponsel.

Jangan commit kredensial, data pelanggan, atau file lokal yang berisi secret.
