<script>
  import ScallopBar from './ScallopBar.svelte';
  import DiscWipe from './DiscWipe.svelte';

  let { title, discWipe = false, floatDoodles = false, animateTitle = true } = $props();
</script>

<header class="page-hero" class:page-hero--disc={discWipe}>
  <ScallopBar />

  <img
    class="page-hero__doodle page-hero__doodle--left"
    class:doodle-drift-slow={floatDoodles}
    src="/img/doodle-putih.webp"
    alt=""
    fetchpriority="low"
    decoding="async"
    aria-hidden="true"
  />
  <img
    class="page-hero__doodle page-hero__doodle--right"
    class:doodle-drift-slow-alt={floatDoodles}
    src="/img/doodle-putih.webp"
    alt=""
    fetchpriority="low"
    decoding="async"
    aria-hidden="true"
  />

  <div class="page-hero__content">
    <h1 class="page-hero__title" class:hero-enter={animateTitle}>{title}</h1>
  </div>

  {#if discWipe}
    <DiscWipe />
  {:else}
    <div class="page-hero__dome-wrap" aria-hidden="true">
      <svg
        class="page-hero__dome-svg"
        viewBox="0 0 1920 340"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          fill="#FFFFFF"
          d="M227.1,340 A960,960 0 0,1 1692.9,340 Z"
        />
      </svg>
    </div>
  {/if}
</header>
