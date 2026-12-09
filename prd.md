# PRD — Website Kampung Kue

## 1. Latar belakang

Kampung Kue adalah kampung tematik berbasis produksi dan grosir kue tradisional di Jl. Rungkut Lor Gg. II No. 1, Surabaya. Client (Obey) meminta website dengan design yang sudah mereka buat sendiri (12 file SVG + font) dan katalog kue yang tampilannya seperti homepage chefmasanyc.com: lapangan foto kue yang bisa di-drag untuk dieksplor, mengalir ke bawah. Lebar acuan client 1980, artboard design 1920.

Website dibuat sebagai **halaman-halaman terpisah**, bukan satu halaman panjang:

- `index.html` — landing utama
- `jenis-kue.html` — katalog kue
- `atur-kunjungan.html` — informasi dan alur kunjungan
- `galeri.html` — galeri foto

## 2. Pengguna

1. **Pengunjung umum** — ingin tahu Kampung Kue itu apa, buka jam berapa, alamatnya di mana, kue apa saja yang ada. Tidak perlu izin untuk jalan-jalan dan jajan.
2. **Pengulak/pedagang** — datang dini hari untuk kulakan; butuh jam buka dan alamat yang jelas.
3. **Kunjungan terencana** — sekolah, komunitas, instansi yang mau kegiatan/edukasi; butuh alur pengajuan dan kontak.
4. **Pengelola/paguyuban** — pemilik konten; ke depan memperbarui daftar kue, kabar, dan galeri.

## 3. Ruang lingkup

Termasuk: 4 halaman di atas, katalog interaktif (drag, zoom, filter, drawer detail), nav antarhalaman, footer bersama, responsif HP/tablet/desktop, font lokal client.

Di luar ruang lingkup v1: e-commerce/cart/checkout, login, CMS, pembayaran, multi-bahasa penuh (tombol "ID" di design cukup tampil sebagai penanda), duplikasi tile katalog demi terlihat penuh.

## 4. Isi per halaman (teks asli design client — jangan dikarang ulang)

### 4.1 `index.html` — Landing

- **Hero**: nav pill putih (Kampung Kue, Atur Kunjungan, Lihat Jenis Kue, Galeri, tombol "Buka di maps", penanda "ID"), judul "Kampung Kue", sub "Rungkut, Surabaya", siluet rumah, scallop hijau, kubah putih.
- **Tentang Kampung Kue**: "Terletak di Jl. Rungkut Lor Gg. II No. 1, Surabaya, Kampung Kue merupakan kampung tematik berbasis produksi dan grosir kue tradisional. Namanya berasal dari keunikan satu gang yang dipenuhi warga dengan usaha produksi dan penjualan berbagai jajanan tradisional dan modern." Tombol "Buka di maps".
- **Statistik**: 68 Produsen (Pelaku UMKM aktif) · Rp1.500 Harga Mulai Dari (ramah di kantong) · 70+ Varian (pilihan kue basah, kering, hingga camilan kekinian) · 11+ Lapak Pedagang (tersedia di sentra penjualan tiap hari). Tombol "Lihat jenis kue" menuju `jenis-kue.html`.
- **Strip daun pisang** dengan foto kue cut-out menembus strip.
- **Pendiri**: foto oval Ibu Chairul Mahpuduah (pendiri Kampung Kue). Teks: berawal dari keprihatinan atas kesulitan ekonomi ibu rumah tangga yang terjerat rentenir, Bu Irul mengajak warga memproduksi kue bersama; bermula dari dua orang hingga puluhan produsen; beliau aktivis pemberdayaan perempuan yang merupakan perantau dari Kediri, Jawa Timur. *(Tulis lengkap sesuai design; jangan memotong di tengah kalimat.)*
- **Linimasa Perjalanan**: 2005 Bu Irul menginisiasi pemberdayaan warga lewat produksi kue setelah usaha kerajinan jahit tidak berhasil · 2009 peresmian nama "Kampung Kue" · 2022 peresmian "Kampung Wisata Kue" oleh Wali Kota Surabaya Eri Cahyadi.
- **Jam Buka**: latar ungu, busur matahari, lingkaran "03:30", "Mulai Buka", teks "Jam buka kampung kue mulai dari jam 03.00 dini hari hingga 09.00 pagi" dan "Pembeli mulai datang terutama para pengulak". *(Dua versi jam ini dipertahankan apa adanya sampai client mengonfirmasi — lihat §8.)*
- **Kutipan**: "Berawal dari Tangan Perempuan Kampung kue ini Terbentuk."
- **Kabar Kegiatan**: Cooking Class — "Ikut mengaduk adonan bersama ibu ibu disana." · Wisata Edukasi — "Kenali cerita di balik kue, dari dapur sampai lapak" · Bazaar Takjil — "Saat Ramadan, lapak kue dan takjil memenuhi jalan kami." Tombol "Atur Kunjungan" menuju `atur-kunjungan.html`.
- **Kabar Warta**: "Kampung Kue Rungkut Lor: Dari PHK, Lahirlah Ribuan Kue yang Menghidupi Warga" · "Kampung Kue Rungkut jadi wadah pemberdayaan perempuan di Surabaya" · "Semarak Pasar Takjil di Kampung Kue Surabaya, Gandeng Ratusan Pedagang dari 6 Kelurahan". Tiap kartu tombol "Selengkapnya" (tautan tujuan menunggu client; sementara boleh `#` dengan catatan, jangan mengarang URL berita).
- **Footer**: kolom Kampung Kue + deskripsi singkat, Jelajahi (Tentang Kampung Kue, Sejarah & Pendiri, Jenis Kue, Informasi Kunjungan), Informasi (Jam Operasional, Alamat & Lokasi, Kontak / Narahubung).

