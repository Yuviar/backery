<script>
  import { onMount } from 'svelte';
  import { flip } from 'svelte/animate';
  import { fade, scale } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';
  import {
    KAMPUNG_KUE_DATA,
    KAMPUNG_KUE_KATEGORI,
    findKueBySlug
  } from '$lib/data-kue.js';
  import KueDrawer from './KueDrawer.svelte';

  let activeFilters = $state([]);
  let selectedKue = $state(null);
  let prefersReduced = $state(false);
  let canFlip = $state(false);
  let revealedSlugs = $state({});
  let lastTriggerEl = null;

  let displayedItems = $derived.by(() => {
    if (activeFilters.length === 0) return KAMPUNG_KUE_DATA;
    return KAMPUNG_KUE_DATA.filter((kue) =>
      kue.kategori.some((kat) => activeFilters.includes(kat))
    );
  });

  function revealOnScroll(node, slug) {
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      revealedSlugs[slug] = true;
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
                revealedSlugs[slug] = true;
              } else if (entry.boundingClientRect.top > 0) {
                revealedSlugs[slug] = false;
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

  function parseSlugFromHash() {
    if (typeof window === 'undefined') return null;
    const raw = window.location.hash || '';
    const match = raw.match(/^#kue\/([a-z0-9-]+)$/i);
    return match ? match[1] : null;
  }

  function openDrawer(slug, pushHash = true) {
    const kue = findKueBySlug(slug);
    if (!kue) return;
    selectedKue = kue;

    if (pushHash && typeof window !== 'undefined') {
      const targetHash = `#kue/${kue.slug}`;
      if (window.location.hash !== targetHash) {
        try {
          window.history.pushState({ kue: kue.slug }, '', targetHash);
        } catch {
          window.location.hash = targetHash;
        }
      }
    }
  }

  function closeDrawer(clearHash = true, restoreFocus = true) {
    if (!selectedKue) return;
    selectedKue = null;

    if (clearHash && typeof window !== 'undefined' && window.location.hash.startsWith('#kue/')) {
      try {
        window.history.pushState({}, '', window.location.pathname + window.location.search);
      } catch {
        window.location.hash = '';
      }
    }

    if (restoreFocus && lastTriggerEl && lastTriggerEl.isConnected) {
      lastTriggerEl.focus();
    }
    lastTriggerEl = null;
  }

  function syncDrawerWithHash() {
    const slug = parseSlugFromHash();
    if (slug && findKueBySlug(slug)) {
      if (!selectedKue || selectedKue.slug !== slug) {
        openDrawer(slug, false);
      }
    } else if (selectedKue) {
      closeDrawer(false, false);
    }
  }

  function toggleFilter(id) {
    if (activeFilters.includes(id)) {
      activeFilters = activeFilters.filter((f) => f !== id);
    } else {
      activeFilters = [...activeFilters, id];
    }
  }

  function clearFilters() {
    activeFilters = [];
  }

  function handleTileClick(slug, event) {
    lastTriggerEl = event.currentTarget;
    openDrawer(slug, true);
  }

  onMount(() => {
    prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    window.requestAnimationFrame(() => {
      canFlip = true;
    });

    const initialSlug = parseSlugFromHash();
    if (initialSlug && findKueBySlug(initialSlug)) {
      openDrawer(initialSlug, false);
    }

    window.addEventListener('popstate', syncDrawerWithHash);
    window.addEventListener('hashchange', syncDrawerWithHash);

    return () => {
      window.removeEventListener('popstate', syncDrawerWithHash);
      window.removeEventListener('hashchange', syncDrawerWithHash);
    };
  });
</script>

<section
  class="katalog-stage"
  id="katalog-stage"
  aria-label="Katalog Jenis Kue Kampung Kue"
>
  <img
    class="side-doodle side-doodle--tl doodle-drift-slow"
    src="/img/doodle-hijau.webp"
    alt=""
    loading="lazy"
    aria-hidden="true"
  />
  <img
    class="side-doodle side-doodle--tr doodle-drift-slow-alt"
    src="/img/doodle-hijau.webp"
    alt=""
    loading="lazy"
    aria-hidden="true"
  />
  <img
    class="side-doodle side-doodle--ml doodle-drift-slow"
    src="/img/doodle-hijau.webp"
    alt=""
    loading="lazy"
    aria-hidden="true"
  />
  <img
    class="side-doodle side-doodle--mr doodle-drift-slow-alt"
    src="/img/doodle-hijau.webp"
    alt=""
    loading="lazy"
    aria-hidden="true"
  />
  <img
    class="side-doodle side-doodle--bl doodle-drift-slow"
    src="/img/doodle-hijau.webp"
    alt=""
    loading="lazy"
    aria-hidden="true"
  />
  <img
    class="side-doodle side-doodle--br doodle-drift-slow-alt"
    src="/img/doodle-hijau.webp"
    alt=""
    loading="lazy"
    aria-hidden="true"
  />

  <div class="katalog-filters" id="katalog-filters" role="group" aria-label="Filter kategori kue">
    {#each KAMPUNG_KUE_KATEGORI as cat (cat.id)}
      {@const active = activeFilters.includes(cat.id)}
      <button
        type="button"
        class="filter-pill"
        data-filter={cat.id}
        aria-pressed={active}
        onclick={() => toggleFilter(cat.id)}
      >
        <span>{cat.label}</span>
        {#if active}
          <span class="filter-pill__x" aria-hidden="true">&times;</span>
        {/if}
      </button>
    {/each}

    {#if activeFilters.length > 0}
      <button
        type="button"
        id="katalog-clear-all"
        class="filter-clear"
        transition:scale={{ start: 0.85, duration: 160 }}
        onclick={clearFilters}
      >
        Clear All ({activeFilters.length})
      </button>
    {/if}
  </div>

  {#if activeFilters.length > 0}
    <div class="katalog-count" id="katalog-count" aria-live="polite" transition:fade={{ duration: 180 }}>
      {displayedItems.length} dari {KAMPUNG_KUE_DATA.length} kue tampil
    </div>
  {/if}

  <div class="katalog-grid" id="katalog-grid">
    {#each displayedItems as item, idx (item.slug)}
      {@const isSelected = selectedKue?.slug === item.slug}
      {@const isRevealed = Boolean(revealedSlugs[item.slug]) || activeFilters.length > 0}
      <button
        type="button"
        class="kue-tile"
        class:is-revealed={isRevealed}
        class:is-selected={isSelected}
        data-slug={item.slug}
        aria-label="Lihat detail {item.nama}"
        style="--reveal-delay: {(idx % 3) * 180}ms;"
        use:revealOnScroll={item.slug}
        onclick={(e) => handleTileClick(item.slug, e)}
        animate:flip={{ duration: prefersReduced || !canFlip ? 0 : 420, easing: cubicOut }}
        out:fade={{ duration: prefersReduced || !canFlip ? 0 : 140 }}
      >
        <span class="kue-tile__inner">
          <img
            class="kue-tile__img"
            src={item.foto}
            alt="Foto {item.nama} khas Kampung Kue"
            loading="lazy"
            decoding="async"
            draggable="false"
          />
          <span class="kue-tile__name">{item.nama}</span>
        </span>
      </button>
    {/each}
  </div>
</section>

<KueDrawer kue={selectedKue} onclose={() => closeDrawer(true, true)} />
