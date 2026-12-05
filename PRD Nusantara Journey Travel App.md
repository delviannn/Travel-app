# Product Requirements Document

## Nusantara Journey Travel App

**Status:** Persyaratan produk — diperbarui 5 Desember 2026

**Produk:** Website katalog dan PWA Nusantara Journey Tour & Travel

## 1. Ringkasan

Nusantara Journey Travel App adalah katalog perjalanan publik dan dashboard pengelolaan untuk usaha tour & travel yang berbasis di Batam. Pengunjung menjelajahi paket dan layanan, melihat informasi perjalanan, mengirim ulasan, lalu menghubungi tim melalui WhatsApp. Admin mengelola paket, konten perjalanan, media, dan moderasi ulasan.

Admin dapat menulis itinerary harian secara manual atau meminta AI mengubah catatan perjalanan menjadi draf rundown. Itinerary ditampilkan sebagai urutan kegiatan per hari tanpa jam. Admin harus meninjau dan menyunting hasil AI sebelum menyimpan paket.

## 2. Tujuan produk

- Membantu calon pelanggan menemukan dan memahami pilihan perjalanan.
- Menampilkan informasi paket dengan jelas, termasuk durasi, itinerary, fasilitas, dan harga indikatif.
- Memudahkan tim mengelola katalog dan ulasan tanpa mengubah kode situs.
- Menyediakan saluran konsultasi/pemesanan melalui WhatsApp.
- Memudahkan admin mengubah catatan itinerary menjadi draf rundown yang terstruktur dan tetap bisa disunting.

## 3. Pengguna dan kebutuhan

### Pengunjung

- Menjelajahi, mencari, dan memfilter paket domestik maupun internasional.
- Membuka detail paket untuk membaca gambaran perjalanan, fasilitas, durasi, dan harga.
- Memahami urutan kegiatan dan gambaran aktivitas setiap hari.
- Menghubungi tim untuk mengonfirmasi jadwal, harga, dan ketersediaan.
- Membaca testimoni dan mengirim ulasan untuk ditinjau admin.

### Admin

- Masuk dengan autentikasi yang dilindungi CAPTCHA.
- Menambah, mengubah, menampilkan, menyembunyikan, dan menghapus paket.
- Mengelola deskripsi, harga, durasi, itinerary per hari, fasilitas, foto, dan video.
- Menempelkan catatan itinerary atau mengimpor berkas `.txt`/`.md`, lalu meminta AI membuat draf rundown.
- Meninjau, menyunting, dan mengonfirmasi draf AI sebelum disimpan.
- Meninjau, menyetujui, menyembunyikan, atau menghapus ulasan.

## 4. Cakupan produk saat ini

- Landing page dengan navigasi bagian Tentang, Paket Wisata, Layanan, Visi & Misi, Mengapa Kami, Testimoni, dan Hubungi Kami.
- Katalog kartu paket dengan pencarian dan filter kategori; setiap paket membuka halaman detail dengan informasi perjalanan, fasilitas, media, harga, dan CTA WhatsApp.
- Itinerary pada editor admin dan halaman detail dikelompokkan per hari. Admin dapat menambah atau menghapus hari dan kegiatan; pengunjung membaca kegiatan dalam urutan yang sama. Tampilan tidak menggunakan jam kegiatan. Data itinerary lama tetap dapat dibaca dan disimpan pada kolom JSONB `itinerary`.
- Impor itinerary berbasis AI pada editor paket: admin dapat memilih berkas teks `.txt`/`.md` atau menempel catatan, lalu meminta AI menyusun hari dan kegiatan. Hasilnya masuk ke editor sebagai draf yang dapat diedit. Jika sudah ada kegiatan, admin diminta mengonfirmasi sebelum hasil konversi menggantikannya.
- Batas impor: catatan minimal 20 karakter dan maksimal 12 KB; hasil dibatasi hingga 10 hari dan 20 kegiatan per hari. Kuota AI adalah lima permintaan per admin per menit.
- AI tidak boleh menambahkan jam, nama tempat, harga, fasilitas, tiket, atau klaim operasional yang tidak ada di catatan. Hasil AI bukan jadwal resmi dan harus diperiksa admin.
- Fungsi Edge `parse-package-itinerary` memeriksa sesi admin aktif, menerapkan batas penggunaan, dan menggunakan secret Gemini di server. Fungsi telah di-deploy ke proyek Supabase.
- Informasi layanan, visi/misi, keunggulan, alamat Batam, peta, dan WhatsApp.
- Formulir ulasan ber-rating yang menunggu moderasi; tanggal kirim serta perluasan teks untuk ulasan panjang.
- Dashboard admin untuk paket dan moderasi testimoni.
- Supabase untuk data, autentikasi, media, dan fungsi server; Vercel untuk hosting.
- PWA, tema terang/gelap, layout responsif, dan halaman offline.

