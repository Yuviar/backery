# Kampung Kue — Rungkut, Surabaya

Website statis resmi profil, katalog jajanan, panduan kunjungan, dan galeri **Kampung Kue** (`Jl. Rungkut Lor Gg. II No. 1, Kali Rungkut, Kec. Rungkut, Surabaya 60293`).

- **Produksi Live**: https://kampung-kue-three.vercel.app
- **Repositori**: https://github.com/Yuviar/backery

## Teknologi

- **Framework**: [SvelteKit 2](https://svelte.dev/docs/kit) + **Svelte 5** (runes)
- **Output Statis**: `@sveltejs/adapter-static` (`export const prerender = true`) menghasilkan file statis penuh di folder `build/` tanpa server runtime
- **Tipografi Lokal**: `Noto Serif Condensed` (judul) dan `Google Sans` (UI & teks badan) dalam format `.woff2` subset Latin/Indonesia di `static/fonts/` (tanpa CDN)
- **Aset Gambar**: WebP teroptimasi di `static/img/` (termasuk 21 foto cut-out kue transparan, foto pendiri, dokumentasi berita, dan galeri)
- **Hosting**: Vercel (`cleanUrls: true` + header `Cache-Control` immutable di `vercel.json`)

## Halaman & Fitur Utama

| Route | Isi & Fitur |
|---|---|
| `/` | Layar pembuka kutipan 100vh sekali per sesi (`sessionStorage`, bisa dilewati lewat scroll, klik/tap, tombol **Masuk**, atau keyboard `Enter`/`Space`/`ArrowDown`), Hero, Tentang Kampung Kue, Statistik 4 kolom (`68` Produsen, `Rp1.500`, `70+` Varian, `11+` Lapak), strip daun pisang, profil pendiri Ibu Chairul Mahpuduah, Linimasa Perjalanan (`2005`, `2009`, `2022`), busur Jam Buka (`03:30` & `06:00`), Kabar Kegiatan, Kabar Warta, dan Footer. |
| `/jenis-kue` | Katalog interaktif 21 varian kue dalam lapangan bebas **Drag to explore** (lerp/inertia), zoom 2 level (`+`/`−`), filter kategori logika OR (`Kue Basah`, `Kue Kering`, `Camilan Kekinian`, `Gurih`) + `Clear All` dengan animasi `flip` + fade/slide-in lembut, serta drawer detail dari kiri dengan tautan langsung `/jenis-kue#kue/<slug>` (mendukung tombol Back & `Esc`). |
| `/atur-kunjungan` | Ringkasan aktivitas pagi (`03.30`, `06.00`, `09.00`), alamat & jam operasional (`Senin–Minggu, 03.30–09.30`) dengan tombol **Salin Alamat** dan **Buka Maps**, informasi pengunjung umum, alur 5 tahapan kunjungan terencana (`01–05`) dengan checklist persiapan interaktif (`0/5 selesai`), serta ringkasan persiapan yang bisa disalin. |
| `/galeri` | Dokumentasi suasana pasar dini hari dan lapak pedagang Kampung Kue (1 foto utama + 4 foto pendukung). |

## Struktur Proyek

```text
.
├── src/
│   ├── app.css                     # Token warna, @font-face WOFF2, layout responsif & aturan gerak
│   ├── app.html                    # Template HTML utama + preload font & guard sessionStorage intro
│   ├── lib/
│   │   ├── actions/reveal.js       # Aksi IntersectionObserver satu kali yang menghormati prefers-reduced-motion
│   │   ├── components/             # NavBar, Footer, ScallopBar, PageHero, DiscWipe, KatalogKue, KueDrawer
│   │   ├── data-kue.js             # Satu sumber data 21 kue katalog (termasuk slug unik lumpia-1 & lumpia-2)
│   │   ├── toast.svelte.js         # State notifikasi toast global
│   │   └── utils.js                # Konstanta alamat, URL Google Maps, helper salin papan klip
│   └── routes/
│       ├── +layout.js              # export const prerender = true
│       ├── +layout.svelte          # Navbar & Footer persisten + preload route
│       ├── +page.svelte            # Landing (/)
│       ├── jenis-kue/+page.svelte  # Katalog Jenis Kue (/jenis-kue)
│       ├── atur-kunjungan/+page.svelte
│       └── galeri/+page.svelte
├── static/
│   ├── fonts/                      # Font lokal .woff2 (Google Sans & Noto Serif Condensed)
│   └── img/                        # Aset gambar WebP & static/img/kue/
├── svelte.config.js                # Konfigurasi adapter-static & inlineStyleThreshold
├── vite.config.js                  # Konfigurasi Vite & manualChunks
└── vercel.json                     # Build command, output build/, cleanUrls, dan Cache-Control
```

## Menjalankan Secara Lokal

Pastikan **Node.js 20+** sudah terpasang.

```bash
# 1. Pasang dependensi
npm install

# 2. Jalankan server pengembangan
npm run dev

# 3. Build statis produksi ke folder build/
npm run build

# 4. Pratinjau hasil build statis
npm run preview
```

## Deploy ke Vercel

Proyek ini dikonfigurasi untuk deploy statis di Vercel melalui `vercel.json`:

- **Build Command**: `npm run build`
- **Output Directory**: `build`
- **Clean URLs**: aktif (`cleanUrls: true`) agar `/jenis-kue`, `/atur-kunjungan`, dan `/galeri` dapat diakses langsung tanpa ekstensi `.html`.

Untuk deploy produksi manual melalui Vercel CLI:

```bash
vercel deploy --prod --scope yuviar-nuzul-s-projects
```

## Catatan Konten Terbuka

Beberapa detail konten sengaja ditampilkan apa adanya sesuai materi desain asli sambil menunggu konfirmasi akhir dari pengelola Kampung Kue (rincian lengkap ada di `prd.md`):

- Perbedaan jam operasional antar bagian desain (`03.00–09.00` vs penanda `03:30` vs `Senin–Minggu, 03.30–09.30`).
- Label `Lumpia` ganda di katalog (menggunakan slug internal unik `lumpia-1` dan `lumpia-2`).
- Tautan eksternal formulir pendaftaran daring, nomor WhatsApp resmi Ketua Paguyuban, dan URL artikel lengkap untuk bagian Kabar Warta.
