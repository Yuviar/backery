<script>
  import { onMount } from 'svelte';
  import { flip } from 'svelte/animate';
  import { fade, fly, scale } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';
  import {
    KAMPUNG_KUE_DATA,
    KAMPUNG_KUE_KATEGORI,
    findKueBySlug
  } from '$lib/data-kue.js';
  import KueDrawer from './KueDrawer.svelte';

  /* Zoom tepat 2 level: 0 = padat (1.0), 1 = dekat (1.32) */
  const ZOOM_LEVELS = [1.0, 1.32];

  let stageEl = $state(null);
  let fieldEl = $state(null);

  let activeFilters = $state([]);
  let zoomIndex = $state(0);
  let hintDismissed = $state(false);
  let isDragging = $state(false);
  let selectedKue = $state(null);
  let prefersReduced = $state(false);
  let canFlip = $state(false);

  /* Satu kali animasi munculnya objek (object-appear) saat katalog pertama kali masuk layar */
  let initialAppearActive = $state(false);
  let hasTriggeredInitialAppear = false;

  let fieldWidth = $state(2160);
  let fieldHeight = $state(1460);

  /* Fisher-Yates shuffle */
  function shuffled(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  /* Susunan baris terpusat seimbang tanpa lubang kosong di tengah + jitter organik */
  function computeLayout(items, { randomize = true, stageW = 1900, stageH = 920 } = {}) {
    const ordered = randomize ? shuffled(items) : items.slice();
    const count = ordered.length;
    const isMobile = stageW <= 768;

    const baseTileSize = isMobile ? 106 : 152;
    const cellW = isMobile ? 216 : 302;
    const cellH = isMobile ? 222 : 278;
    const boxW = baseTileSize + 36;
    const boxH = baseTileSize + 56;

    const cols = isMobile
      ? Math.max(2, Math.min(4, Math.ceil(Math.sqrt(count * 1.15))))
      : Math.max(3, Math.min(6, Math.ceil(Math.sqrt(count * 1.45))));
    const rows = Math.max(1, Math.ceil(count / cols));

    const basePerRow = Math.floor(count / rows);
    const extraRows = count % rows;
    const rowCounts = [];
    for (let rr = 0; rr < rows; rr++) {
      rowCounts.push(basePerRow + (rr < extraRows ? 1 : 0));
    }
    if (rows >= 3 && extraRows === 1) {
      rowCounts[0]--;
      rowCounts[1]++;
    }

    const maxRowCols = Math.max(...rowCounts, 1);
    const padX = isMobile ? 110 : 185;
    const padY = isMobile ? 130 : 175;

    const contentW = maxRowCols * cellW;
    const contentH = rows * cellH;
    const nextW = Math.max(stageW * 1.14, contentW + padX * 2);
    const nextH = Math.max(stageH * 1.1, contentH + padY * 2);
    const originX = (nextW - contentW) / 2;
    const originY = (nextH - contentH) / 2;

    const slots = [];
    for (let r = 0; r < rows; r++) {
      const nInRow = rowCounts[r];
      const rowWidth = nInRow * cellW;
      const rowStartX = originX + (contentW - rowWidth) / 2;
      for (let c = 0; c < nInRow; c++) {
        slots.push({
          baseX: rowStartX + c * cellW + cellW * 0.5,
          baseY: originY + r * cellH + cellH * 0.5
        });
      }
    }

    const laidOut = ordered.map((kue, idx) => {
      const slot = slots[idx];
      const jx = randomize ? (Math.random() - 0.5) * cellW * 0.16 : ((idx % 3) - 1) * 12;
      const jy = randomize ? (Math.random() - 0.5) * cellH * 0.14 : (((idx + 1) % 3) - 1) * 10;
      const size =
        baseTileSize +
        (randomize ? Math.round((Math.random() - 0.5) * (isMobile ? 12 : 20)) : 0);

      const cx = Math.max(padX * 0.65, Math.min(nextW - padX * 0.65, slot.baseX + jx));
      const cy = Math.max(padY * 0.65, Math.min(nextH - padY * 0.65, slot.baseY + jy));

      return {
        ...kue,
        cx: Math.round(cx),
        cy: Math.round(cy),
        left: Math.round(cx - boxW / 2),
        top: Math.round(cy - boxH / 2),
        size
      };
    });

    return { items: laidOut, width: Math.round(nextW), height: Math.round(nextH) };
  }

  /* Susunan deterministik awal agar prerender HTML sudah berisi seluruh 21 kue */
  const initialLayout = computeLayout(KAMPUNG_KUE_DATA, { randomize: false });
  let displayedItems = $state(initialLayout.items);
  fieldWidth = initialLayout.width;
  fieldHeight = initialLayout.height;

  /* Kamera & inertia (dikelola tunggal oleh rAF on-demand) */
  const cam = {
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    scale: ZOOM_LEVELS[0],
    tScale: ZOOM_LEVELS[0],
    vx: 0,
    vy: 0
  };

  let pointerId = null;
  let pointerType = 'mouse';
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let lastY = 0;
  let movedDistance = 0;
  let touchDirection = null;
  let lastTriggerEl = null;
  let rafId = 0;

  function applyFieldTransform() {
    if (!fieldEl) return;
    fieldEl.style.transform = `translate3d(${cam.x.toFixed(2)}px, ${cam.y.toFixed(2)}px, 0) scale(${cam.scale.toFixed(4)})`;
  }

  function tick() {
    if (!isDragging) {
      if (Math.abs(cam.vx) > 0.08 || Math.abs(cam.vy) > 0.08) {
        cam.tx += cam.vx;
        cam.ty += cam.vy;
        cam.vx *= 0.91;
        cam.vy *= 0.91;
        const clamped = clampTarget(cam.tx, cam.ty, cam.tScale);
        cam.tx = clamped.x;
        cam.ty = clamped.y;
      } else {
        cam.vx = 0;
        cam.vy = 0;
      }
    }

    const ease = prefersReduced ? 1 : 0.18;
    cam.x += (cam.tx - cam.x) * ease;
    cam.y += (cam.ty - cam.y) * ease;
    cam.scale += (cam.tScale - cam.scale) * ease;

    const settled =
      !isDragging &&
      cam.vx === 0 &&
      cam.vy === 0 &&
      Math.abs(cam.tx - cam.x) < 0.15 &&
      Math.abs(cam.ty - cam.y) < 0.15 &&
      Math.abs(cam.tScale - cam.scale) < 0.0008;

    if (settled) {
      cam.x = cam.tx;
      cam.y = cam.ty;
      cam.scale = cam.tScale;
      applyFieldTransform();
      rafId = 0;
      return;
    }

    applyFieldTransform();
    rafId = window.requestAnimationFrame(tick);
  }

  function ensureTicking() {
    if (typeof window === 'undefined' || rafId) return;
    rafId = window.requestAnimationFrame(tick);
  }

  function clampTarget(x, y, scaleVal) {
    if (!stageEl) return { x, y };
    const sw = stageEl.clientWidth;
    const sh = stageEl.clientHeight;
    const scaledW = fieldWidth * scaleVal;
    const scaledH = fieldHeight * scaleVal;

    const minX = scaledW <= sw ? (sw - scaledW) / 2 : sw - scaledW - 40;
    const maxX = scaledW <= sw ? (sw - scaledW) / 2 : 40;
    const minY = scaledH <= sh ? (sh - scaledH) / 2 : sh - scaledH - 64;
    const maxY = scaledH <= sh ? (sh - scaledH) / 2 : 48;

    return {
      x: Math.max(minX, Math.min(maxX, x)),
      y: Math.max(minY, Math.min(maxY, y))
    };
  }

  function centerCamera(instant = false) {
    if (!stageEl) return;
    const sw = stageEl.clientWidth;
    const sh = stageEl.clientHeight;
    const clamped = clampTarget(
      (sw - fieldWidth * cam.tScale) / 2,
      (sh - fieldHeight * cam.tScale) / 2,
      cam.tScale
    );
    cam.tx = clamped.x;
    cam.ty = clamped.y;
    cam.vx = 0;
    cam.vy = 0;
    if (instant || prefersReduced) {
      cam.x = cam.tx;
      cam.y = cam.ty;
      cam.scale = cam.tScale;
      applyFieldTransform();
    } else {
      ensureTicking();
    }
  }

  function focusCameraOnItem(slug) {
    if (!stageEl) return;
    const item = displayedItems.find((i) => i.slug === slug);
    if (!item) return;
    const sw = stageEl.clientWidth;
    const sh = stageEl.clientHeight;
    const targetScreenX = window.innerWidth > 768 ? sw * 0.67 : sw * 0.5;
    const targetScreenY = sh * 0.48;
    const clamped = clampTarget(
      targetScreenX - item.cx * cam.tScale,
      targetScreenY - item.cy * cam.tScale,
      cam.tScale
    );
    cam.tx = clamped.x;
    cam.ty = clamped.y;
    cam.vx = 0;
    cam.vy = 0;
    if (prefersReduced) {
      cam.x = cam.tx;
      cam.y = cam.ty;
      applyFieldTransform();
    } else {
      ensureTicking();
    }
  }

  function relayout(instantCamera = false) {
    const sw = stageEl ? stageEl.clientWidth : 1900;
    const sh = stageEl ? stageEl.clientHeight : 920;
    const filtered =
      activeFilters.length === 0
        ? KAMPUNG_KUE_DATA
        : KAMPUNG_KUE_DATA.filter((item) =>
            item.kategori.some((k) => activeFilters.includes(k))
          );
    const next = computeLayout(filtered, { randomize: true, stageW: sw, stageH: sh });
    fieldWidth = next.width;
    fieldHeight = next.height;
    displayedItems = next.items;
    centerCamera(instantCamera);
  }

  /* Filter OR + Clear All — pusatkan kamera langsung agar tidak bersaing dengan flip/fly Svelte */
  function toggleFilter(catId) {
    initialAppearActive = false;
    if (activeFilters.includes(catId)) {
      activeFilters = activeFilters.filter((id) => id !== catId);
    } else {
      activeFilters = [...activeFilters, catId];
    }
    relayout(true);
  }

  function clearFilters() {
    initialAppearActive = false;
    activeFilters = [];
    relayout(true);
  }

  /* Zoom tepat 2 level (+ / -) */
  function setZoomLevel(nextIdx) {
    const clampedIdx = Math.max(0, Math.min(ZOOM_LEVELS.length - 1, nextIdx));
    if (clampedIdx === zoomIndex || !stageEl) return;

    const prevScale = cam.tScale;
    const nextScale = ZOOM_LEVELS[clampedIdx];
    const cx = stageEl.clientWidth / 2;
    const cy = stageEl.clientHeight / 2;
    const ratio = nextScale / prevScale;

    const bounded = clampTarget(
      cx - (cx - cam.tx) * ratio,
      cy - (cy - cam.ty) * ratio,
      nextScale
    );

    zoomIndex = clampedIdx;
    cam.tScale = nextScale;
    cam.tx = bounded.x;
    cam.ty = bounded.y;
    if (prefersReduced) {
      cam.scale = cam.tScale;
      cam.x = cam.tx;
      cam.y = cam.ty;
      applyFieldTransform();
    } else {
      ensureTicking();
    }
  }

  /* Drag to explore (tidak menjebak scroll vertikal di HP) */
  function handlePointerDown(e) {
    if (e.target.closest('.katalog-zoom') || e.target.closest('.katalog-filters')) return;
    if (e.button && e.button !== 0) return;

    pointerId = e.pointerId;
    pointerType = e.pointerType || 'mouse';
    startX = lastX = e.clientX;
    startY = lastY = e.clientY;
    movedDistance = 0;
    touchDirection = null;
    cam.vx = 0;
    cam.vy = 0;

    if (pointerType !== 'touch') {
      isDragging = true;
    }
  }

  function handleWindowPointerMove(e) {
    if (pointerId === null || e.pointerId !== pointerId) return;

    const dxTotal = e.clientX - startX;
    const dyTotal = e.clientY - startY;
    movedDistance = Math.hypot(dxTotal, dyTotal);

    if (pointerType === 'touch' && touchDirection === null) {
      if (movedDistance < 8) return;
      if (Math.abs(dyTotal) > Math.abs(dxTotal) * 1.15) {
        touchDirection = 'vertical';
        pointerId = null;
        isDragging = false;
        return;
      } else {
        touchDirection = 'horizontal';
        isDragging = true;
      }
    }

    if (!isDragging) return;

    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    const stepY = pointerType === 'touch' ? dy * 0.55 : dy;
    const next = clampTarget(cam.tx + dx, cam.ty + stepY, cam.tScale);
    cam.tx = next.x;
    cam.ty = next.y;
    cam.vx = dx * 0.65;
    cam.vy = stepY * 0.65;

    cam.x += (cam.tx - cam.x) * 0.45;
    cam.y += (cam.ty - cam.y) * 0.45;
    applyFieldTransform();
    ensureTicking();

    if (movedDistance > 18 && !hintDismissed) {
      hintDismissed = true;
    }
  }

  function handleWindowPointerUp(e) {
    if (pointerId === null || (e && e.pointerId !== pointerId)) return;
    pointerId = null;
    isDragging = false;
    touchDirection = null;
    ensureTicking();
    setTimeout(() => {
      movedDistance = 0;
    }, 0);
  }

  /* Drawer & URL hash /jenis-kue#kue/<slug> (hanya di browser, tidak saat prerender) */
  function parseSlugFromHash() {
    if (typeof window === 'undefined') return null;
    const match = (window.location.hash || '').match(/^#kue\/([a-z0-9-]+)$/i);
    return match ? match[1] : null;
  }

  function openDrawer(slug, pushHistory = true, triggerEl = null) {
    const kue = findKueBySlug(slug);
    if (!kue) return;
    if (triggerEl) lastTriggerEl = triggerEl;
    selectedKue = kue;
    focusCameraOnItem(kue.slug);

    if (pushHistory && typeof window !== 'undefined') {
      const targetHash = `#kue/${kue.slug}`;
      if (window.location.hash !== targetHash) {
        try {
          window.history.pushState({ kueSlug: kue.slug }, '', `${window.location.pathname}${targetHash}`);
        } catch {
          window.location.hash = targetHash;
        }
      }
    }
  }

  function closeDrawer(updateHistory = true, returnFocus = true) {
    const wasOpen = Boolean(selectedKue);
    selectedKue = null;

    if (updateHistory && wasOpen && parseSlugFromHash() && typeof window !== 'undefined') {
      try {
        window.history.pushState({ kueSlug: null }, '', `${window.location.pathname}${window.location.search}`);
      } catch {
        window.location.hash = '';
      }
    }

    if (returnFocus && lastTriggerEl) {
      queueMicrotask(() => lastTriggerEl?.focus());
    }
  }

  function handleTileClick(slug, event) {
    if (movedDistance > 8) return;
    openDrawer(slug, true, event.currentTarget);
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

  onMount(() => {
    prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    /* Acak posisi saat load di browser tanpa animasi terbang dari layout SSR */
    relayout(true);

    /* Picu animasi munculnya objek (object-appear) SEKALI saja saat katalog masuk layar */
    let appearTimer = null;
    let stageObserver = null;

    function triggerInitialAppear() {
      if (prefersReduced || hasTriggeredInitialAppear) return;
      hasTriggeredInitialAppear = true;
      initialAppearActive = true;
      /* Selesai setelah tile terakhir (stagger maks 720ms + durasi 480ms + buffer 250ms) */
      appearTimer = setTimeout(() => {
        initialAppearActive = false;
      }, 1450);
    }

    if (!prefersReduced && stageEl && typeof IntersectionObserver !== 'undefined') {
      stageObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              triggerInitialAppear();
              stageObserver?.disconnect();
              stageObserver = null;
              break;
            }
          }
        },
        { threshold: 0.06 }
      );
      stageObserver.observe(stageEl);
    }

    window.requestAnimationFrame(() => {
      canFlip = true;
    });

    /* Tautan dingin /jenis-kue#kue/<slug> langsung membuka drawer */
    const initialSlug = parseSlugFromHash();
    if (initialSlug && findKueBySlug(initialSlug)) {
      openDrawer(initialSlug, false);
    }

    let resizeTimer = null;
    function handleResize() {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        canFlip = false;
        relayout(true);
        window.requestAnimationFrame(() => {
          canFlip = true;
        });
      }, 220);
    }

    window.addEventListener('resize', handleResize);
    window.addEventListener('popstate', syncDrawerWithHash);
    window.addEventListener('hashchange', syncDrawerWithHash);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeTimer) clearTimeout(resizeTimer);
      if (appearTimer) clearTimeout(appearTimer);
      if (stageObserver) stageObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('popstate', syncDrawerWithHash);
      window.removeEventListener('hashchange', syncDrawerWithHash);
    };
  });
