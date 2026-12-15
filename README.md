# SHAPII — Marketplace & Layanan Lokal

SHAPII adalah aplikasi web marketplace UMKM lokal dan layanan jasa yang dilengkapi perhitungan ongkir berbasis koordinat GPS, alur pesanan pembeli, panel kurir/driver, pembuat kartu ucapan 24 jam dengan unduhan PNG dan nada musik, serta koleksi 6 mini game arcade klasik. Backend data menggunakan **Google Apps Script**, **Google Sheets**, dan **Google Drive**, sedangkan frontend siap di-deploy ke **Vercel** sebagai **PWA**.

---

## Fitur Utama

* **Katalog Produk & Layanan Jasa**: Pencarian real-time, filter 12 kategori (`Semua`, `Makanan`, `Minuman`, `Fashion`, `Aksesoris`, `Buah`, `Pertanian`, `Peternakan`, `Bangunan`, `Warung`, `Digital`, `Layanan Jasa`), status toko `BUKA` / `TUTUP` berdasarkan jam operasional dan stok, serta tampilan detail produk/video promo.
* **Keranjang & Ongkir GPS**: Perhitungan jarak koordinat GPS (Haversine km) antara titik asal toko/pengaturan dan pembeli, pratinjau metode pembayaran **COD** dan **QRIS / Transfer Bank**, serta validasi dan pengurangan stok otomatis saat checkout.
* **Pesanan & Panel Kurir**: Pelacakan status pesanan (`Dikemas`, `Diklaim`, `Diambil`, `Dikirim`, `Selesai`) untuk pembeli serta panel driver berkunci sandi untuk mengklaim order, memperbarui status pengiriman, dan mencatat log tugas.
* **Fun — Kartu Ucapan 24 Jam & Arcade**:
  * Pembuat kartu ucapan dengan masa aktif 24 jam, tema warna, animasi kartu, pemutar nada musik, dan unduh kartu sebagai gambar `.png`.
  * 6 mini game klasik (*Tetris*, *Snake*, *Pac-Man*, *Arkanoid*, *Space Invaders*, dan *Pong*) dengan kontrol layar sentuh/tombol dan efek suara.
* **Profil & Bantuan Admin**: Pengelolaan data profil pengguna dan kotak pesan bantuan admin.

---

## Struktur Repositori

```text
.
├── .gitignore
├── README.md
├── package.json
├── vercel.json
├── manifest.json
├── index.html
├── logo.png
├── scripts/
│   └── inject-env.mjs
└── gas/
    └── Code.gs
