# Design — Website Kampung Kue

Dokumen ini sumber kebenaran visual. Kalau ada konflik antara dokumen ini, `prd.md`, dan kebiasaan/default framework, dokumen ini menang untuk tampilan. Design asli client (12 SVG) menang atas semuanya.

## 1. Arah design

Kampung Kue adalah kampung tematik produksi dan grosir kue tradisional di satu gang di Rungkut, Surabaya, yang digerakkan ibu-ibu produsen. Design-nya harus terasa seperti pasar pagi yang hidup: warna berani, bentuk organik (scallop, kubah, daun pisang, busur matahari), doodle tangan, foto kue cut-out. Bukan landing page korporat, bukan template SaaS, bukan minimalis cream.

Satu elemen yang diingat orang: **katalog Jenis Kue berupa lapangan foto kue cut-out yang bisa di-drag** seperti meja jajanan yang dieksplor. Halaman lain tenang dan rapi supaya katalog itu yang jadi bintangnya. Keberanian dihabiskan di katalog dan header scallop/kubah; sisanya disiplin.

## 2. Token warna (dari SVG client)

| Token | Hex | Pakai untuk |
|---|---|---|
| `--ungu` | `#2E1A47` | footer, latar jam buka & kutipan, teks judul di atas putih |
| `--hijau` | `#389960` | scallop, strip daun, aksen utama, kartu Kabar Warta |
| `--hijau-gelap` | `#308052` | hover/aksen hijau sekunder |
| `--biru` | `#7CACF0` | gradien header section, kartu biru, lingkaran 03:30 |
| `--biru-muda` | `#7FAEF0` | variasi gradien/tombol selengkapnya |
| `--pink` | `#F0607F` | tombol Buka di maps, bingkai foto pendiri, kartu pink, logo nav |
| `--kuning` | `#F4B71C` | tombol utama, pill Linimasa, banner pengunjung umum |
| `--teks` | `#231F20` | teks badan |
| `--putih` | `#FFFFFF` | kubah, kartu, nav pill |
| `--abu-latar` | `#EFEFEF` | latar lembut bila perlu |

Gradien header: biru langit `#7CACF0` mengalir ke pink/kuning lembut di hero; header halaman dalam (Jenis Kue, Atur Kunjungan, Galeri) gradien biru dengan scallop hijau di tepi atas dan kubah putih besar di bawah judul. Gradien hanya dari palet ini — dilarang gradien ungu-biru khas template tech.

## 3. Tipografi

- **Noto Serif Condensed** — judul section dan hero, italic untuk judul besar ("Kampung Kue", "Jenis Kue", "Ada 70+ Varian Kue."). Ini suara design-nya; jangan diganti serif generik.
- **Google Sans** — UI, nav, tombol, teks badan.
- **Inter** — hanya bila muncul di SVG untuk teks kecil tertentu; bukan font utama.
- Font lokal dari `assets/fonts/Google_Sans.zip` dan `assets/fonts/Noto_Serif.zip`: ekstrak, pakai `@font-face` dengan file `.woff2`/`.ttf` hasil ekstrak, `font-display: swap`. Dilarang memuat Google Fonts dari CDN sebagai pengganti bila file lokal tersedia.
- Skala: hero ±96–120px di desktop 1920, judul section ±64–80px, judul kartu ±28–36px, badan 18–20px, teks kecil 14–16px. Line-height badan 1,6. Panjang baris teks < 80 karakter.
- Dilarang: label ALL-CAPS tracking lebar di atas setiap judul (eyebrow), satu kata di-italic/diwarna beda di tengah judul, label monospace untuk data kecil, tanda "→" ditempel di semua tombol. Label kecil yang memang ada di design client ("Berita", "Kegiatan") dipertahankan apa adanya, sentence case.

## 4. Bentuk dan komponen