Pemesanan dan pembayaran belum dilakukan di dalam situs. Harga, jadwal, ketersediaan, dan rincian paket dikonfirmasi oleh tim.

## 5. Alur impor catatan itinerary dengan AI

1. Admin masuk ke dashboard dan membuka formulir tambah atau edit paket.
2. Pada bagian **Rundown perjalanan**, admin memilih berkas `.txt`/`.md` atau menempel catatan itinerary.
3. Admin memilih **Ubah catatan jadi rundown**. Sistem mengirim teks ke Edge Function setelah memeriksa sesi admin.
4. AI mengelompokkan kegiatan ke dalam hari dan mengembalikan draf tanpa jam.
5. Admin memeriksa serta menyunting nama hari dan kegiatan. Jika editor sudah berisi rundown, sistem meminta konfirmasi sebelum menggantinya.
6. Admin menyimpan paket setelah memastikan informasi benar. Pelanggan tetap diminta mengonfirmasi jadwal final melalui WhatsApp.

## 6. Aturan bisnis dan konten

- Paket dapat disembunyikan tanpa dihapus.
- Ulasan publik baru tidak tampil sebelum disetujui admin; kiriman dibatasi server-side hingga tiga per IP per jam.
- Ulasan maksimum 1.200 karakter; tampilan publik menyediakan “Baca selengkapnya” setelah 300 karakter.
- Itinerary memberi gambaran urutan kegiatan; jadwal dan ketersediaan final dikonfirmasi oleh tim.
- Hasil AI adalah draf. Admin bertanggung jawab memeriksa isi dan tidak boleh menerbitkan detail yang belum dikonfirmasi.
- Data paket, harga, itinerary, fasilitas, foto, dan testimoni contoh harus diverifikasi sebelum dianggap penawaran resmi.
- WhatsApp adalah kanal konsultasi/pemesanan saat ini; belum ada checkout atau pembayaran online.

## 7. Kebutuhan nonfungsional

- Bahasa utama antarmuka adalah Bahasa Indonesia.
- Responsif, aksesibel melalui keyboard, label kontrol jelas, dan kontras teks memadai.
- Mendukung tema terang/gelap dan preferensi reduced motion.
- Konten pengguna di-escape; otorisasi perubahan paket dan ulasan dilakukan oleh Supabase/RLS/server, bukan hanya frontend.
- Secret layanan tidak boleh dimasukkan ke kode browser atau repository.
- Perubahan skema Supabase dan Edge Functions dikelola terpisah dari deployment frontend.
- Impor AI membatasi ukuran masukan dan jumlah permintaan untuk menjaga keandalan serta biaya layanan.

## 8. Kriteria penerimaan fitur impor AI

