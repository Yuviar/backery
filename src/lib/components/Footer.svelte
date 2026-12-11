<script>
  import { page } from '$app/stores';
  import { reveal } from '$lib/actions/reveal.js';

  /* Pada /jenis-kue, hanya animasi munculnya objek katalog yang aktif (bukan animasi footer) */
  let isJenisKue = $derived($page.url.pathname.replace(/\/+$/, '') === '/jenis-kue');
</script>

<footer class="site-footer" data-persistent-footer>
  <img
    class="site-footer__doodle"
    src="/img/doodle-putih.webp"
    alt=""
    loading="lazy"
    aria-hidden="true"
  />
  <div class="container site-footer__inner" use:reveal={{ enabled: !isJenisKue, y: 28, duration: 820 }}>
    <div class="site-footer__grid">
      <div>
        <p class="site-footer__brand">Kampung Kue</p>
        <p class="site-footer__desc">
          Kampung Kue merupakan kampung tematik berbasis produksi dan grosir kue tradisional. Namanya berasal dari keunikan satu gang yang dipenuhi warga dengan usaha produksi dan penjualan berbagai jajanan tradisional dan modern.
        </p>
      </div>

      <div>
        <h2 class="site-footer__heading">Jelajahi</h2>
        <ul class="site-footer__list">
          <li><a class="site-footer__link" href="/#tentang">Tentang Kampung Kue</a></li>
          <li><a class="site-footer__link" href="/#pendiri">Sejarah &amp; Pendiri</a></li>
          <li><a class="site-footer__link" href="/#kegiatan">Berita &amp; Kegiatan</a></li>
          <li><a class="site-footer__link" href="/jenis-kue">Jenis Kue</a></li>
          <li><a class="site-footer__link" href="/atur-kunjungan">Informasi Kunjungan</a></li>
        </ul>
      </div>

      <div>
        <h2 class="site-footer__heading">Informasi</h2>
        <ul class="site-footer__list">
          <li><a class="site-footer__link" href="/#jam-buka">Jam Operasional</a></li>
          <li><a class="site-footer__link" href="/atur-kunjungan#alamat-lokasi">Alamat &amp; Lokasi</a></li>
          <li><a class="site-footer__link" href="/atur-kunjungan#kontak-paguyuban">Kontak / Narahubung</a></li>
        </ul>
      </div>
    </div>

    <div class="site-footer__bottom">
      <span>Kampung Kue — Jl. Rungkut Lor Gg. II No. 1, Surabaya</span>
      <span>@kampung_kueku</span>
    </div>
  </div>
</footer>