### 4.2 `jenis-kue.html` — Katalog

- Header scallop + gradien biru + judul "Jenis Kue" + kubah putih.
- Judul katalog "Ada 70+ Varian Kue."
- Lapangan tile cut-out tersebar dan diacak, drag to explore licin, hint hilang setelah drag pertama, zoom dua level +/− kiri bawah, filter pill tengah bawah (Kue Basah, Kue Kering, Camilan Kekinian, Gurih; OR; Clear All berhitung), drawer detail kiri ±35% (layar penuh di HP) dengan URL per kue, Back membuka lagi, tautan dingin membuka drawer. Rincian perilaku di `design.md` §6.
- Data awal 21 tile dari design, urutan sumber: Onde-Onde, Kue Apem, Pastel, Kue Cung-cung, Nagasari, Kue Tok, Lumpia, Klepon, Putu Ayu, Dadar Gulung, Kue Lumpur, Lemper, Kue Wajik, Carabinang, Risol, Tahu Isi, Donat, Pie Susu, Lumpia, Cucur, Bolu Kukus. *(Lumpia ganda dan gambar lapis legit berlabel Lumpia dipertahankan + dicatat sebagai pertanyaan client.)*
- Kategori tiap kue adalah penugasan sementara yang masuk akal (basah/kering/kekinian/gurih) dan ditandai di kode sebagai menunggu daftar final client. Harga per kue **tidak ditampilkan** sampai client memberi data; yang ada hanya "harga mulai Rp1.500".
- Penutup: "Eksplor lebih banyak kue dengan mengunjungi kampung kue" + tombol "Kunjungi Kampung Kue" menuju `atur-kunjungan.html`.

Skema data per kue (satu sumber di `assets/js/data-kue.js`):

```js
{ slug, nama, kategori: ["basah"|"kering"|"kekinian"|"gurih"], foto, deskripsi }
```

Deskripsi singkat boleh ditulis dari pengetahuan umum kue tersebut, satu-dua kalimat, tanpa mengarang harga/klaim Kampung Kue.

### 4.3 `atur-kunjungan.html`

- Header seperti Jenis Kue, judul "Atur Kunjungan".
- Alur pagi: 03.30 mulai buka, ramai pengulak · 06.00 ramai pengunjung luar/pelajar/keluarga · 09.00 mulai sepi, bersiap tutup.
- Alamat: "Jl. Rungkut Lor Gg. II No.1, Kali Rungkut, Kec. Rungkut, Surabaya 60293", jam operasional "Senin-Minggu, 03.30-09.30" *(versi kedua — lihat §8)*, tombol "Salin Alamat" (benar-benar menyalin) dan "Buka Maps".
- Informasi Pengunjung Umum: hanya jalan-jalan/jajan tidak perlu izin; datang di jam kegiatan; minta izin sebelum memotret orang yang bekerja; warga menyambut hangat.
- Alur Proses Berkegiatan 01–05: mengajukan surat resmi ke Ketua Paguyuban + mengisi form kegiatan · surat pemberitahuan/izin ke Camat Rungkut · diskusi bentuk kegiatan · pelaksanaan sesuai jadwal/kesepakatan · dokumentasi dan publikasi ke media sosial Kampung Kue. *(Urutan persis mengikuti design; bila nomor di design berbeda, ikuti design dan catat.)*
- Checklist persiapan dengan hitungan "0/5 selesai" yang benar-benar berubah saat dicentang.
- Media sosial `@kampung_kueku`; tombol "Isi Form Kunjungan" dan "Hubungi Ketua Paguyuban". Tujuan form dan nomor WA menunggu client — tombol tidak boleh pura-pura terkirim ke server; sementara tampilkan ringkasan yang bisa disalin atau tautan placeholder berlabel jelas di kode.

### 4.4 `galeri.html`

- Header scallop + gradien, judul "Galeri", kubah putih, tombol "Atur Kunjungan".
- 1 foto besar suasana pasar dini hari + 4 foto kecil grid 2×2 (di HP bertumpuk rapi).
- Alt text bermakna tiap foto. Foto dari aset client; bila foto dokumentasi asli belum tersedia, pakai placeholder berlabel jelas — jangan foto stok yang mengaku dokumentasi Kampung Kue.

