# Project Progress — Nusantara Journey

**Pembaruan terakhir:** 5 Desember 2026

**Branch kerja dokumentasi:** `feature/ai-itinerary-import`

## Selesai

- Website katalog paket, halaman detail, dashboard admin, ulasan termoderasi, dan PWA tersedia.
- Admin dapat mengelola itinerary per hari tanpa jam, serta meminta AI mengubah catatan tempel atau berkas `.txt`/`.md` menjadi draf rundown yang bisa disunting.
- Edge Function `parse-package-itinerary` telah di-deploy ke proyek Supabase dan terverifikasi berstatus **ACTIVE**.
- Perubahan fitur AI itinerary telah di-merge ke `main` dan di-push. Commit merge: `0a4f63f`.
- PRD diperbarui dan diterbitkan dalam Markdown serta PDF. Catatan wawancara tersedia sebagai dokumen terpisah dan disertakan juga di PDF PRD.
- `AGENTS.md`, README proyek, dan panduan Supabase diperbarui agar mencerminkan fitur dan konfigurasi terkini.
- `Prompts.md` mendokumentasikan prompt AI yang dipakai aplikasi dan contoh prompt manual untuk admin.

## Status wawancara

Metadata sesi (tanggal, waktu, pewawancara, narasumber, metode, dan persetujuan) dicantumkan berdasarkan informasi dari pemilik tugas. Tanya-jawab dan ringkasan adalah **draf simulasi berbantuan AI**, belum dikonfirmasi oleh narasumber, dan bukan transkrip wawancara. Minta narasumber memvalidasi jawaban sebelum dokumen diserahkan sebagai hasil wawancara aktual.

## Hal yang perlu ditindaklanjuti

- Validasi jawaban dan ringkasan wawancara dengan narasumber.
- Tinjau data paket, harga, fasilitas, foto, dan itinerary bersama pemilik usaha sebelum menjadi penawaran resmi.
- Setelah deployment frontend, coba impor catatan itinerary melalui dashboard admin dan pastikan hasil AI telah ditinjau sebelum disimpan.

## Panduan pengembangan

- Proyek memakai HTML, CSS, dan JavaScript tanpa proses build. Jalankan server statis lokal dengan `npx serve .`.
- Detail konfigurasi, migrasi, secret server, dan deployment Edge Function ada di [`supabase/README.md`](supabase/README.md).
- Jangan commit secret, data pelanggan, atau file lokal yang memuat kredensial.
- Perubahan remote seperti push, deployment, atau migrasi harus sesuai permintaan pemilik proyek.
