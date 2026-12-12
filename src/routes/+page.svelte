<script>
  import { onMount } from 'svelte';
  import ScallopBar from '$lib/components/ScallopBar.svelte';
  import { reveal } from '$lib/actions/reveal.js';
  import { MAPS_URL } from '$lib/utils.js';

  const wartaList = [
    {
      img: '/img/berita-1.webp',
      alt: 'Pembeli dan pelajar memilih aneka kue di lapak warga Kampung Kue Rungkut Lor',
      title: 'Kampung Kue Rungkut Lor: Dari PHK, Lahirlah Ribuan Kue yang Menghidupi Warga',
      url: 'https://kumparan.com/aulia-khairunnisa-1796291632106577205/kampung-kue-rungkut-lor-dari-phk-lahirlah-ribuan-kue-yang-menghidupi-warga-28h2DspHgmp'
    },
    {
      img: '/img/berita-2.webp',
      alt: 'Gapura masuk Kampung Kue di Jl. Rungkut Lor Gg. II Surabaya',
      title: 'Kampung Kue Rungkut jadi wadah pemberdayaan perempuan di Surabaya',
      url: 'https://jatim.antaranews.com/berita/1060387/kampung-kue-rungkut-jadi-wadah-pemberdayaan-perempuan-di-surabaya'
    },
    {
      img: '/img/berita-3.webp',
      alt: 'Suasana ramai Pasar Takjil di sepanjang jalan Kampung Kue saat Ramadan',
      title:
        'Semarak Pasar Takjil di Kampung Kue Surabaya, Gandeng Ratusan Pedagang dari 6 Kelurahan',
      url: 'https://surabaya.kompas.com/read/2026/02/19/225010278/semarak-pasar-takjil-di-kampung-kue-surabaya-gandeng-ratusan-pedagang-dari'
    }
  ];

  /* Evaluasi titik di sepanjang kurva cubic Bezier busur Jam Buka (Comp 1.mp4 2:30 0:38-0:43) */
  function cubicBezierPoint(t, p0, p1, p2, p3) {
    const u = 1 - t;
    const tt = t * t;
    const uu = u * u;
    const uuu = uu * u;
    const ttt = tt * t;
    return {
      x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
      y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y
    };
  }

  /* Kurva kanan: dari kanan bawah (u=1) ke puncak busur (u=0) */
  const ARC_RIGHT = [
    { x: 1930, y: 710 },
    { x: 1680, y: 295 },
    { x: 1340, y: 158 },
    { x: 960, y: 158 }
  ];

  /* Kurva kiri: dari puncak busur (u=0) ke lereng kiri (u=-1) */
  const ARC_LEFT = [
    { x: 960, y: 158 },
    { x: 580, y: 158 },
    { x: 240, y: 295 },
    { x: -10, y: 710 }
  ];

  function arcPointAt(u) {
    const clamped = Math.max(-1, Math.min(1, u));
    if (clamped <= 0) {
      return cubicBezierPoint(-clamped, ARC_LEFT[0], ARC_LEFT[1], ARC_LEFT[2], ARC_LEFT[3]);
    }
    return cubicBezierPoint(1 - clamped, ARC_RIGHT[0], ARC_RIGHT[1], ARC_RIGHT[2], ARC_RIGHT[3]);
  }

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp01((x - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
  }

  function lerpChannel(a, b, t) {
    return Math.round(a + (b - a) * t);
  }

  function lerpRgb(c1, c2, t) {
    return `rgb(${lerpChannel(c1[0], c2[0], t)}, ${lerpChannel(c1[1], c2[1], t)}, ${lerpChannel(c1[2], c2[2], t)})`;
  }

  /* Bintang matahari 12-sudut untuk ikon 09:30 */
  const SUN_POINTS = Array.from({ length: 24 }, (_, i) => {
    const angle = (i * Math.PI) / 12 - Math.PI / 2;
    const r = i % 2 === 0 ? 122 : 90;
    return `${(Math.cos(angle) * r).toFixed(1)},${(Math.sin(angle) * r).toFixed(1)}`;
  }).join(' ');

  const INTRO_SESSION_KEY = 'kampungkue_intro_seen';

  let showIntro = $state(true);
  let introPrefersReduced = $state(false);
  let introEl = $state(null);
  let heroEl = $state(null);

  let introScrollRaf = 0;

  function collapseIntroSeamlessly() {
    if (!showIntro || !introEl || typeof window === 'undefined') return;
    if (introScrollRaf) {
      window.cancelAnimationFrame(introScrollRaf);
      introScrollRaf = 0;
    }
    const introH = introEl.offsetHeight;
    const nextScrollY = Math.max(0, window.scrollY - introH);
    showIntro = false;
    document.documentElement.classList.add('intro-seen');
    window.scrollTo({ top: nextScrollY, behavior: 'instant' });
  }

  function enterLanding() {
    if (typeof window === 'undefined' || !showIntro) return;
    if (introPrefersReduced) {
      collapseIntroSeamlessly();
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    if (introScrollRaf) window.cancelAnimationFrame(introScrollRaf);
    const startY = window.scrollY;
    const targetY = introEl ? introEl.offsetHeight : heroEl?.offsetTop ?? window.innerHeight;
    const distance = targetY - startY;
    if (distance <= 2) {
      collapseIntroSeamlessly();
      return;
    }
    const duration = 680;
    const startTime = performance.now();

    function step(now) {
      const elapsed = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      window.scrollTo({ top: startY + distance * eased, behavior: 'instant' });
      if (elapsed < 1 && showIntro) {
        introScrollRaf = window.requestAnimationFrame(step);
      } else {
        introScrollRaf = 0;
        collapseIntroSeamlessly();
      }
    }

    introScrollRaf = window.requestAnimationFrame(step);
  }

  function handleIntroKeydown(e) {
    if (!showIntro || typeof window === 'undefined') return;
    if (window.scrollY >= window.innerHeight * 0.45) return;
    const active = document.activeElement;
    if (active && active !== document.body && !active.closest('.intro-curtain')) return;
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
      e.preventDefault();
      enterLanding();
    }
  }

  let jamBukaScrollEl = $state(null);
  let jamProgress = $state(0);

  let p1 = $derived(smoothstep(0.08, 0.44, jamProgress));
  let p2 = $derived(smoothstep(0.56, 0.92, jamProgress));

  let pos0330 = $derived(arcPointAt(-p1 * 0.92));
  let op0330 = $derived(1 - smoothstep(0.22, 0.86, p1));

  let pos0600 = $derived(arcPointAt((1 - p1) * 0.92 - p2 * 0.92));
  let op0600 = $derived(smoothstep(0.14, 0.68, p1) * (1 - smoothstep(0.22, 0.86, p2)));

  let pos0930 = $derived(arcPointAt((1 - p2) * 0.92));
  let op0930 = $derived(smoothstep(0.14, 0.68, p2));

  let skyBg = $derived.by(() => {
    const top = lerpRgb([46, 26, 71], [45, 110, 224], p1);
    const mid = lerpRgb([46, 26, 71], [69, 136, 240], p1);
    const bot = lerpRgb([46, 26, 71], [124, 172, 240], p1);
    return `linear-gradient(180deg, ${top} 0%, ${mid} 56%, ${bot} 100%)`;
  });

  let cloudFadeColor = $derived(lerpRgb([46, 26, 71], [106, 162, 240], p1));

  const JAM_STAGES = [
    {
      status: 'Mulai Buka',
      sub: 'Pembeli mulai datang terutama para pengulak'
    },
    {
      status: 'Waktu Ramai',
      sub: 'Pembeli pegawai, orang tua yang mengantar anak sekolah dan mahasiswa yang melakukan riset'
    },
    {
      status: 'Mulai Tutup',
      sub: 'kue sudah mulai habis pembeli mulai sepi pedagang mulai menutup kedainya'
    }
  ];

  let activeJamStage = $derived(jamProgress < 0.3 ? 0 : jamProgress < 0.72 ? 1 : 2);

  onMount(() => {
    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    introPrefersReduced = prefersReduced;

    /* Tampilkan layar pembuka hanya sekali per sesi browser (sessionStorage) */
    let removeIntroScrollListener = null;
    try {
      const alreadySeen = window.sessionStorage.getItem(INTRO_SESSION_KEY) === '1';
      const hasHash = Boolean(window.location.hash);
      if (alreadySeen || hasHash) {
        showIntro = false;
        document.documentElement.classList.add('intro-seen');
        if (!hasHash && window.scrollY > 0) {
          window.scrollTo({ top: 0, behavior: 'instant' });
        }
      } else {
        showIntro = true;
        window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');

        /* Begitu intro selesai terlewati ke atas, lepas dari alur agar y=0 berada tepat di Hero */
        function onIntroScroll() {
          if (!showIntro || !introEl) return;
          if (introEl.getBoundingClientRect().bottom <= 2) {
            collapseIntroSeamlessly();
            window.removeEventListener('scroll', onIntroScroll);
          }
        }
        window.addEventListener('scroll', onIntroScroll, { passive: true });
        removeIntroScrollListener = () => window.removeEventListener('scroll', onIntroScroll);
      }
    } catch {
      showIntro = true;
    }

    if (prefersReduced || !jamBukaScrollEl) {
      jamProgress = prefersReduced ? 0.5 : 0;
      return () => {
        removeIntroScrollListener?.();
      };
    }

    let jamRafId = 0;

    function updateJamProgress() {
      jamRafId = 0;
      if (!jamBukaScrollEl) return;
      const rect = jamBukaScrollEl.getBoundingClientRect();
      const scrollable = Math.max(1, jamBukaScrollEl.offsetHeight - window.innerHeight);
      jamProgress = clamp01(-rect.top / scrollable);
    }

    function onJamScroll() {
      if (!jamRafId) {
        jamRafId = window.requestAnimationFrame(updateJamProgress);
      }
    }

    updateJamProgress();
    window.addEventListener('scroll', onJamScroll, { passive: true });
    window.addEventListener('resize', onJamScroll, { passive: true });

    return () => {
      removeIntroScrollListener?.();
      if (introScrollRaf) window.cancelAnimationFrame(introScrollRaf);
      window.removeEventListener('scroll', onJamScroll);
      window.removeEventListener('resize', onJamScroll);
      if (jamRafId) window.cancelAnimationFrame(jamRafId);
    };
  });
</script>

<svelte:window onkeydown={handleIntroKeydown} />

<svelte:head>
  <title>Kampung Kue — Rungkut, Surabaya</title>
  <meta
    name="description"
    content="Kampung Kue Rungkut Lor, Surabaya: kampung tematik produksi dan grosir kue tradisional dengan 68 produsen UMKM dan 70+ varian jajanan mulai Rp1.500."
  />
</svelte:head>

<!-- LAYAR PEMBUKA KUTIPAN 100VH PER SESI (Comp 1.mp4 2:30 0:00–0:05) -->
{#if showIntro}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <section
    bind:this={introEl}
    class="intro-curtain on-dark"
    id="intro-pembuka"
    aria-label="Layar pembuka Kampung Kue"
    onclick={enterLanding}
  >
    <div class="intro-curtain__inner">
      <blockquote class="intro-curtain__text">
        <span class="intro-curtain__line intro-curtain__line--1">“Berawal dari Tangan Perempuan</span>
        <span class="intro-curtain__line intro-curtain__line--2">Kampung kue ini terbentuk.”</span>
      </blockquote>
    </div>

    <button
      type="button"
      class="intro-curtain__cta"
      id="btn-intro-masuk"
      aria-label="Masuk ke halaman utama Kampung Kue"
      onclick={(e) => {
        e.stopPropagation();
        enterLanding();
      }}
    >
      <span>Masuk</span>
      <svg
        class="intro-curtain__arrow"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M12 5v14" />
        <path d="m19 12-7 7-7-7" />
      </svg>
    </button>
  </section>
{/if}

<!-- HERO (Comp 1.mp4 2:30 0:06–0:14 & fix design web-02.svg) -->
<header class="hero" bind:this={heroEl} id="landing-hero">
  <ScallopBar />

  <img
    class="hero__doodle hero__doodle--left doodle-drift-slow"
    src="/img/doodle-putih.webp"
    alt=""
    fetchpriority="low"
    decoding="async"
    aria-hidden="true"
  />
  <img
    class="hero__doodle hero__doodle--right doodle-drift-slow-alt"
    src="/img/doodle-putih.webp"
    alt=""
    fetchpriority="low"
    decoding="async"
    aria-hidden="true"
  />

  <!-- Ornamen titik melati putih dari fix design web-02.svg -->
  <svg class="hero__melati hero__melati--left" viewBox="0 0 170 190" aria-hidden="true">
    <g fill="#FFFFFF">
      <circle cx="48" cy="36" r="8" /><circle cx="67" cy="54" r="8" /><circle cx="86" cy="73" r="8" />
      <circle cx="48" cy="73" r="8" /><circle cx="29" cy="54" r="8" /><circle cx="48" cy="110" r="8" />
      <circle cx="67" cy="91" r="8" /><circle cx="29" cy="91" r="8" /><circle cx="10" cy="73" r="8" />
      <circle cx="136" cy="76" r="7" /><circle cx="136" cy="56" r="7" /><circle cx="154" cy="66" r="7" />
      <circle cx="118" cy="66" r="7" /><circle cx="136" cy="96" r="7" /><circle cx="154" cy="86" r="7" /><circle cx="118" cy="86" r="7" />
      <circle cx="88" cy="154" r="7" /><circle cx="88" cy="134" r="7" /><circle cx="106" cy="144" r="7" />
      <circle cx="70" cy="144" r="7" /><circle cx="88" cy="174" r="7" /><circle cx="106" cy="164" r="7" /><circle cx="70" cy="164" r="7" />
    </g>
  </svg>
  <svg class="hero__melati hero__melati--right" viewBox="0 0 140 160" aria-hidden="true">
    <g fill="#FFFFFF">
      <circle cx="68" cy="48" r="7.5" /><circle cx="68" cy="28" r="7.5" /><circle cx="50" cy="38" r="7.5" />
      <circle cx="86" cy="38" r="7.5" /><circle cx="68" cy="68" r="7.5" /><circle cx="50" cy="58" r="7.5" /><circle cx="86" cy="58" r="7.5" />
      <circle cx="116" cy="128" r="7.5" /><circle cx="116" cy="108" r="7.5" /><circle cx="98" cy="118" r="7.5" />
      <circle cx="116" cy="148" r="7.5" /><circle cx="98" cy="138" r="7.5" />
    </g>
  </svg>

  <div class="hero__content">
    <h1 class="hero__title">Kampung Kue</h1>
    <p class="hero__subtitle">Rungkut, Surabaya</p>
  </div>

  <!-- Sinar Fajar + 5 Siluet Rumah + Kubah Putih dari fix design web-02.svg -->
  <div class="hero__scene" aria-hidden="true">
    <svg class="hero__scene-svg" viewBox="0 0 1920 620" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sunRay" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#7CACF0" stop-opacity="0" />
          <stop offset="92%" stop-color="#F4B71C" stop-opacity="0.95" />
        </linearGradient>
      </defs>
      <g opacity="0.88">
        <polygon fill="url(#sunRay)" points="897,0 1074,6 992,460 928,460" />
        <polygon fill="url(#sunRay)" points="1249,0 1421,36 1214,442 1152,428" />
        <polygon fill="url(#sunRay)" points="1672,40 1810,152 1400,486 1349,446" />
        <polygon fill="url(#sunRay)" points="1939,220 2035,368 1520,560 1485,512" />
        <polygon fill="url(#sunRay)" points="668,0 496,40 704,444 766,430" />
        <polygon fill="url(#sunRay)" points="281,45 144,158 554,500 605,460" />
        <polygon fill="url(#sunRay)" points="14,240 -82,388 433,580 468,530" />
      </g>
      <g fill="#FFFFFF" transform="translate(0, -455)">
        <path
          d="M1051.5,631.2l-20.7-20.6v-35c0-0.8-0.7-1.5-1.5-1.5h-20.1c-0.8,0-1.5,0.7-1.5,1.5v12l-44.6-44.3c-1.3-1.3-3.3-1.3-4.6,0l-89.9,87.8c-2.1,2.1-0.7,5.6,2.3,5.6h19.6v61.9c0,2.3,1.8,4.1,4.1,4.1h78.7v-50.2h34.3v50.2h19c2.3,0,4.1-1.8,4.1-4.1v-61.9h18.4C1052.1,636.8,1053.6,633.3,1051.5,631.2z"
        />
        <path
          d="M1305.6,666.9l-34.9-70.1c-1.8-3.5-5.7-5.5-9.6-4.8l-147.2,26.8c-3.4,0.6-6.2,3.2-7,6.6l-17.1,68.1c-1.2,4.8,1.7,9.6,6.5,10.8l123.9,31.2l14-55.8l42.1,10.6l-14,55.8l15.5,3.9c4.8,1.2,9.6-1.7,10.8-6.5l17.7-70.5C1306.8,671,1306.5,668.8,1305.6,666.9z M1182,695.7l-56.4-14.2l11.1-44.3l56.4,14.2L1182,695.7z"
        />
        <path
          d="M790.2,608.5l-76.8-28.4c-2.7-1-5.8-0.5-8,1.5l-62.2,53.8c-2.2,1.8-3.1,4.7-2.6,7.5l15.2,83.5c0.8,4.3,5,7.2,9.3,6.4l139-25.3c4.4-0.8,7.2-5,6.5-9.3l-15.2-83.5C794.8,611.8,792.8,609.5,790.2,608.5z M719.6,634.5c-7.2,1.3-14.2-3.5-15.5-10.7c-1.3-7.2,3.5-14.2,10.7-15.5c7.2-1.3,14.2,3.5,15.5,10.7C731.6,626.2,726.8,633.1,719.6,634.5z"
        />
        <path
          d="M1480.2,748.9l-0.1-56.5c0-4.6-2.7-8.8-6.9-10.6l-63.8-28.7c-4-1.8-8.7-1.2-12.1,1.5l-41,32.9c-1.4,1.2-2.6,2.6-3.3,4.3l-34.4,76.3l128.2,57.7l32.5-72.1C1479.8,752.2,1480.2,750.6,1480.2,748.9z M1402.9,714.5l-18-8.1l10.1-22.5l13.7-6.3l4.7,13.8L1402.9,714.5z M1446.9,734.3l-18.1-8.1l10.1-22.5l13.7-6.2l4.7,13.8L1446.9,734.3z"
        />
        <polygon
          points="593.8,691.6 546.3,648.7 484.7,676.2 482.9,741 488.8,738.4 514.6,796.2 557.1,777.3 545,750.1 557.2,744.6 569.3,771.8 615.2,751.4 589.5,693.5"
        />
      </g>
      <path
        fill="#FFFFFF"
        d="M180.3,620 A960,960 0 0,1 1739.7,620 Z"
      />
    </svg>
  </div>
</header>

<main id="konten-utama">
  <!-- KUBAH PUTIH: Tentang, Statistik, Strip Daun Pisang, Pendiri, Linimasa (beranda-01.svg) -->
  <div class="dome-section">
    <svg
      class="dome-top-shoulder"
      viewBox="0 0 1920 560"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path fill="#F0607F" d="M0,0 L180.3,0 A960,960 0 0,0 0,560 Z" />
      <path fill="#F0607F" d="M1920,0 L1739.7,0 A960,960 0 0,1 1920,560 Z" />
    </svg>
    <img class="side-doodle side-doodle--tl doodle-drift-slow" src="/img/doodle-hijau.webp" alt="" loading="lazy" aria-hidden="true" />
    <img class="side-doodle side-doodle--tr doodle-drift-slow-alt" src="/img/doodle-hijau.webp" alt="" loading="lazy" aria-hidden="true" />
    <img class="side-doodle side-doodle--ml doodle-drift-slow" src="/img/doodle-hijau.webp" alt="" loading="lazy" aria-hidden="true" />
    <img class="side-doodle side-doodle--mr doodle-drift-slow-alt" src="/img/doodle-hijau.webp" alt="" loading="lazy" aria-hidden="true" />
    <img class="side-doodle side-doodle--bl doodle-drift-slow" src="/img/doodle-hijau.webp" alt="" loading="lazy" aria-hidden="true" />
    <img class="side-doodle side-doodle--br doodle-drift-slow-alt" src="/img/doodle-hijau.webp" alt="" loading="lazy" aria-hidden="true" />

    <!-- Tentang Kampung Kue -->
    <section class="about container" id="tentang" aria-labelledby="judul-tentang">
      <div class="about__grid">
        <div class="about__heading-col">
          <h2 class="about__title" id="judul-tentang">Tentang Kampung Kue</h2>
          <a
            class="btn btn--kuning"
            href={MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            Buka di maps
          </a>
        </div>
        <p class="about__text">
          Terletak di Jl. Rungkut Lor Gg. II No. 1, Surabaya, Kampung Kue merupakan kampung tematik berbasis produksi dan grosir kue tradisional. Namanya berasal dari keunikan satu gang yang dipenuhi warga dengan usaha produksi dan penjualan berbagai jajanan tradisional dan modern.
        </p>
      </div>
    </section>

    <!-- Statistik 4 Kolom Bergaris Hijau (masuk berurutan tenang) -->
    <section class="stats container" aria-label="Angka Kampung Kue">
      <div class="stats__grid">
        <div class="stats__item" use:reveal={{ y: 22, delay: 0, duration: 760 }}>
          <p class="stats__number">68</p>
          <p class="stats__label">Produsen</p>
          <p class="stats__desc">Pelaku UMKM aktif</p>
        </div>
        <div class="stats__item" use:reveal={{ y: 22, delay: 110, duration: 760 }}>
          <p class="stats__number">Rp1.500</p>
          <p class="stats__label">Harga Mulai Dari</p>
          <p class="stats__desc">ramah di kantong</p>
        </div>
        <div class="stats__item" use:reveal={{ y: 22, delay: 220, duration: 760 }}>
          <p class="stats__number">70+</p>
          <p class="stats__label">Varian</p>
          <p class="stats__desc">Pilihan kue basah, kering, hingga camilan kekinian</p>
        </div>
        <div class="stats__item" use:reveal={{ y: 22, delay: 330, duration: 760 }}>
          <p class="stats__number">11+</p>
          <p class="stats__label">Lapak Pedagang</p>
          <p class="stats__desc">Tersedia di sentra penjualan tiap hari</p>
          <div class="stats__cta-wrap">
            <a class="btn btn--kuning" href="/jenis-kue">Lihat jenis kue</a>
          </div>
        </div>
      </div>
    </section>

    <!-- Strip Daun Pisang dengan 5 Foto Kue Cut-out Menembus Strip -->
    <div class="banana-strip" aria-label="Ragam jajanan tradisional Kampung Kue di atas daun pisang">
      <div class="banana-strip__band">
        <div class="banana-strip__kue-row">
          <img class="banana-strip__kue banana-strip__kue--top" src="/img/kue/kue-apem.webp" alt="Kue Apem tradisional" loading="lazy" />
          <img class="banana-strip__kue banana-strip__kue--bottom" src="/img/kue/onde-onde.webp" alt="Onde-Onde wijen" loading="lazy" />
          <img class="banana-strip__kue banana-strip__kue--top-wide" src="/img/kue/nagasari.webp" alt="Nagasari bungkus daun pisang" loading="lazy" />
          <img class="banana-strip__kue banana-strip__kue--bottom" src="/img/kue/kue-tok.webp" alt="Kue Tok merah" loading="lazy" />
          <img class="banana-strip__kue banana-strip__kue--top-wide" src="/img/kue/pastel.webp" alt="Pastel goreng isi sayur" loading="lazy" />
        </div>
      </div>
    </div>

    <!-- Pendiri: Ibu Chairul Mahpuduah (Comp 1.mp4 2:30 0:22–0:26) -->
    <section class="founder container" id="pendiri" aria-labelledby="judul-pendiri">
      <div class="founder__grid">
        <div class="founder__frame" use:reveal={{ y: 26, delay: 0, duration: 840 }}>
          <img
            class="founder__photo"
            src="/img/bu-irul.webp"
            alt="Ibu Chairul Mahpuduah (Bu Irul), pendiri Kampung Kue Rungkut Surabaya, memegang kotak kue produksi UMKM"
            loading="lazy"
          />
        </div>
        <div use:reveal={{ y: 26, delay: 160, duration: 840 }}>
          <h2 class="founder__title" id="judul-pendiri">Ibu Chairul Mahpuduah</h2>
          <p class="founder__role">( pendiri Kampung Kue )</p>
          <p class="founder__bio">
            Berangkat dari keprihatinan melihat banyak ibu rumah tangga kesulitan ekonomi dan terjerat utang rentenir. Bu Irul mengajak warga memproduksi kue bersama. Berawal dari dua orang, inisiatif ini berkembang hingga melibatkan puluhan warga.
          </p>
          <p class="founder__bio">
            Bu Irul juga sosok pengusaha UMKM sekaligus aktivis pemberdayaan perempuan yang merupakan perantau dari Kediri, Jawa Timur.
          </p>
        </div>
      </div>
    </section>

    <!-- Linimasa Perjalanan: masuk satu-satu saat di-scroll (Comp 1.mp4 2:30 0:26–0:32) -->
    <section class="timeline container" id="linimasa" aria-labelledby="judul-linimasa">
      <h2 class="timeline__pill" id="judul-linimasa" use:reveal={{ y: 20, duration: 760 }}>
        Linimasa Perjalanan
      </h2>

      <div class="timeline__track">
        <ol class="timeline__list">
          <li class="timeline__item timeline__item--right" use:reveal={{ y: 28, duration: 800 }}>
            <span class="timeline__dot" aria-hidden="true"></span>
            <div class="timeline__card">
              <p class="timeline__year">2005</p>
              <p class="timeline__text">
                Bu Irul menginisiasi pemberdayaan warga melalui produksi kue setelah upaya kerajinan jahit tidak berhasil.
              </p>
            </div>
          </li>
          <li class="timeline__item timeline__item--left" use:reveal={{ y: 28, duration: 800 }}>
            <span class="timeline__dot" aria-hidden="true"></span>
            <div class="timeline__card">
              <p class="timeline__year">2009</p>
              <p class="timeline__text">Peresmian nama “Kampung Kue”</p>
            </div>
          </li>
          <li class="timeline__item timeline__item--right" use:reveal={{ y: 28, duration: 800 }}>
            <span class="timeline__dot" aria-hidden="true"></span>
            <div class="timeline__card">
              <p class="timeline__year">2022</p>
              <p class="timeline__text">
                Peresmian menjadi “Kampung Wisata Kue” oleh Wali Kota Surabaya Eri Cahyadi
              </p>
            </div>
          </li>
        </ol>
      </div>
    </section>
  </div>

  <!-- Transisi Kubah Putih Bawah ke Langit Jam Buka -->
  <div class="dome-bottom-cap dome-bottom-cap--sky" aria-hidden="true">
    <svg viewBox="0 0 1920 260" xmlns="http://www.w3.org/2000/svg">
      <path fill="#FFFFFF" d="M0,0 H1920 V20 C1720,185 1380,255 960,255 C540,255 200,185 0,20 Z" />
    </svg>
  </div>

  <!-- JAM BUKA STICKY SCROLL-LOCKED 03:30 -> 06:00 -> 09:30 (beranda-03.svg) -->
  <div class="jam-buka-scroll" bind:this={jamBukaScrollEl} id="jam-buka">
    <section
      class="jam-buka jam-buka--sky on-dark"
      style="background: {skyBg};"
      aria-labelledby="judul-jam-buka"
    >
      <h2 class="sr-only" id="judul-jam-buka">Jam Buka Kampung Kue</h2>
      <p class="jam-buka__lead">
        Jam buka kampung kue<br />mulai dari jam 03.00 dini hari hingga 09.00 pagi
      </p>

      <div class="jam-buka__arc-stage">
        <svg
          class="jam-buka__arc-svg"
          viewBox="0 0 1920 760"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="skyCloud" x1="0" y1="0" x2="0" y2="0.85">
              <stop offset="18%" stop-color="#FFFFFF" stop-opacity="0.96" />
              <stop offset="88%" stop-color="#FFFFFF" stop-opacity="0" />
            </linearGradient>
          </defs>
          <!-- Awan beranda-03.svg -->
          <g fill="url(#skyCloud)">
            <!-- Kanan atas -->
            <path
              transform="translate(0, -240)"
              d="M1984.4,419.4c-12.9,0-25,3.7-35.2,10c-0.2-47.9-37.7-86.9-84.9-89.7c-16.2-36.8-52.9-62.5-95.7-62.5c-57.7,0-104.5,46.8-104.5,104.5c0,2.4,0.1,4.8,0.3,7.2c-3-0.4-6-0.6-9.1-0.6c-25.7,0-47.9,14.7-58.8,36.1c-7.8-3.2-16.4-5-25.4-5c-36.9,0-66.8,29.9-66.8,66.8s29.9,66.8,66.8,66.8c26.3,0,49.1-15.2,60-37.4c7.5,3,15.7,4.6,24.2,4.6c19,0,36.2-8.1,48.2-21c12,12.9,29.2,21,48.2,21c19.3,0,36.7-8.3,48.7-21.5c15.8,13.4,36.2,21.5,58.5,21.5c22.9,0,43.8-8.5,59.7-22.6c5.4,31.4,32.8,55.4,65.8,55.4c36.9,0,66.8-29.9,66.8-66.8S2021.2,419.4,1984.4,419.4z"
            />
            <!-- Kiri atas -->
            <path
              transform="translate(0, -245)"
              d="M-14.1,542.5c12.9,0,25,3.7,35.2,10c0.2-47.9,37.7-86.9,84.9-89.7c16.2-36.8,52.9-62.5,95.7-62.5c57.7,0,104.5,46.8,104.5,104.5c0,2.4-0.1,4.8-0.3,7.2c3-0.4,6-0.6,9.1-0.6c25.7,0,47.9,14.7,58.8,36.1c7.8-3.2,16.4-5,25.4-5c36.9,0,66.8,29.9,66.8,66.8S436.2,676,399.3,676c-26.3,0-49.1-15.2-60-37.4c-7.5,3-15.7,4.6-24.2,4.6c-19,0-36.2-8.1-48.2-21c-12,12.9-29.2,21-48.2,21c-19.3,0-36.7-8.3-48.7-21.5c-15.8,13.4-36.2,21.5-58.5,21.5c-22.9,0-43.8-8.5-59.7-22.6C46.3,652.1,18.9,676-14.1,676c-36.9,0-66.8-29.9-66.8-66.8S-51,542.5-14.1,542.5z"
            />
            <!-- Kanan bawah -->
            <path
              transform="translate(0, -455)"
              d="M1696.4,1089.8c-12.9,0-25,3.7-35.2,10c-0.2-47.9-37.7-86.9-84.9-89.7c-16.2-36.8-52.9-62.5-95.7-62.5c-57.7,0-104.5,46.8-104.5,104.5c0,2.4,0.1,4.8,0.3,7.2c-3-0.4-6-0.6-9.1-0.6c-25.7,0-47.9,14.7-58.8,36.1c-7.8-3.2-16.4-5-25.4-5c-36.9,0-66.8,29.9-66.8,66.8s29.9,66.8,66.8,66.8c26.3,0,49.1-15.2,60-37.4c7.5,3,15.7,4.6,24.2,4.6c19,0,36.2-8.1,48.2-21c12,12.9,29.2,21,48.2,21c19.3,0,36.7-8.3,48.7-21.5c15.8,13.4,36.2,21.5,58.5,21.5c22.9,0,43.8-8.5,59.7-22.6c5.4,31.4,32.8,55.4,65.8,55.4c36.9,0,66.8-29.9,66.8-66.8S1733.3,1089.8,1696.4,1089.8z"
            />
            <!-- Kiri bawah -->
            <path
              transform="translate(0, -560)"
              d="M303,1127.1c12.9,0,25,3.7,35.2,10c0.2-47.9,37.7-86.9,84.9-89.7c16.2-36.8,52.9-62.5,95.7-62.5c57.7,0,104.5,46.8,104.5,104.5c0,2.4-0.1,4.8-0.3,7.2c3-0.4,6-0.6,9.1-0.6c25.7,0,47.9,14.7,58.8,36.1c7.8-3.2,16.4-5,25.4-5c36.9,0,66.8,29.9,66.8,66.8s-29.9,66.8-66.8,66.8c-26.3,0-49.1-15.2-60-37.4c-7.5,3-15.7,4.6-24.2,4.6c-19,0-36.2-8.1-48.2-21c-12,12.9-29.2,21-48.2,21c-19.3,0-36.7-8.3-48.7-21.5c-15.8,13.4-36.2,21.5-58.5,21.5c-22.9,0-43.8-8.5-59.7-22.6c-5.4,31.4-32.8,55.4-65.8,55.4c-36.9,0-66.8-29.9-66.8-66.8S266.1,1127.1,303,1127.1z"
            />
          </g>

          <!-- Lintasan busur putih -->
          <path
            fill="none"
            stroke="#FFFFFF"
            stroke-width="10"
            d="M-10,710 C240,295 580,158 960,158 C1340,158 1680,295 1930,710"
          />

          <!-- Tahap 1: 03:30 Bulan Purnama Putih (Mulai Buka) -->
          <g
            transform="translate({pos0330.x.toFixed(1)}, {pos0330.y.toFixed(1)})"
            opacity={op0330.toFixed(3)}
          >
            <circle cx="0" cy="0" r="100" fill="#FFFFFF" />
            <text
              x="0"
              y="16"
              text-anchor="middle"
              fill="#7CACF0"
              font-family="'Noto Serif Condensed', Georgia, serif"
              font-style="italic"
              font-weight="700"
              font-size="48"
            >
              03:30
            </text>
          </g>

          <!-- Tahap 2: 06:00 Bulan Sabit Biru (Waktu Ramai, persis beranda-03.svg) -->
          <g
            transform="translate({pos0600.x.toFixed(1)}, {pos0600.y.toFixed(1)})"
            opacity={op0600.toFixed(3)}
          >
            <path
              fill="#7CACF0"
              d="M-84.3,-64.2 A106,106 0 1,0 84.3,-64.2 A106,106 0 0,1 -84.3,-64.2 Z"
            />
            <text
              x="0"
              y="22"
              text-anchor="middle"
              fill="#FFFFFF"
              font-family="'Noto Serif Condensed', Georgia, serif"
              font-style="italic"
              font-weight="700"
              font-size="48"
            >
              06:00
            </text>
          </g>

          <!-- Tahap 3: 09:30 Matahari Kuning (Mulai Tutup) -->
          <g
            transform="translate({pos0930.x.toFixed(1)}, {pos0930.y.toFixed(1)})"
            opacity={op0930.toFixed(3)}
          >
            <polygon points={SUN_POINTS} fill="#F4B71C" />
            <text
              x="0"
              y="16"
              text-anchor="middle"
              fill="#FFFFFF"
              font-family="'Noto Serif Condensed', Georgia, serif"
              font-style="italic"
              font-weight="700"
              font-size="46"
            >
              09:30
            </text>
          </g>
        </svg>

        <!-- Konten teks di bawah busur mengikuti tahap scroll aktif -->
        <div class="jam-buka__caption">
          {#key activeJamStage}
            <div class="jam-buka__caption-inner">
              <p class="jam-buka__status">{JAM_STAGES[activeJamStage].status}</p>
              <p class="jam-buka__sub">{JAM_STAGES[activeJamStage].sub}</p>
            </div>
          {/key}
        </div>
      </div>
    </section>
  </div>

  <!-- KABAR KEGIATAN & KABAR WARTA (Comp 1.mp4 2:30 0:46–0:52 & fix design web-05.svg + 04.svg) -->
  <div class="rounded-sheet-top rounded-sheet-top--sky">
    <div class="rounded-sheet-bottom">
      <div class="rounded-sheet-top__inner rounded-sheet-bottom__inner">
        <img class="side-doodle side-doodle--tl doodle-drift-slow" src="/img/doodle-hijau.webp" alt="" loading="lazy" aria-hidden="true" />
        <img class="side-doodle side-doodle--tr doodle-drift-slow-alt" src="/img/doodle-hijau.webp" alt="" loading="lazy" aria-hidden="true" />
        <img class="side-doodle side-doodle--bl doodle-drift-slow" src="/img/doodle-hijau.webp" alt="" loading="lazy" aria-hidden="true" />
        <img class="side-doodle side-doodle--br doodle-drift-slow-alt" src="/img/doodle-hijau.webp" alt="" loading="lazy" aria-hidden="true" />

        <!-- Kabar Kegiatan: 3 kartu masuk berurutan dengan tinggi selang-seling -->
        <section class="kegiatan container" id="kegiatan" aria-labelledby="judul-kegiatan">
          <header class="section-head" use:reveal={{ y: 20, duration: 760 }}>
            <p class="section-head__kicker">Kegiatan</p>
            <h2 class="section-head__title" id="judul-kegiatan">Kabar Kegiatan</h2>
            <p class="section-head__sub">Informasi terbaru kampung kue</p>
          </header>

          <div class="kegiatan__grid">
            <article class="kegiatan-card kegiatan-card--biru-kiri" use:reveal={{ y: 28, delay: 0, duration: 780 }}>
              <h3 class="kegiatan-card__title">Cooking Class</h3>
              <p class="kegiatan-card__desc">Ikut mengaduk adonan bersama ibu ibu disana.</p>
            </article>

            <article class="kegiatan-card kegiatan-card--pink" use:reveal={{ y: 28, delay: 170, duration: 780 }}>
              <h3 class="kegiatan-card__title">Wisata Edukasi</h3>
              <p class="kegiatan-card__desc">Kenali cerita di balik kue, dari dapur sampai lapak</p>
            </article>

            <article class="kegiatan-card kegiatan-card--biru-kanan" use:reveal={{ y: 28, delay: 340, duration: 780 }}>
              <h3 class="kegiatan-card__title">Bazaar Takjil</h3>
              <p class="kegiatan-card__desc">Saat Ramadan, lapak kue dan takjil memenuhi jalan kami.</p>
            </article>
          </div>

          <div class="kegiatan__cta" use:reveal={{ y: 18, delay: 140, duration: 720 }}>
            <a class="btn btn--kuning" href="/atur-kunjungan">Atur Kunjungan</a>
          </div>
        </section>

        <!-- Kabar Warta: 3 kartu hijau sama tinggi masuk berurutan -->
        <section class="warta container" id="warta" aria-labelledby="judul-warta">
          <header class="section-head" use:reveal={{ y: 20, duration: 760 }}>
            <p class="section-head__kicker">Berita</p>
            <h2 class="section-head__title" id="judul-warta">Kabar Warta</h2>
            <p class="section-head__sub">Informasi terbaru kampung kue</p>
          </header>

          <div class="warta__grid">
            {#each wartaList as item, idx (item.title)}
              <article class="warta-card" use:reveal={{ y: 26, delay: idx * 170, duration: 780 }}>
                <div class="warta-card__media">
                  <img class="warta-card__img" src={item.img} alt={item.alt} loading="lazy" />
                </div>
                <h3 class="warta-card__title">{item.title}</h3>
                <div class="warta-card__foot">
                  <a
                    class="warta-card__btn"
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Selengkapnya
                  </a>
                </div>
              </article>
            {/each}
          </div>
        </section>
      </div>
    </div>
  </div>
</main>