## 5. Aset dan font

Struktur folder kerja client:

```
backery/
  assets/
    fonts/Google_Sans.zip
    fonts/Noto_Serif.zip
  fix design web-01.svg … fix design web-12.svg
  SKILL.md
```

- Ekstrak kedua zip font ke `assets/fonts/`, daftarkan `@font-face` (Google Sans untuk UI/badan, Noto Serif Condensed untuk judul). Periksa lisensi di dalam zip sebelum publikasi.
- SVG adalah referensi layout + sumber bentuk vektor (scallop, kubah, doodle, siluet). Perhatian: gambar di dalam SVG client berstatus *linked* (nama file seperti foto kue cut-out, foto Bu Irul, dokumentasi galeri) dan file gambarnya tidak ikut di folder ini. Langkah pertama pengerjaan adalah menginventarisasi referensi gambar tiap SVG. Bila file gambarnya tidak ada, **laporkan daftarnya dan berhenti di placeholder berlabel** untuk gambar itu — dilarang mengganti dengan foto stok/hotlink lalu mengakuinya sebagai aset client. Bila client menyusul mengirim PDF design atau folder gambar, ekstrak foto cut-out dari sana.
- Semua aset lokal, path relatif, tanpa hotlink.

## 6. Kebutuhan non-fungsional

- HTML/CSS/JS statis tanpa build step wajib; boleh GSAP untuk gerak, tetapi konten tetap terlihat penuh bila CDN gagal.
- Responsif 390 / 768 / 1920–1980, tanpa overflow horizontal.
- Aksesibilitas: fokus keyboard terlihat, drawer/filter/tile bisa keyboard, Esc menutup drawer, kontras WCAG AA, `prefers-reduced-motion` dihormati.
- Performa: gambar terkompresi/WebP, lazy-load bawah lipatan, font `swap`.
- Satu pemilik animasi per elemen; tidak ada elemen tertinggal transparan setelah animasi/filter/zoom.

## 7. Kriteria penerimaan

1. Empat file HTML terpisah; nav berpindah halaman sungguhan dan menandai halaman aktif; footer sama di semua halaman.
2. Tiap halaman cocok dengan SVG acuannya (urutan section, warna, scallop, kubah, komponen) pada screenshot desktop 1920 dan HP 390.
3. Font yang tampil adalah Google Sans + Noto Serif Condensed lokal, bukan fallback generik.
4. Statistik terbaca 68 / Rp1.500 / 70+ / 11+; linimasa 2005/2009/2022; teks pendiri lengkap.
5. Katalog: 21 tile terlihat semua, drag licin, hint hilang setelah drag pertama, zoom hanya dua level, filter OR + Clear All berhitung benar, drawer terbuka dari klik tile, Back membuka lagi, tautan dingin membuka drawer, Esc/tombol tutup menutup.
6. Di HP katalog tidak menjebak scroll vertikal; drawer layar penuh; tidak ada overflow horizontal di halaman mana pun.
7. Checklist kunjungan mengubah hitungan; Salin Alamat benar-benar menyalin; tidak ada tombol yang pura-pura mengirim ke server.
8. Tidak ada statistik/jam/harga/nama kue karangan; placeholder (bila ada) berlabel jelas.
9. Checklist anti-slop `design.md` §8 lolos; tidak ada eyebrow ALL-CAPS, kartu SaaS identik, atau gradien tech.
10. Bila GSAP/CDN dimatikan, semua konten tetap terlihat dan katalog tetap bisa difilter/dibuka drawer-nya.

## 8. Pertanyaan terbuka untuk client

1. Jam buka final: 03.00–09.00 atau Senin–Minggu 03.30–09.30? Lingkaran busur tertulis 03:30.
2. Nama benar gambar lapis legit berlabel "Lumpia" dan Lumpia kedua di katalog.
3. Daftar lengkap 70+ kue + kategori + harga per kue (design baru 21 gambar/20 nama unik).
4. File gambar asli (cut-out kue, Bu Irul, berita, galeri, doodle) bila belum ikut terkirim.
5. Tujuan form kunjungan + nomor WhatsApp Ketua Paguyuban.
6. URL tujuan tombol "Selengkapnya" Kabar Warta.
7. Domain/hosting dan siapa yang memperbarui konten setelah rilis.

Selama belum terjawab, tampilkan versi design apa adanya dan catat pertanyaannya — jangan memilih sepihak.

## 9. Tahapan

1. Inventarisasi SVG + font + referensi gambar; laporkan yang hilang.
2. Fondasi bersama: token, font, nav, footer, komponen header.
3. `index.html`, lalu `jenis-kue.html`, `atur-kunjungan.html`, `galeri.html`.
4. Screenshot + kritik anti-slop + perbaikan.
5. Uji kriteria penerimaan §7, laporkan hasil dan sisa pertanyaan §8.
