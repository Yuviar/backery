<script>
  import PageHero from '$lib/components/PageHero.svelte';
  import { reveal } from '$lib/actions/reveal.js';

  const galeriKecil = [
    {
      src: '/img/galeri-2.webp',
      alt: 'Pengunjung dan pembeli memilih jajanan di lapak warga saat pagi gelap di gang Kampung Kue'
    },
    {
      src: '/img/galeri-3.webp',
      alt: 'Keramaian pembeli dan ibu-ibu penjual kue di salah satu sentra lapak Kampung Kue Rungkut'
    },
    {
      src: '/img/galeri-4.webp',
      alt: 'Interaksi hangat penjual dan pembeli yang memilih kue kemasan di lapak Kampung Kue'
    },
    {
      src: '/img/galeri-5.webp',
      alt: 'Deretan keranjang plastik berisi aneka kue tradisional dan gorengan siap dibeli pengulak maupun pengunjung'
    }
  ];
</script>

<svelte:head>
  <title>Galeri — Kampung Kue Rungkut, Surabaya</title>
  <meta
    name="description"
    content="Dokumentasi suasana pasar dini hari, lapak kue tradisional, dan interaksi pedagang dengan pembeli di Kampung Kue Rungkut, Surabaya."
  />
</svelte:head>

<PageHero title="Galeri" discWipe={false} floatDoodles={false} />

<main id="konten-utama" class="rounded-sheet-bottom">
  <div class="dome-section rounded-sheet-bottom__inner">
    <img class="side-doodle side-doodle--ml" src="/img/doodle-hijau.webp" alt="" loading="lazy" aria-hidden="true" />
    <img class="side-doodle side-doodle--mr" src="/img/doodle-hijau.webp" alt="" loading="lazy" aria-hidden="true" />

    <div class="container">
      <div class="gallery-top-cta">
        <a class="btn btn--kuning" href="/atur-kunjungan">Atur Kunjungan</a>
      </div>

      <!-- Foto masuk berurutan lembut: 1 besar dulu, lalu 4 kecil (tanpa animasi khusus lain) -->
      <section class="gallery-section" aria-label="Dokumentasi suasana Kampung Kue">
        <figure class="gallery-hero-figure" use:reveal={{ y: 22, delay: 0, duration: 780 }}>
          <img
            src="/img/galeri-1.webp"
            alt="Suasana transaksi pasar dini hari di lapak Kampung Kue Rungkut Lor Gg. II dengan keranjang penuh kue basah dan jajanan pasar"
          />
        </figure>

        <div class="gallery-grid">
          {#each galeriKecil as foto, idx (foto.src)}
            <figure class="gallery-figure" use:reveal={{ y: 22, delay: 130 + idx * 120, duration: 760 }}>
              <img src={foto.src} alt={foto.alt} loading="lazy" />
            </figure>
          {/each}
        </div>
      </section>
    </div>
  </div>
</main>