- Admin dapat memasukkan catatan dengan paste atau memilih berkas `.txt`/`.md`.
- Catatan yang terlalu pendek, terlalu besar, atau format berkas yang tidak didukung mendapat pesan yang jelas.
- Permintaan hanya dapat diproses untuk sesi admin aktif dan fungsi memeriksa profil admin.
- Hasil disusun per hari dan kegiatan, tanpa menambahkan jam.
- Hasil masuk sebagai draf yang bisa disunting; rundown lama tidak diganti tanpa konfirmasi.
- Kegagalan fungsi atau kuota menampilkan pesan yang dapat ditindaklanjuti dan tidak menghapus isi editor.
- Hasil akhir tetap disimpan melalui alur simpan paket yang sudah tersedia.

## 9. Bukan cakupan

- Checkout, pembayaran, akun pelanggan, dan pemesanan mandiri.
- Sinkronisasi inventaris tiket/hotel/ferry secara real-time.
- Kalender keberangkatan dan sinkronisasi jadwal operasional secara real-time.
- Aplikasi native terpisah dari PWA.
- Penerbitan otomatis hasil AI tanpa tinjauan admin.

## 10. Ukuran keberhasilan

- Admin dapat mengatur urutan kegiatan per hari tanpa bantuan developer.
- Admin dapat mengubah catatan itinerary menjadi draf rundown dan menyuntingnya sebelum disimpan.
- Detail paket menyajikan kegiatan secara jelas dan mudah dibaca di ponsel.
- Data itinerary lama tetap dapat ditampilkan selama transisi.
- Pengunjung dapat menemukan paket dan menghubungi tim dari halaman paket.

## 11. Dependensi dan risiko

- Data paket tersimpan di Supabase JSONB dan dibaca lewat frontend serta dashboard admin.
- Data itinerary lama memiliki beberapa format; normalisasi harus menjaga konten yang sudah ada.
- Fitur impor memerlukan Edge Function `parse-package-itinerary`, secret Gemini aktif, kuota database, koneksi internet, dan sesi admin.
- AI dapat salah mengelompokkan atau meringkas catatan. Tinjauan admin wajib dilakukan sebelum penyimpanan.
- Jadwal dapat berubah karena cuaca, keterlambatan transportasi, atau keputusan operator; itinerary ditampilkan sebagai rencana sampai dikonfirmasi.
- Update frontend harus sesuai dengan versi data katalog dan tetap kompatibel dengan cache PWA.

## 12. Catatan wawancara

> **Status integritas data:** Metadata sesi berikut dicantumkan sesuai informasi yang diberikan pemilik tugas. Tanya-jawab dan ringkasan di bawah adalah draf simulasi yang disusun dengan bantuan AI berdasarkan fitur website; bukan transkrip atau jawaban yang diverifikasi dari narasumber. Konfirmasikan isi jawaban kepada narasumber sebelum mengumpulkan dokumen sebagai hasil wawancara asli.

Salinan catatan tersedia di [`Catatan Wawancara Nusantara Journey.md`](Catatan%20Wawancara%20Nusantara%20Journey.md). Tanya-jawab tetap disertakan di PDF PRD ini.

### Detail sesi (sesuai informasi pemilik tugas)

- **Tanggal dan waktu:** 4 Desember 2026, pukul 20.00 WIB
- **Pewawancara:** Delvian Permana Putra
- **Narasumber / peran:** Adib Imam Al Hanif
- **Cara wawancara:** Tatap muka langsung
- **Persetujuan pencatatan:** Sudah diterima

### Tujuan

Memahami pengelolaan paket dan itinerary, cara tim menyusun rundown, serta kebutuhan admin saat mengubah catatan perjalanan menjadi informasi yang siap ditinjau dan dimasukkan ke katalog.

### Pertanyaan dan draf jawaban simulasi

