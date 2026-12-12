<script>
  import PageHero from '$lib/components/PageHero.svelte';
  import DomeShoulder from '$lib/components/DomeShoulder.svelte';
  import KatalogKue from '$lib/components/KatalogKue.svelte';
</script>

<svelte:head>
  <title>Jenis Kue — Kampung Kue Rungkut, Surabaya</title>
  <meta
    name="description"
    content="Jelajahi 70+ varian kue basah, kue kering, camilan kekinian, dan jajanan gurih khas Kampung Kue Rungkut, Surabaya."
  />
</svelte:head>

<!-- Pengecualian halaman Jenis Kue: tanpa disc wipe, tanpa doodle melayang, tanpa animasi header -->
<PageHero title="Jenis Kue" discWipe={false} floatDoodles={false} animateTitle={false} />

<main id="konten-utama" class="dome-section">
  <DomeShoulder color="#DCE9FC" />
  <section class="katalog-intro" aria-labelledby="judul-katalog">
    <h2 class="katalog-intro__title" id="judul-katalog">Ada 70+ Varian Kue.</h2>
  </section>

  <KatalogKue />

  <section class="katalog-outro container" aria-label="Ajakan berkunjung">
    <h2 class="katalog-outro__title">Eksplor lebih banyak kue dengan mengunjungi kampung kue</h2>
    <a class="btn btn--kuning" href="/atur-kunjungan">Kunjungi Kampung Kue</a>
  </section>
</main>