- **Nav**: pill putih melayang, logo "Kampung Kue" pink italic serif di kiri, tautan Atur Kunjungan / Lihat Jenis Kue / Galeri, tombol pink "Buka di maps". Halaman aktif ditandai jelas (bukan sekadar beda opacity).
- **Scallop hijau**: tepi bergerigi setengah lingkaran di atas header — ciri khas design, wajib ada di hero dan header halaman dalam.
- **Kubah putih**: setengah lingkaran putih sangat besar di bawah judul header; konten mulai di dalam kubah.
- **Tombol utama**: pill kuning, teks gelap, label persis tindakan ("Lihat jenis kue", "Kunjungi Kampung Kue", "Isi Form Kunjungan"). Tombol sekunder pill putih/hijau. Satu radius pill untuk tombol; kartu radius besar ±24–32px. Jangan satu radius untuk semua elemen.
- **Kartu Kabar Kegiatan**: biru / pink / biru, tinggi dan posisi tidak sejajar persis (pink lebih rendah, biru kanan lebih tinggi) seperti design.
- **Kartu Kabar Warta**: hijau, foto di atas, headline serif putih, tombol biru muda "Selengkapnya".
- **Statistik**: 4 kolom dipisah garis hijau vertikal, angka serif besar, label di bawahnya. Bukan kartu-kartu terpisah.
- **Foto pendiri**: oval, bingkai pink tebal.
- **Strip daun pisang**: pita hijau horizontal dengan foto kue cut-out menembus keluar strip.
- **Doodle**: coretan hijau di latar putih, putih di latar ungu/biru. Ambil dari SVG client; jangan menggambar doodle generik baru.
- Bayangan: lembut dan berwarna (hijau/ungu transparan), bukan `rgba(0,0,0,.1)` yang sama di semua kartu.

## 5. Struktur halaman (terpisah, bukan satu halaman panjang)

```
index.html            Landing: Hero, Tentang, Statistik, Pendiri, Linimasa,
                      Jam Buka, Kutipan, Kabar Kegiatan, Kabar Warta, Footer
jenis-kue.html        Header Jenis Kue + katalog drag ala Chef Masa
atur-kunjungan.html   Header Atur Kunjungan + alur pagi, alamat, langkah 01–05, checklist, CTA
galeri.html           Header Galeri + 1 foto besar + 4 foto kecil
assets/css/style.css  Token, komponen bersama, per halaman
assets/js/main.js     Nav, animasi masuk, interaksi bersama
assets/js/katalog.js  Khusus katalog Jenis Kue
assets/js/data-kue.js Data kue satu sumber
assets/fonts/         Hasil ekstrak Google_Sans.zip + Noto_Serif.zip
assets/img/           Foto cut-out, foto pendiri, berita, galeri, doodle
```

Pemetaan SVG client ke halaman:

| SVG | Isi | Halaman |
|---|---|---|
| `fix design web-02.svg` | Hero | `index.html` |
| `fix design web-01.svg` | Tentang, statistik, pendiri, linimasa | `index.html` |
| `fix design web-03.svg` | Jam buka busur 03:30 | `index.html` |
| `fix design web-06.svg` | Kutipan ungu | `index.html` |
| `fix design web-05.svg` | Kabar Kegiatan | `index.html` |
| `fix design web-04.svg` | Kabar Warta | `index.html` |
| `fix design web-09.svg` + `08.svg` | Header + katalog Jenis Kue | `jenis-kue.html` |
| `fix design web-11.svg` + `10.svg` | Header + isi Atur Kunjungan | `atur-kunjungan.html` |
| `fix design web-12.svg` | Galeri | `galeri.html` |
| `fix design web-07.svg` | Footer | semua halaman |

SVG adalah referensi layout dan sumber bentuk (scallop, kubah, doodle, siluet rumah). Dilarang menempel satu SVG utuh sebagai halaman; bangun ulang dengan HTML/CSS semantik supaya teks bisa dipilih, responsif, dan aksesibel.

## 6. Katalog Jenis Kue (halaman sendiri)

Mengikuti tampilan yang sudah disetujui: lapangan tile foto kue cut-out transparan tersebar longgar dan diacak, bukan grid tabel, bukan kartu berbingkai.