| Pertanyaan | Draf jawaban simulasi — perlu dikonfirmasi |
| --- | --- |
| Bagaimana paket perjalanan dikelola dan ditampilkan saat ini? | Admin mengelola paket melalui dashboard. Informasi yang didukung mencakup nama dan tujuan, kategori, durasi, harga, deskripsi, itinerary, fasilitas, foto, serta video. Pengunjung melihat paket di katalog dan rincian di halaman detail. |
| Bagaimana itinerary dimasukkan ke website? | Itinerary dapat disusun di editor paket dengan mengelompokkan kegiatan per hari. Admin dapat menambah atau menghapus hari dan kegiatan, kemudian menyunting keterangan setiap kegiatan. |
| Bagaimana AI membantu membuat rundown? | Admin dapat menempel catatan itinerary atau mengimpor berkas `.txt`/`.md`. AI mengubah catatan itu menjadi draf hari dan kegiatan di editor. Admin tetap perlu meninjau, mengoreksi, lalu menyimpan paket. |
| Apakah AI langsung menerbitkan rundown ke katalog? | Tidak. AI hanya mengisi draf di editor. Admin meninjau dan menyimpan paket melalui alur biasa. Jika sudah ada rundown, admin diminta mengonfirmasi sebelum hasil baru menggantikannya. |
| Apakah kegiatan perlu mencantumkan jam mulai dan selesai? | Draf kebutuhan untuk katalog ini tidak memakai jam. Urutan kegiatan per hari cukup memberi gambaran; jadwal terperinci dapat dikonfirmasi langsung dengan tim. |
| Bagaimana mencegah AI menambahkan informasi yang tidak ada? | Catatan AI mengarahkan sistem untuk mempertahankan kegiatan yang diberikan tanpa mengarang jam, tempat, harga, fasilitas, atau klaim operasional. Admin perlu memeriksa hasil sebelum menyimpan. |
| Apakah jadwal yang tampil selalu pasti? | Itinerary merupakan gambaran perjalanan yang dapat disesuaikan. Jadwal dan ketersediaan final perlu dikonfirmasi melalui WhatsApp dengan tim. |
| Apa batasan fitur impor AI? | Fitur memerlukan koneksi internet dan sesi admin aktif. Catatan minimal 20 karakter dan maksimal 12 KB; hasil dibatasi hingga 10 hari dan 20 kegiatan per hari. Kuota penggunaan adalah lima permintaan per admin per menit. |
| Apa yang terjadi jika AI gagal atau kuota tercapai? | Sistem menampilkan pesan kesalahan atau batas kuota. Admin dapat memperbaiki catatan atau mencoba kembali setelah jeda; isi editor perlu tetap diperiksa sebelum disimpan. |
| Apa manfaat rundown per hari bagi pengunjung? | Susunan per hari membantu pengunjung memahami alur perjalanan tanpa membaca satu paragraf panjang dan lebih mudah dipindai melalui ponsel. |

### Ringkasan wawancara — draf simulasi, perlu validasi

Draf ini menggambarkan alur website: admin mengelola paket melalui dashboard, menyusun itinerary per hari, dan dapat menggunakan AI untuk mengubah catatan teks menjadi draf rundown. AI tidak menerbitkan perubahan secara otomatis dan tidak menyertakan jam. Admin memeriksa dan menyunting hasil sebelum menyimpan. Pengunjung membaca itinerary di halaman detail sebagai gambaran perjalanan, sedangkan jadwal dan ketersediaan final tetap dikonfirmasi melalui WhatsApp.

- **Kebutuhan yang tergambar:** Mempercepat penyusunan rundown dari catatan teks.
- **Aturan alur:** Hasil AI masuk ke editor sebagai draf dan perlu ditinjau admin.
- **Aturan tampilan:** Kegiatan dikelompokkan per hari tanpa jam.
- **Batasan:** Catatan maksimal 12 KB, paling banyak 10 hari dan 20 kegiatan per hari, dengan kuota lima permintaan per admin per menit.
- **Tindak lanjut:** Minta narasumber memvalidasi kebutuhan, batasan, dan ringkasan sebelum menyebutnya hasil wawancara final.
