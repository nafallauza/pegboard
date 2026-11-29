# Pegboard: wallpaper desktop produktif

Wallpaper HTML untuk Lively Wallpaper (Windows) dan browser. Produk pertama dari seri tema desktop, dijual di Lynk.id.

## Arah
Luxury minimal yang hangat: papan berlubang abu-abu, kartu polos, banyak ruang kosong. Tidak ada benda hiasan selain satu rak.

## Signature
**Rak dengan kucing.** Satu rak tergantung di papan dengan pot tanaman dan kucing hitam yang tidur melingkar. Klik kucing: ia membuka mata dan mengeong. Ekornya bergoyang pelan tiap beberapa detik. Kucing yang sama muncul di sampul jurnal.

## Font
- Geist: semua teks.
- Geist Mono: jam besar, jam agenda, timer.
Keduanya dari Google Fonts. Kalau offline, jatuh ke font sistem.

## Palet (60-30-10)
| Token | Terang | Gelap |
|---|---|---|
| board (60) | #c4c4c1 | #202127 |
| lubang | #b1b1ae | #2b2d34 |
| kartu (30) | #f3f3f1 | #2c2e35 |
| teks | #353533 | #e3e3e0 |
| teks pudar | #6f6f6b | #9496a0 |
| garis | #dcdcd9 | #3a3c44 |
| rak | #8f8f8b | #4a4c55 |
| aksen (10) | #c98f2e | #d9a441 |

Mode terang/gelap ikut sistem (prefers-color-scheme), bisa dikunci di pengaturan. Aksen bisa diganti pembeli.
Aksen hanya dipakai untuk: tanggal hari ini, jadwal yang sedang berjalan, deadline hari ini/telat, tombol mulai fokus, mata kucing.

## Layout (16:9, semua ukuran ikut lebar layar)
| Area | Posisi | Isi |
|---|---|---|
| Kolom kiri | 3% kiri, 6–86% tinggi | To-do: tambah tugas + deadline, centang, hapus, selesai hari ini dicoret |
| Tengah atas | 33% kiri | Jam besar, tanggal, cuaca |
| Tengah bawah | rak 33–64% | Pot + kucing (signature) |
| Kolom kanan atas | 70% kiri | Kalender bulan + agenda hari terpilih (iCal Google + libur Indonesia) |
| Kanan bawah | 70% & 84.5% | Pomodoro, buku Jurnal |
| Pojok kanan bawah | dock | Sembunyikan widget, pengaturan |

## Gerak
- Kartu masuk sekali saat dibuka (fade + naik 6px, stagger 80 ms).
- Ekor kucing bergoyang pelan tiap 6 detik; kedip mata acak.
- Hover kartu: tidak ada. Hover tombol: latar sedikit lebih terang.
- Semua mati dengan prefers-reduced-motion.

## Data
- Semua tersimpan di localStorage wallpaper (tidak dikirim ke mana pun).
- Kalender: alamat iCal rahasia Google ("Alamat rahasia dalam format iCal"), tanpa login.
- Cuaca: Open-Meteo (gratis, tanpa kunci).
- Pengaturan bisa dari panel di wallpaper atau panel Customize di Lively.
