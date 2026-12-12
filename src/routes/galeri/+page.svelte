<script>
  import { onMount } from 'svelte';
  import PageHero from '$lib/components/PageHero.svelte';
  import DomeShoulder from '$lib/components/DomeShoulder.svelte';

  let prefersReduced = $state(false);
  let revealed = $state({});

  function popOutOnScroll(node, key) {
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      revealed[key] = true;
      return {};
    }

    let observer = null;
    let raf1 = 0;
    let raf2 = 0;

    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                revealed[key] = true;
              } else if (entry.boundingClientRect.top > 0) {
                revealed[key] = false;
              }
            }
          },
          { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
        );
        observer.observe(node);
      });
    });

    return {
      destroy() {
        if (raf1) window.cancelAnimationFrame(raf1);
        if (raf2) window.cancelAnimationFrame(raf2);
        observer?.disconnect();
      }
    };
  }

  onMount(() => {
    prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });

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
    <DomeShoulder color="#DCE9FC" />
    <img class="side-doodle side-doodle--ml" src="/img/doodle-hijau.webp" alt="" loading="lazy" aria-hidden="true" />
    <img class="side-doodle side-doodle--mr" src="/img/doodle-hijau.webp" alt="" loading="lazy" aria-hidden="true" />

    <div class="container">
      <div class="gallery-top-cta">
        <a class="btn btn--kuning" href="/atur-kunjungan">Atur Kunjungan</a>
      </div>

      <!-- Foto masuk dari dalam menjorok keluar secara berurutan (sama dengan animasi Jenis Kue) -->
      <section class="gallery-section" aria-label="Dokumentasi suasana Kampung Kue">
        <figure
          class="gallery-hero-figure"
          class:is-revealed={Boolean(revealed['hero'])}
          style="--reveal-delay: 0ms;"
          use:popOutOnScroll={'hero'}
        >
          <img
            src="/img/galeri-1.webp"
            alt="Suasana transaksi pasar dini hari di lapak Kampung Kue Rungkut Lor Gg. II dengan keranjang penuh kue basah dan jajanan pasar"
          />
        </figure>

        <div class="gallery-grid">
          {#each galeriKecil as foto, idx (foto.src)}
            <figure
              class="gallery-figure"
              class:is-revealed={Boolean(revealed[foto.src])}
              style="--reveal-delay: {(idx % 2) * 180}ms;"
              use:popOutOnScroll={foto.src}
            >
              <img src={foto.src} alt={foto.alt} loading="lazy" />
            </figure>
          {/each}
        </div>
      </section>
    </div>
  </div>
</main>
