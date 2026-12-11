<script>
  /**
   * Transisi khas referensi video client: DISC PUTIH NAIK-MENGEMBANG
   * (Comp 1.mp4 2:30 0:12-0:14 & Comp 1_2 / Comp 1 terbaru 0:48-0:50).
   * Saat awal di atas layar tampak lengkung disc putih yang tegas; saat di-scroll,
   * lingkaran putih naik dan mengembang melebar menyatu ke bidang putih di bawahnya.
   *
   * TIDAK digunakan di halaman /jenis-kue (sesuai pengecualian ketat).
   */
  import { onMount } from 'svelte';

  let wrapEl = $state(null);
  let progress = $state(0);

  onMount(() => {
    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (prefersReduced) {
      progress = 0.2;
      return;
    }

    let ticking = false;

    function update() {
      ticking = false;
      if (!wrapEl) return;
      const rect = wrapEl.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      /* Saat berada di posisi awal (dekat tengah/bawah viewport), progress ~0 -> kubah bulat tegas;
         saat di-scroll naik mendekati atas layar, progress -> 1 -> disc naik dan mengembang penuh */
      const raw = (vh * 0.62 - rect.top) / (vh * 0.68);
      progress = Math.max(0, Math.min(1, raw));
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  });

  let discScale = $derived((0.92 + progress * 0.52).toFixed(4));
  let discLift = $derived(`${((1 - progress) * 26).toFixed(2)}%`);
</script>

<div class="disc-wipe" bind:this={wrapEl} aria-hidden="true">
  <div
    class="disc-wipe__circle"
    style="transform: translate3d(-50%, {discLift}, 0) scale({discScale});"
  ></div>
  <div class="disc-wipe__seam"></div>
</div>