</script>

<svelte:window
  onpointermove={handleWindowPointerMove}
  onpointerup={handleWindowPointerUp}
  onpointercancel={handleWindowPointerUp}
/>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<section
  bind:this={stageEl}
  class="katalog-stage"
  class:is-dragging={isDragging}
  class:is-dimmed={Boolean(selectedKue)}
  id="katalog-stage"
  aria-label="Katalog interaktif Jenis Kue Kampung Kue"
  onpointerdown={handlePointerDown}
>
  {#if !hintDismissed}
    <div
      class="katalog-hint"
      id="katalog-hint"
      aria-live="polite"
      out:fade={{ duration: 260 }}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20" />
      </svg>
      Drag to explore
    </div>
  {/if}

  {#if activeFilters.length > 0}
    <div
      class="katalog-count"
      id="katalog-count"
      aria-live="polite"
      transition:fade={{ duration: 180 }}
    >
      {displayedItems.length} dari {KAMPUNG_KUE_DATA.length} kue tampil
    </div>
  {/if}

  <div
    bind:this={fieldEl}
    class="katalog-field"
    id="katalog-field"
    style="width: {fieldWidth}px; height: {fieldHeight}px;"
  >
    {#each displayedItems as item, idx (item.slug)}
      <!-- Pemilik animasi tunggal: .kue-tile dimiliki Svelte flip + in:fly/out:fade (saat filter) -->
      <button
        type="button"
        class="kue-tile"
        class:is-selected={selectedKue?.slug === item.slug}
        data-slug={item.slug}
        aria-label="Lihat detail {item.nama}"
        style="left: {item.left}px; top: {item.top}px; --tile-size: {item.size}px;"
        onclick={(e) => handleTileClick(item.slug, e)}
        animate:flip={{ duration: prefersReduced || !canFlip ? 0 : 480, easing: cubicOut }}
        in:fly={{
          y: 22,
          duration: prefersReduced || !canFlip ? 0 : 480,
          delay: prefersReduced || !canFlip ? 0 : Math.min(idx * 40, 400),
          easing: cubicOut
        }}
        out:fade={{ duration: prefersReduced || !canFlip ? 0 : 140 }}
      >
        <!-- Pemilik animasi tunggal: .kue-tile__inner hanya untuk kemunculan awal satu kali (fade + naik lembut) -->
        <span
          class="kue-tile__inner"
          class:is-appearing={initialAppearActive}
          style="--appear-delay: {Math.min(idx * 36, 720)}ms;"
        >
          <img
            class="kue-tile__img"
            src={item.foto}
            alt="Foto {item.nama} khas Kampung Kue"
            loading="eager"
            decoding="async"
            draggable="false"
          />
          <span class="kue-tile__name">{item.nama}</span>
        </span>
      </button>
    {/each}
  </div>

  <!-- Zoom 2 level (+ / -) di kiri bawah -->
  <div class="katalog-zoom" role="group" aria-label="Tingkat perbesaran katalog">
    <button
      class="katalog-zoom__btn"
      id="katalog-zoom-in"
      type="button"
      aria-label="Perbesar tampilan kue"
      disabled={zoomIndex >= ZOOM_LEVELS.length - 1}
      onclick={() => setZoomLevel(zoomIndex + 1)}
    >
      +
    </button>
    <button
      class="katalog-zoom__btn"
      id="katalog-zoom-out"
      type="button"
      aria-label="Perkecil tampilan kue"
      disabled={zoomIndex <= 0}
      onclick={() => setZoomLevel(zoomIndex - 1)}
    >
      &minus;
    </button>
  </div>

  <!-- Filter pill tengah bawah (OR + Clear All berhitung) -->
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
</section>

<KueDrawer kue={selectedKue} onclose={() => closeDrawer(true, true)} />
