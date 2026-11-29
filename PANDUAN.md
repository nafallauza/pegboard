# Pegboard — panduan pasang

Wallpaper meja kerja yang bisa dipakai: to-do dengan deadline, jam dan cuaca, kalender dengan agenda hari ini, timer fokus 25 menit, jurnal harian, dan kucing di rak yang bisa dielus. Tampilannya ikut mode terang/gelap Windows.

## 1. Pasang di Lively Wallpaper (Windows)

1. Pasang **Lively Wallpaper** dari Microsoft Store (gratis).
2. Buka Lively → tombol **+** (Tambah wallpaper) → pilih file `pegboard.zip`, atau seret zip-nya ke jendela Lively.
3. Klik Pegboard di daftar untuk menjadikannya wallpaper.
4. Supaya widget bisa diklik: Lively → **Pengaturan → Wallpaper → Input wallpaper** → pilih **Mouse** (dan centang Keyboard agar bisa mengetik to-do dan jurnal). Input hanya sampai ke wallpaper saat desktop terlihat, jadi kecilkan jendela lain dulu (`Win + D`).

Tanpa Lively, buka `index.html` di Chrome atau Edge lalu tekan F11 untuk melihatnya layar penuh.

## 2. Atur nama, kota, dan warna

Dua cara, hasilnya sama:

- Klik ikon gerigi di kanan bawah wallpaper.
- Atau di Lively: klik kanan Pegboard → **Customize**.

Isi nama (tampil di sampul jurnal), kota untuk cuaca, mode tampilan, dan warna aksen.

## 3. Sambungkan Google Calendar (opsional, ±5 menit)

Wallpaper tidak bisa membaca Google Calendar langsung, jadi kamu membuat jembatan kecil di akun Google-mu sendiri. Tidak ada server pihak ketiga; datamu hanya lewat Google.

1. Buka [script.google.com](https://script.google.com) → **Proyek baru**.
2. Hapus isi editor, tempel seluruh isi file `google-calendar.gs`, lalu **Simpan** (ikon disket).
3. Klik **Terapkan → Deployment baru** → ikon gerigi → **Aplikasi web**.
   - Jalankan sebagai: **Saya**
   - Yang memiliki akses: **Siapa saja**
4. Klik **Terapkan**, lalu **Izinkan akses**. Google akan memperingatkan bahwa aplikasinya belum diverifikasi. Itu wajar karena skrip ini buatanmu sendiri: pilih **Lanjutan → Buka (tidak aman)** → **Izinkan**.
5. Salin **URL aplikasi web** (berakhiran `/exec`) dan tempel di Pengaturan wallpaper → **Link Google Calendar**.

Agenda diperbarui tiap 10 menit. Semua kalender yang terlihat di Google Calendar ikut tampil, dengan warnanya masing-masing.

**Jaga link itu.** Siapa pun yang punya link `/exec` bisa melihat jadwalmu. Jangan ditempel di tempat umum. Kalau bocor, buka lagi proyeknya → **Terapkan → Kelola deployment** → arsipkan, lalu buat deployment baru.

Skrip ini hanya membaca kalender. Ia tidak bisa menambah, mengubah, atau menghapus acara.

## 4. Libur nasional

Libur nasional Indonesia 2026–2027 sudah ada di dalam wallpaper (titik kecil di tanggal dan tertulis di agenda). Bisa dimatikan di Pengaturan.

## Pertanyaan umum

**To-do dan jurnal tersimpan di mana?**
Di komputer ini saja (penyimpanan lokal Lively/browser). Tidak tersinkron ke Google Tasks atau perangkat lain.

**Widget tidak bisa diklik.**
Aktifkan Input wallpaper → Mouse (langkah 1.4) dan pastikan tidak ada jendela yang menutupi desktop.

**Cuaca tidak muncul.**
Butuh internet. Cek ejaan kota di Pengaturan, misalnya "Yogyakarta", bukan "Jogja".

**Agenda kosong padahal ada acara.**
Pastikan link berakhiran `/exec` (bukan `/dev`) dan akses deployment "Siapa saja". Buka link-nya di browser: kalau keluar teks `{"events":[...]}`, jembatannya sudah jalan.

**Layarku 1366×768 / 4K, apakah pas?**
Sudah dicoba di 1366×768 dan 1920×1080. Di layar lebih besar (2K/4K) ukurannya ikut membesar, tapi teks berhenti membesar di batas tertentu agar tidak kebesaran.

## Lisensi

Gratis: boleh dipakai, diubah, dan dibagikan ke siapa saja, asal **tidak dijual** atau dipakai untuk mencari untung. Detailnya ada di file `LICENSE` (PolyForm Noncommercial 1.0.0). Font Geist dan Geist Mono memakai SIL Open Font License.

Dibuat oleh [nafallauza](https://github.com/nafallauza).