- Judul "Ada 70+ Varian Kue."; penutup "Eksplor lebih banyak kue dengan mengunjungi kampung kue" + tombol kuning "Kunjungi Kampung Kue".
- Drag to explore dengan gerakan licin (lerp/inertia, `requestAnimationFrame`), hint pill "Drag to explore" hilang setelah drag pertama. Di HP drag horizontal tidak boleh menjebak scroll vertikal halaman (`touch-action: pan-y` atau setara).
- Zoom dua level saja: tombol lingkaran +/− di kiri bawah; level padat dan level dekat.
- Filter pill di tengah bawah: Kue Basah, Kue Kering, Camilan Kekinian, Gurih. Terapkan langsung, logika OR, pill aktif berubah + tanda ×, "Clear All" dengan hitungan aktif.
- Klik tile membuka drawer detail dari kiri ±35% lebar desktop (layar penuh di HP): foto besar, nama, kategori, deskripsi singkat, tombol salin/tautan, tombol tutup, katalog meredup di belakang. URL berubah (`#kue/<slug>` atau `/jenis-kue/<slug>`, pilih satu dan konsisten), tombol Back membuka lagi drawer, tautan dingin ke URL kue membuka drawer-nya.
- 21 tile dari design (20 nama unik, Lumpia muncul dua kali — pertahankan dan catat sebagai pertanyaan ke client, jangan diam-diam mengganti nama). Setiap tile yang bisa diklik adalah kue asli; dilarang menduplikasi tile demi terlihat penuh.
- Latar katalog putih lembut dengan aksen hijau/biru Kampung Kue, bukan cream/navy Chef Masa.

## 7. Gerak

- Satu momen terorkestrasi per halaman (mis. hero masuk), bukan fade-slide-up di setiap section dan hover di setiap kartu.
- Gerak yang menjawab tindakan user (drawer, filter, zoom, drag) boleh dan harus jelas.
- Satu pemilik animasi per elemen. Dilarang dua tween yang sama-sama mengatur opacity elemen yang sama — itu pernah membuat tile katalog tertinggal transparan.
- Bila library animasi gagal dimuat, semua konten tetap terlihat penuh. Tidak ada elemen yang nasibnya bergantung pada CDN.
- Hormati `prefers-reduced-motion`.

## 8. Anti-slop (wajib dicek sebelum selesai)

Tolak dan perbaiki bila muncul:

1. Latar cream hangat + serif kontras + aksen terracotta ala default AI.
2. Latar near-black + satu aksen acid-green/vermilion.
3. Layout broadsheet hairline, radius nol, kolom koran rapat.
4. Kit kartu SaaS: kartu identik, satu radius untuk semua, bayangan abu sama, gradien sebagai dekorasi.
5. Chrome template: eyebrow ALL-CAPS di semua judul, string meta dipisah "·", label "KATA — fragmen", monospace untuk label kecil, "→" di semua tombol.
6. Copy generik yang bisa menempel di produk apa pun. Semua teks memakai isi asli Kampung Kue dari `prd.md`.
7. Statistik, jam buka, harga, atau nama kue karangan di luar `prd.md`.

Proses kerja: buat rencana token singkat dulu, bandingkan dengan design client, baru tulis kode. Setelah jadi, screenshot tiap halaman desktop + HP, kritik sendiri, buang satu dekorasi yang tidak perlu, perbaiki yang meleset dari design client.

## 9. Responsif dan kualitas dasar

- Acuan desktop 1920px, fluid sampai 1980px dan di atasnya; katalog setinggi ±1080px di desktop.
- Tablet ±768px dan HP 390px: satu kolom, nav jadi menu drawer, katalog tile lebih kecil, drawer detail layar penuh, tidak ada overflow horizontal, judul tidak terpotong.
- Fokus keyboard terlihat, tile dan filter bisa dioperasikan keyboard, kontras teks memenuhi WCAG AA, alt text foto bermakna.
- Gambar WebP/terkompresi dengan ukuran tampil yang wajar, lazy-load di bawah lipatan pertama.
