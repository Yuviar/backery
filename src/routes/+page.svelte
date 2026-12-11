<script>
  import { onMount } from 'svelte';
  import ScallopBar from '$lib/components/ScallopBar.svelte';
  import DiscWipe from '$lib/components/DiscWipe.svelte';
  import { reveal } from '$lib/actions/reveal.js';
  import { MAPS_URL } from '$lib/utils.js';
  import { showToast } from '$lib/toast.svelte.js';

  const wartaList = [
    {
      img: '/img/berita-1.webp',
      alt: 'Pembeli dan pelajar memilih aneka kue di lapak warga Kampung Kue Rungkut Lor',
      title: 'Kampung Kue Rungkut Lor: Dari PHK, Lahirlah Ribuan Kue yang Menghidupi Warga'
    },
    {
      img: '/img/berita-2.webp',
      alt: 'Gapura masuk Kampung Kue di Jl. Rungkut Lor Gg. II Surabaya',
      title: 'Kampung Kue Rungkut jadi wadah pemberdayaan perempuan di Surabaya'
    },
    {
      img: '/img/berita-3.webp',
      alt: 'Suasana ramai Pasar Takjil di sepanjang jalan Kampung Kue saat Ramadan',
      title:
        'Semarak Pasar Takjil di Kampung Kue Surabaya, Gandeng Ratusan Pedagang dari 6 Kelurahan'
    }
  ];

  function handlePendingNews(title) {
    showToast(
      `Tautan artikel lengkap untuk "${title}" sedang menunggu URL resmi dari pengelola Kampung Kue.`
    );
  }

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

  /* Kurva kanan: naik dari kanan bawah ke puncak busur (960, 118) */
  const ARC_RIGHT = [
    { x: 1930, y: 695 },
    { x: 1680, y: 260 },
    { x: 1340, y: 118 },
    { x: 960, y: 118 }
  ];

  /* Kurva kiri: bergeser dari puncak (960, 118) menuju lereng kiri busur */
  const ARC_LEFT = [
    { x: 960, y: 118 },
    { x: 580, y: 118 },
    { x: 240, y: 260 },
    { x: -10, y: 695 }
  ];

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

  let jamBukaEl = $state(null);
  /* Nilai default 1 agar pada SSR & prefers-reduced-motion lingkaran 06:00 langsung berada di puncak busur */
  let arcProgress = $state(1);

  /* Posisi lingkaran 06:00 berjalan dari lereng kanan (t=0.38) menuju puncak (t=1.0) */
  let sunPos = $derived.by(() => {
    const t = 0.38 + arcProgress * 0.62;
    return cubicBezierPoint(t, ARC_RIGHT[0], ARC_RIGHT[1], ARC_RIGHT[2], ARC_RIGHT[3]);
  });

  /* Posisi lingkaran 03:30 bergeser lembut dari puncak kiri (t=0.14) ke lereng kiri (t=0.46) */
  let dawnPos = $derived.by(() => {
    const t = 0.14 + arcProgress * 0.32;
    return cubicBezierPoint(t, ARC_LEFT[0], ARC_LEFT[1], ARC_LEFT[2], ARC_LEFT[3]);
  });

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

    if (prefersReduced || !jamBukaEl || typeof IntersectionObserver === 'undefined') {
      arcProgress = 1;
      return () => {
        removeIntroScrollListener?.();
      };
    }

    const rect = jamBukaEl.getBoundingClientRect();
    /* Hanya mulai dari t=0 jika section masih di bawah layar saat pertama muat */
    if (rect.top > window.innerHeight * 0.88) {
      arcProgress = 0;
    } else {
      arcProgress = 1;
      return () => {
        removeIntroScrollListener?.();
      };
    }

    let rafId = 0;
    let started = false;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !started) {
            started = true;
            observer.unobserve(jamBukaEl);
            const startTime = performance.now();
            const duration = 2300;

            function step(now) {
              const elapsed = Math.min(1, (now - startTime) / duration);
              /* Cubic ease-out yang tenang dan lambat */
              arcProgress = 1 - Math.pow(1 - elapsed, 3);
              if (elapsed < 1) {
                rafId = window.requestAnimationFrame(step);
              } else {
                arcProgress = 1;
                rafId = 0;
              }
            }

            rafId = window.requestAnimationFrame(step);
            break;
          }
        }
      },
      { threshold: 0.18 }
    );

    observer.observe(jamBukaEl);

    return () => {
      removeIntroScrollListener?.();
      if (introScrollRaf) window.cancelAnimationFrame(introScrollRaf);
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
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
        d="M170,620 C310,335 615,220 960,220 C1305,220 1610,335 1750,620 L1920,620 L0,620 Z"
      />
    </svg>
    <!-- Disc putih naik-mengembang menyambung Hero ke Tentang (Comp 1.mp4 2:30 0:12–0:14) -->
    <div class="hero__disc-overlay">
      <DiscWipe />
    </div>
  </div>
</header>

<main id="konten-utama">
  <!-- KUBAH PUTIH: Tentang, Statistik, Strip Daun Pisang, Pendiri, Linimasa (fix design web-01.svg) -->
  <div class="dome-section">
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
          <img class="banana-strip__kue banana-strip__kue--top" src="/img/kue/nagasari.webp" alt="Nagasari bungkus daun pisang" loading="lazy" />
          <img class="banana-strip__kue banana-strip__kue--bottom" src="/img/kue/kue-tok.webp" alt="Kue Tok merah" loading="lazy" />
          <img class="banana-strip__kue banana-strip__kue--top" src="/img/kue/pastel.webp" alt="Pastel goreng isi sayur" loading="lazy" />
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

  <!-- JAM BUKA BUSUR MATAHARI DI LANGIT BIRU BERAWAN (Comp 1.mp4 2:30 0:36–0:44 & fix design web-03.svg) -->
  <section
    bind:this={jamBukaEl}
    class="jam-buka jam-buka--sky on-dark"
    id="jam-buka"
    aria-labelledby="judul-jam-buka"
  >
    <h2 class="sr-only" id="judul-jam-buka">Jam Buka Kampung Kue</h2>
    <p class="jam-buka__lead" use:reveal={{ y: 20, duration: 780 }}>
      Jam buka kampung kue<br />mulai dari jam 03.00 dini hari hingga 09.00 pagi
    </p>

    <div class="jam-buka__arc-stage">
      <svg
        class="jam-buka__arc-svg"
        viewBox="0 0 1920 760"
        preserveAspectRatio="xMidYMin slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="skyCloud" x1="0" y1="0" x2="0" y2="1">
            <stop offset="10%" stop-color="#FFFFFF" stop-opacity="0.92" />
            <stop offset="88%" stop-color="#6AA2F0" stop-opacity="0" />
          </linearGradient>
        </defs>
        <!-- Awan lembut di langit biru pagi -->
        <g fill="url(#skyCloud)">
          <path d="M-20,250 c30,-48 110,-60 155,-18 c35,-30 96,-14 114,24 c42,-8 78,24 72,62 H-60 Z" />
          <path d="M1610,165 c35,-56 128,-66 178,-18 c32,-24 94,-10 112,30 c34,-4 60,20 60,55 H1560 Z" />
          <path d="M120,460 c35,-58 130,-74 185,-22 c42,-34 115,-14 134,34 c48,-8 92,26 84,74 H60 Z" />
          <path d="M1280,455 c40,-62 140,-76 198,-22 c38,-32 110,-16 132,30 c46,-8 88,24 84,74 H1220 Z" />
        </g>

        <!-- Lintasan busur putih -->
        <path
          fill="none"
          stroke="#FFFFFF"
          stroke-width="11"
          d="M-10,695 C240,260 580,118 960,118 C1340,118 1680,260 1930,695"
        />

        <!-- Penanda 03:30 (Mulai Buka, mempertahankan kejanggalan design asli client 03:30 di lereng kiri busur seperti frame 0:38) -->
        <g class="jam-buka__dawn-group" transform="translate({dawnPos.x.toFixed(1)}, {dawnPos.y.toFixed(1)})">
          <circle cx="0" cy="0" r="76" fill="#2E1A47" fill-opacity="0.92" stroke="#FFFFFF" stroke-width="5" />
          <text
            x="0"
            y="10"
            text-anchor="middle"
            fill="#FFFFFF"
            font-family="'Noto Serif Condensed', Georgia, serif"
            font-style="italic"
            font-weight="700"
            font-size="40"
          >
            03:30
          </text>
          <text
            x="0"
            y="106"
            text-anchor="middle"
            fill="#FFFFFF"
            fill-opacity="0.92"
            font-family="'Google Sans', sans-serif"
            font-weight="600"
            font-size="24"
          >
            Mulai Buka
          </text>
        </g>

        <!-- Lingkaran 06:00 berjalan mengikuti busur putih saat section masuk layar (Comp 1.mp4 2:30 0:38–0:41) -->
        <g class="jam-buka__sun-group" transform="translate({sunPos.x.toFixed(1)}, {sunPos.y.toFixed(1)})">
          <circle cx="0" cy="0" r="118" fill="#FFFFFF" />
          <path
            fill="#F4B71C"
            fill-opacity="0.22"
            d="M0,-106 A106,106 0 1,1 0,106 A106,106 0 1,1 0,-106 Z"
          />
          <circle cx="0" cy="0" r="102" fill="#FFFFFF" stroke="#F4B71C" stroke-width="6" />
          <text
            x="0"
            y="16"
            text-anchor="middle"
            fill="#2E1A47"
            font-family="'Noto Serif Condensed', Georgia, serif"
            font-style="italic"
            font-weight="700"
            font-size="56"
          >
            06:00
          </text>
        </g>
      </svg>

      <!-- Konten teks aksesibel di bawah busur -->
      <div class="jam-buka__caption">
        <p class="jam-buka__status">Waktu Ramai</p>
        <p class="jam-buka__sub">
          Pembeli pegawai, orang tua yang mengantar anak sekolah dan mahasiswa yang melakukan riset
        </p>
        <p class="jam-buka__dawn-note">
          Mulai buka pukul <strong>03:30</strong> untuk para pengulak, lalu memasuki waktu ramai pukul <strong>06:00</strong>.
        </p>
      </div>
    </div>
  </section>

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
                  <!-- Tautan tujuan berita menunggu daftar URL resmi client (prd.md §4.1 & §8.6) -->
                  <button
                    class="warta-card__btn"
                    type="button"
                    onclick={() => handlePendingNews(item.title)}
                  >
                    Selengkapnya
                  </button>
                </div>
              </article>
            {/each}
          </div>
        </section>
      </div>
    </div>
  </div>
</main>
