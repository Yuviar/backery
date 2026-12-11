/**
 * Data Katalog Jenis Kue — Kampung Kue Rungkut, Surabaya
 * Satu sumber data untuk 21 tile awal dari design asli client (fix design web-08.svg).
 *
 * CATATAN UNTUK CLIENT (lihat prd.md §4.2 & §8):
 * 1. Pemetaan kategori ("basah", "kering", "kekinian", "gurih") adalah penugasan sementara
 *    yang masuk akal dan menunggu daftar final 70+ kue dari client.
 * 2. Label "Lumpia" muncul dua kali pada design asli client:
 *    - slug "lumpia-1" menampilkan foto kue lapis legit yang berlabel "Lumpia" di design client.
 *    - slug "lumpia-2" menampilkan foto lumpia goreng.
 *    Nama tampil keduanya dipertahankan "Lumpia" sesuai design client sampai ada konfirmasi resmi.
 * 3. Harga per kue sengaja tidak ditampilkan; referensi resmi hanya "harga mulai Rp1.500".
 */

export const KAMPUNG_KUE_KATEGORI = [
  { id: 'basah', label: 'Kue Basah' },
  { id: 'kering', label: 'Kue Kering' },
  { id: 'kekinian', label: 'Camilan Kekinian' },
  { id: 'gurih', label: 'Gurih' }
];

export const KATEGORI_LABEL_MAP = Object.fromEntries(
  KAMPUNG_KUE_KATEGORI.map((item) => [item.id, item.label])
);

export const KAMPUNG_KUE_DATA = [
  {
    slug: 'onde-onde',
    nama: 'Onde-Onde',
    kategori: ['basah', 'kering'],
    foto: '/img/kue/onde-onde.webp',
    deskripsi:
      'Bola ketan berbalut biji wijen dengan isian kacang hijau manis, digoreng hingga bagian luarnya renyah dan bagian dalamnya kenyal.'
  },
  {
    slug: 'kue-apem',
    nama: 'Kue Apem',
    kategori: ['basah'],
    foto: '/img/kue/kue-apem.webp',
    deskripsi:
      'Kue tradisional berbahan tepung beras dan santan dengan tekstur empuk, rasa manis lembut, serta aroma daun pandan yang ringan.'
  },
  {
    slug: 'pastel',
    nama: 'Pastel',
    kategori: ['gurih'],
    foto: '/img/kue/pastel.webp',
    deskripsi:
      'Pastri goreng berkulit renyah berbentuk setengah lingkaran dengan isian tumisan sayuran dan bihun berbumbu gurih.'
  },
  {
    slug: 'kue-cung-cung',
    nama: 'Kue Cung-cung',
    kategori: ['kering', 'kekinian'],
    foto: '/img/kue/kue-cung-cung.webp',
    deskripsi:
      'Pastri berbentuk kerucut gulung yang renyah di luar, diisi krim vla manis yang lembut di bagian tengah.'
  },
  {
    slug: 'nagasari',
    nama: 'Nagasari',
    kategori: ['basah'],
    foto: '/img/kue/nagasari.webp',
    deskripsi:
      'Kue kukus dari adonan tepung beras dan santan berisi potongan pisang manis yang dibungkus rapi dalam daun pisang.'
  },
  {
    slug: 'kue-tok',
    nama: 'Kue Tok',
    kategori: ['basah'],
    foto: '/img/kue/kue-tok.webp',
    deskripsi:
      'Kue kukus berbahan tepung ketan berwarna merah mengilap dengan motif cetakan klasik dan isian kacang hijau halus.'
  },
  {
    slug: 'lumpia-1',
    nama: 'Lumpia',
    /* Catatan: gambar kue lapis legit ini berlabel "Lumpia" pada design client (fix design web-08.svg). */
    kategori: ['basah', 'kering'],
    foto: '/img/kue/lumpia-lapis.webp',
    deskripsi:
      'Jajanan tradisional berlapis yang dipanggang bertahap dengan cita rasa manis lembut dan aroma rempah hangat.'
  },
  {
    slug: 'klepon',
    nama: 'Klepon',
    kategori: ['basah'],
    foto: '/img/kue/klepon.webp',
    deskripsi:
      'Bola-bola tepung ketan beraroma pandan berisi gula merah yang lumer saat digigit, dibalut taburan kelapa parut.'
  },
  {
    slug: 'putu-ayu',
    nama: 'Putu Ayu',
    kategori: ['basah'],
    foto: '/img/kue/putu-ayu.webp',
    deskripsi:
      'Kue kukus lembut bernuansa pandan berbentuk bunga dengan lapisan kelapa parut gurih di bagian atasnya.'
  },
  {
    slug: 'dadar-gulung',
    nama: 'Dadar Gulung',
    kategori: ['basah'],
    foto: '/img/kue/dadar-gulung.webp',
    deskripsi:
      'Lembaran dadar tipis yang digulung bersama unti kelapa parut manis, menghadirkan perpaduan tekstur lembut dan legit.'
  },
  {
    slug: 'kue-lumpur',
    nama: 'Kue Lumpur',
    kategori: ['basah'],
    foto: '/img/kue/kue-lumpur.webp',
    deskripsi:
      'Kue panggang bertekstur sangat lembut dari santan dan kentang, bercita rasa manis gurih dengan hiasan kismis di tengah.'
  },
  {
    slug: 'lemper',
    nama: 'Lemper',
    kategori: ['basah', 'gurih'],
    foto: '/img/kue/lemper.webp',
    deskripsi:
      'Beras ketan kukus gurih berisi suwiran lauk berbumbu, digulung padat dan dibalut daun pisang yang harum.'
  },
  {
    slug: 'kue-wajik',
    nama: 'Kue Wajik',
    kategori: ['basah', 'kering'],
    foto: '/img/kue/kue-wajik.webp',
    deskripsi:
      'Olahan beras ketan yang dimasak bersama gula merah dan santan hingga legit, lalu dipotong berbentuk jajaran genjang.'
  },
  {
    slug: 'carabinang',
    nama: 'Carabinang',
    kategori: ['basah'],
    foto: '/img/kue/carabinang.webp',
    deskripsi:
      'Kue tradisional berserat lembut yang mekar menyerupai kelopak bunga warna-warni dengan rasa santan manis yang khas.'
  },
  {
    slug: 'risol',
    nama: 'Risol',
    kategori: ['gurih'],
    foto: '/img/kue/risol.webp',
    deskripsi:
      'Kulit dadar tipis berisi sayuran atau ragout berbumbu gurih, dilapisi tepung panir lalu digoreng hingga keemasan.'
  },
  {
    slug: 'tahu-isi',
    nama: 'Tahu Isi',
    kategori: ['gurih'],
    foto: '/img/kue/tahu-isi.webp',
    deskripsi:
      'Tahu goreng berbalut adonan renyah dengan isian tumisan sayuran segar berbumbu gurih yang pas disantap hangat.'
  },
  {
    slug: 'donat',
    nama: 'Donat',
    kategori: ['kekinian'],
    foto: '/img/kue/donat.webp',
    deskripsi:
      'Kue goreng empuk berbentuk cincin dengan taburan meses cokelat melimpah yang digemari anak-anak hingga orang dewasa.'
  },
  {
    slug: 'pie-susu',
    nama: 'Pie Susu',
    kategori: ['kering', 'kekinian'],
    foto: '/img/kue/pie-susu.webp',
    deskripsi:
      'Kulit pai tipis dan renyah dengan isian vla susu panggang yang manis, lembut, dan mudah dibawa sebagai buah tangan.'
  },
  {
    slug: 'lumpia-2',
    nama: 'Lumpia',
    kategori: ['gurih'],
    foto: '/img/kue/lumpia.webp',
    deskripsi:
      'Gulungan kulit tipis renyah berisi sayuran dan rebung berbumbu gurih, digoreng kering hingga berwarna keemasan.'
  },
  {
    slug: 'cucur',
    nama: 'Cucur',
    kategori: ['basah'],
    foto: '/img/kue/cucur.webp',
    deskripsi:
      'Kue goreng tradisional dari campuran tepung beras dan gula merah dengan pinggiran berserat renyah dan tengah empuk.'
  },
  {
    slug: 'bolu-kukus',
    nama: 'Bolu Kukus',
    kategori: ['basah', 'kekinian'],
    foto: '/img/kue/bolu-kukus.webp',
    deskripsi:
      'Kue kukus mekar dengan warna cerah dan tekstur ringan yang lembut, menjadi teman akrab kudapan pagi.'
  }
];

export function findKueBySlug(slug) {
  return KAMPUNG_KUE_DATA.find((item) => item.slug === slug) ?? null;
}
