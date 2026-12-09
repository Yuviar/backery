/**
 * Katalog Interaktif Jenis Kue — Kampung Kue
 * Terinspirasi lapangan bebas drag ala chefmasanyc.com dengan palet Kampung Kue.
 *
 * Fitur utama (sesuai design.md §6 & prd.md §4.2):
 * - 21 tile kue cut-out asli dari window.KAMPUNG_KUE_DATA (tanpa duplikasi)
 * - Tersebar longgar & diacak setiap load dan setiap perubahan filter
 * - Drag to explore licin (lerp + inertia via requestAnimationFrame)
 * - Hint pill "Drag to explore" hilang setelah drag pertama
 * - HP: tidak menjebak scroll vertikal halaman (deteksi arah sentuhan + touch-action: pan-y)
 * - Zoom tepat 2 level (padat & dekat) dengan tombol lingkaran + / - di kiri bawah
 * - Filter pill tengah bawah: Kue Basah, Kue Kering, Camilan Kekinian, Gurih (OR + Clear All berhitung)
 * - Drawer detail dari kiri ±35% desktop (100% HP), URL #kue/<slug>, tombol Back & tautan dingin, Esc menutup
 * - Satu pemilik animasi per elemen; tidak bergantung pada CDN
 */
(function () {
  'use strict';

  var stage = document.getElementById('katalog-stage');
  var field = document.getElementById('katalog-field');
  var hintEl = document.getElementById('katalog-hint');
  var countEl = document.getElementById('katalog-count');
  var filtersWrap = document.getElementById('katalog-filters');
  var btnZoomIn = document.getElementById('katalog-zoom-in');
  var btnZoomOut = document.getElementById('katalog-zoom-out');

  var drawer = document.getElementById('kue-drawer');
  var drawerBody = drawer ? drawer.querySelector('.kue-drawer__body') : null;
  var drawerBackdrop = document.getElementById('kue-drawer-backdrop');
  var drawerClose = document.getElementById('kue-drawer-close');
  var drawerImg = document.getElementById('kue-drawer-img');
  var drawerTitle = document.getElementById('kue-drawer-title');
  var drawerTags = document.getElementById('kue-drawer-tags');
  var drawerDesc = document.getElementById('kue-drawer-desc');
  var drawerCopyBtn = document.getElementById('kue-drawer-copy');
  var drawerCopyStatus = document.getElementById('kue-drawer-copy-status');

  if (!stage || !field || !window.KAMPUNG_KUE_DATA) return;

  var DATA = window.KAMPUNG_KUE_DATA;
  var KATEGORI = window.KAMPUNG_KUE_KATEGORI || [];
  var kategoriMap = {};
  for (var ki = 0; ki < KATEGORI.length; ki++) {
    kategoriMap[KATEGORI[ki].id] = KATEGORI[ki].label;
  }

  var prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Konstanta 2 level zoom saja: 0 = padat, 1 = dekat */
  var ZOOM_LEVELS = [0.88, 1.24];
  var zoomIndex = 0;

  var activeFilters = new Set();
  var tileMap = {}; /* slug -> button element */
  var fieldWidth = 1800;
  var fieldHeight = 1150;

  /* State kamera & inertia */
  var cam = {
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    scale: ZOOM_LEVELS[0],
    tScale: ZOOM_LEVELS[0],
    vx: 0,
    vy: 0,
  };

  var isDragging = false;
  var pointerId = null;
  var pointerType = 'mouse';
  var startX = 0;
  var startY = 0;
  var lastX = 0;
  var lastY = 0;
  var movedDistance = 0;
  var touchDirection = null; /* 'horizontal' | 'vertical' | null */
  var hintDismissed = false;
  var activeSlug = null;
  var lastTriggerEl = null;
  var filterRunId = 0;
  var leaveTimer = null;

  /* Fisher-Yates shuffle */
  function shuffled(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  /* 1. Bangun DOM 21 tile (satu sumber data, tanpa duplikasi) */
  function buildTiles() {
    field.innerHTML = '';
    for (var i = 0; i < DATA.length; i++) {
      var item = DATA[i];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'kue-tile';
      btn.setAttribute('data-slug', item.slug);
      btn.setAttribute('aria-label', 'Lihat detail ' + item.nama);

      var img = document.createElement('img');
      img.className = 'kue-tile__img';
      img.src = item.foto;
      img.alt = 'Foto ' + item.nama + ' khas Kampung Kue';
      img.loading = 'eager';
      img.decoding = 'async';
      img.draggable = false;

      var nameSpan = document.createElement('span');
      nameSpan.className = 'kue-tile__name';
      nameSpan.textContent = item.nama;

      btn.appendChild(img);
      btn.appendChild(nameSpan);

      (function (slug, element) {
        element.addEventListener('click', function () {
          if (movedDistance > 8) return;
          lastTriggerEl = element;
          openDrawer(slug, true);
        });
      })(item.slug, btn);

      field.appendChild(btn);
      tileMap[item.slug] = btn;
    }
  }

  /* 2. Sebar longgar & acak tanpa tumpang-tindih dengan animasi filter halus */
  function clearTileAnimClasses(el) {
    el.classList.remove('kue-tile--entering', 'kue-tile--leaving', 'is-no-pos-transition');
    el.style.removeProperty('--enter-delay');
    el.style.removeProperty('--kue-tilt');
  }

  function bumpCountBadge() {
    if (!countEl || prefersReduced) return;
    countEl.classList.remove('is-bumped');
    void countEl.offsetWidth;
    countEl.classList.add('is-bumped');
  }

  function layoutTiles(options) {
    var shouldAnimate = !!(options && options.animate) && !prefersReduced;
    filterRunId++;
    var currentRun = filterRunId;

    if (leaveTimer) {
      window.clearTimeout(leaveTimer);
      leaveTimer = null;
    }

    var visibleItems = [];
    var leavingEls = [];
    var enteringSlugs = new Set();

    for (var i = 0; i < DATA.length; i++) {
      var item = DATA[i];
      var match =
        activeFilters.size === 0 ||
        item.kategori.some(function (k) {
          return activeFilters.has(k);
        });
      var el = tileMap[item.slug];
      var wasHidden = el.hidden || el.classList.contains('kue-tile--leaving');

      clearTileAnimClasses(el);

      if (match) {
        visibleItems.push(item);
        if (wasHidden) {
          enteringSlugs.add(item.slug);
        }
      } else {
        if (shouldAnimate && !wasHidden) {
          el.classList.add('kue-tile--leaving');
          leavingEls.push(el);
        } else {
          el.hidden = true;
        }
      }
    }

    if (leavingEls.length) {
      leaveTimer = window.setTimeout(function () {
        if (currentRun !== filterRunId) return;
        for (var l = 0; l < leavingEls.length; l++) {
          leavingEls[l].classList.remove('kue-tile--leaving');
          leavingEls[l].hidden = true;
        }
      }, 185);
    }

    if (shouldAnimate) {
      field.classList.add('is-animated');
    } else {
      field.classList.remove('is-animated');
    }

    var shuffledVisible = shuffled(visibleItems);
    var count = shuffledVisible.length;
    var isMobile = window.innerWidth <= 768;

    /* Ukuran tile bervariasi lembut supaya terasa seperti meja jajanan alami tanpa tabrakan */
    var baseTileSize = isMobile ? 114 : 164;
    var cellW = isMobile ? 210 : 325;
    var cellH = isMobile ? 215 : 300;

    var cols = isMobile
      ? Math.max(2, Math.min(4, Math.ceil(Math.sqrt(count * 1.15))))
      : Math.max(3, Math.min(6, Math.ceil(Math.sqrt(count * 1.45))));
    var rows = Math.max(1, Math.ceil(count / cols));

    /* Bagi jumlah kue secara seimbang per baris agar tidak pernah ada lubang kosong di tengah */
    var basePerRow = Math.floor(count / rows);
    var extraRows = count % rows;
    var rowCounts = [];
    for (var rr = 0; rr < rows; rr++) {
      rowCounts.push(basePerRow + (rr < extraRows ? 1 : 0));
    }
    /* Jika ada baris berlebih 1 item di 3+ baris, taruh baris lebih penuh di tengah supaya siluet organik */
    if (rows >= 3 && extraRows === 1) {
      rowCounts[0]--;
      rowCounts[1]++;
    }

    var maxRowCols = Math.max.apply(null, rowCounts);
    var padX = isMobile ? 120 : 200;
    var padY = isMobile ? 140 : 195;

    var contentW = maxRowCols * cellW;
    var contentH = rows * cellH;
    fieldWidth = Math.max(stage.clientWidth * 1.12, contentW + padX * 2);
    fieldHeight = Math.max(stage.clientHeight * 1.08, contentH + padY * 2);

    var originX = (fieldWidth - contentW) / 2;
    var originY = (fieldHeight - contentH) / 2;

    field.style.width = fieldWidth + 'px';
    field.style.height = fieldHeight + 'px';

    /* Bangun slot berurutan per baris terpusat — bebas lubang kosong, tetap acak urutan kue & jitter organik */
    var slots = [];
    for (var r = 0; r < rows; r++) {
      var nInRow = rowCounts[r];
      var rowWidth = nInRow * cellW;
      var rowStartX = originX + (contentW - rowWidth) / 2;
      for (var c = 0; c < nInRow; c++) {
        slots.push({
          r: r,
          baseX: rowStartX + c * cellW + cellW * 0.5,
          baseY: originY + r * cellH + cellH * 0.5,
        });
      }
    }

    var enterOrder = 0;
    for (var idx = 0; idx < count; idx++) {
      var kue = shuffledVisible[idx];
      var slot = slots[idx];
      var tile = tileMap[kue.slug];
      var isEntering = enteringSlugs.has(kue.slug);

      var jitterX = (Math.random() - 0.5) * cellW * 0.22;
      var jitterY = (Math.random() - 0.5) * cellH * 0.18;

      var x = slot.baseX + jitterX;
      var y = slot.baseY + jitterY;

      /* Pastikan tidak keluar dari bidang */
      x = Math.max(padX * 0.65, Math.min(fieldWidth - padX * 0.65, x));
      y = Math.max(padY * 0.65, Math.min(fieldHeight - padY * 0.65, y));

      var sizeVar = baseTileSize + Math.round((Math.random() - 0.5) * (isMobile ? 16 : 24));

      if (isEntering && shouldAnimate) {
        /* Tempatkan langsung di koordinat barunya lalu pop-in lembut di tempat */
        tile.classList.add('is-no-pos-transition');
        tile.style.left = Math.round(x) + 'px';
        tile.style.top = Math.round(y) + 'px';
        tile.style.setProperty('--tile-size', sizeVar + 'px');
        tile.hidden = false;
        void tile.offsetWidth;
        tile.classList.remove('is-no-pos-transition');

        var delayMs = Math.min(enterOrder * 24, 240);
        var tiltDeg = ((enterOrder % 2 === 0 ? -1 : 1) * (3 + (enterOrder % 4))).toFixed(1) + 'deg';
        tile.style.setProperty('--enter-delay', delayMs + 'ms');
        tile.style.setProperty('--kue-tilt', tiltDeg);
        tile.classList.add('kue-tile--entering');
        enterOrder++;
      } else {
        tile.hidden = false;
        tile.style.left = Math.round(x) + 'px';
        tile.style.top = Math.round(y) + 'px';
        tile.style.setProperty('--tile-size', sizeVar + 'px');
      }
    }

    if (countEl) {
      countEl.textContent = count + ' dari ' + DATA.length + ' kue tampil';
      if (shouldAnimate) bumpCountBadge();
    }

    centerCamera(!shouldAnimate);
  }

  /* 3. Batas kamera & pemusatan */
  function clampTarget(x, y, scale) {
    var sw = stage.clientWidth;
    var sh = stage.clientHeight;
    var scaledW = fieldWidth * scale;
    var scaledH = fieldHeight * scale;
    var minX, maxX, minY, maxY;

    if (scaledW <= sw) {
      minX = maxX = (sw - scaledW) / 2;
    } else {
      minX = sw - scaledW - 40;
      maxX = 40;
    }

    if (scaledH <= sh) {
      minY = maxY = (sh - scaledH) / 2;
    } else {
      minY = sh - scaledH - 64;
      maxY = 48;
    }

    return {
      x: Math.max(minX, Math.min(maxX, x)),
      y: Math.max(minY, Math.min(maxY, y)),
    };
  }

  function centerCamera(instant) {
    var sw = stage.clientWidth;
    var sh = stage.clientHeight;
    var targetX = (sw - fieldWidth * cam.tScale) / 2;
    var targetY = (sh - fieldHeight * cam.tScale) / 2;
    var clamped = clampTarget(targetX, targetY, cam.tScale);
    cam.tx = clamped.x;
    cam.ty = clamped.y;
    cam.vx = 0;
    cam.vy = 0;
    if (instant || prefersReduced) {
      cam.x = cam.tx;
      cam.y = cam.ty;
      cam.scale = cam.tScale;
      applyFieldTransform();
    }
  }

  function applyFieldTransform() {
    field.style.transform =
      'translate3d(' +
      cam.x.toFixed(2) +
      'px, ' +
      cam.y.toFixed(2) +
      'px, 0) scale(' +
      cam.scale.toFixed(4) +
      ')';
  }

  /* 4. Loop requestAnimationFrame (lerp + inertia halus) */
  function tick() {
    if (!isDragging) {
      if (Math.abs(cam.vx) > 0.08 || Math.abs(cam.vy) > 0.08) {
        cam.tx += cam.vx;
        cam.ty += cam.vy;
        cam.vx *= 0.91;
        cam.vy *= 0.91;
        var clamped = clampTarget(cam.tx, cam.ty, cam.tScale);
        cam.tx = clamped.x;
        cam.ty = clamped.y;
      } else {
        cam.vx = 0;
        cam.vy = 0;
      }
    }

    var ease = prefersReduced ? 1 : 0.16;
    cam.x += (cam.tx - cam.x) * ease;
    cam.y += (cam.ty - cam.y) * ease;
    cam.scale += (cam.tScale - cam.scale) * ease;

    applyFieldTransform();
    window.requestAnimationFrame(tick);
  }

  /* 5. Drag to explore (tidak menjebak scroll vertikal di HP) */
  function dismissHint() {
    if (hintDismissed || !hintEl) return;
    hintDismissed = true;
    hintEl.classList.add('is-hidden');
  }

  stage.addEventListener('pointerdown', function (e) {
    /* Abaikan klik pada kontrol zoom/filter */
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
      stage.classList.add('is-dragging');
    }
  });

  window.addEventListener('pointermove', function (e) {
    if (pointerId === null || e.pointerId !== pointerId) return;

    var dxTotal = e.clientX - startX;
    var dyTotal = e.clientY - startY;
    movedDistance = Math.hypot(dxTotal, dyTotal);

    /* Pada layar sentuh HP: biarkan scroll vertikal halaman bekerja alami */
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
        stage.classList.add('is-dragging');
      }
    }

    if (!isDragging) return;

    var dx = e.clientX - lastX;
    var dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    /* Pada HP saat geser horizontal, kurangi komponen vertikal agar lembut */
    var stepY = pointerType === 'touch' ? dy * 0.55 : dy;
    var next = clampTarget(cam.tx + dx, cam.ty + stepY, cam.tScale);
    cam.tx = next.x;
    cam.ty = next.y;
    cam.vx = dx * 0.65;
    cam.vy = stepY * 0.65;

    /* Perbarui posisi langsung sebagian agar responsif seketika saat digeser */
    cam.x += (cam.tx - cam.x) * 0.45;
    cam.y += (cam.ty - cam.y) * 0.45;
    applyFieldTransform();

    if (movedDistance > 18) {
      dismissHint();
    }
  });

  function endDrag(e) {
    if (pointerId === null || (e && e.pointerId !== pointerId)) return;
    pointerId = null;
    isDragging = false;
    touchDirection = null;
    stage.classList.remove('is-dragging');
    /* Reset setelah siklus click sinkron agar klik keyboard (Enter/Space) tidak terblokir */
    window.setTimeout(function () {
      movedDistance = 0;
    }, 0);
  }

  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  /* 6. Zoom tepat 2 level (+ / -) menjaga pusat tampilan */
  function setZoomLevel(nextIndex) {
    var clampedIdx = Math.max(0, Math.min(ZOOM_LEVELS.length - 1, nextIndex));
    if (clampedIdx === zoomIndex) return;

    var prevScale = cam.tScale;
    var nextScale = ZOOM_LEVELS[clampedIdx];
    var cx = stage.clientWidth / 2;
    var cy = stage.clientHeight / 2;

    var ratio = nextScale / prevScale;
    var newTx = cx - (cx - cam.tx) * ratio;
    var newTy = cy - (cy - cam.ty) * ratio;
    var bounded = clampTarget(newTx, newTy, nextScale);

    zoomIndex = clampedIdx;
    cam.tScale = nextScale;
    cam.tx = bounded.x;
    cam.ty = bounded.y;
    updateZoomButtons();
  }

  function updateZoomButtons() {
    if (btnZoomIn) btnZoomIn.disabled = zoomIndex >= ZOOM_LEVELS.length - 1;
    if (btnZoomOut) btnZoomOut.disabled = zoomIndex <= 0;
  }

  if (btnZoomIn) {
    btnZoomIn.addEventListener('click', function () {
      setZoomLevel(zoomIndex + 1);
    });
  }
  if (btnZoomOut) {
    btnZoomOut.addEventListener('click', function () {
      setZoomLevel(zoomIndex - 1);
    });
  }

  /* 7. Filter Pill (OR + langsung diterapkan + tanda × + Clear All berhitung) */
  function buildFilters() {
    if (!filtersWrap) return;
    filtersWrap.innerHTML = '';

    for (var i = 0; i < KATEGORI.length; i++) {
      var cat = KATEGORI[i];
      var pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'filter-pill';
      pill.setAttribute('data-filter', cat.id);
      pill.setAttribute('aria-pressed', 'false');
      pill.innerHTML =
        '<span>' + cat.label + '</span><span class="filter-pill__x" aria-hidden="true">&times;</span>';

      (function (catId, button) {
        button.addEventListener('click', function () {
          if (activeFilters.has(catId)) {
            activeFilters.delete(catId);
            button.setAttribute('aria-pressed', 'false');
          } else {
            activeFilters.add(catId);
            button.setAttribute('aria-pressed', 'true');
          }
          updateClearButton();
          layoutTiles({ animate: true });
        });
      })(cat.id, pill);

      filtersWrap.appendChild(pill);
    }

    var clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.id = 'katalog-clear-all';
    clearBtn.className = 'filter-clear';
    clearBtn.hidden = true;
    clearBtn.textContent = 'Clear All (0)';
    clearBtn.addEventListener('click', function () {
      activeFilters.clear();
      var pills = filtersWrap.querySelectorAll('.filter-pill');
      for (var p = 0; p < pills.length; p++) {
        pills[p].setAttribute('aria-pressed', 'false');
      }
      updateClearButton();
      layoutTiles({ animate: true });
    });
    filtersWrap.appendChild(clearBtn);
  }

  function updateClearButton() {
    var clearBtn = document.getElementById('katalog-clear-all');
    if (!clearBtn) return;
    var n = activeFilters.size;
    clearBtn.hidden = n === 0;
    clearBtn.textContent = 'Clear All (' + n + ')';
  }

  /* 8. Drawer Detail Kue + URL #kue/<slug> + History Back + Cold Link */
  function findKue(slug) {
    for (var i = 0; i < DATA.length; i++) {
      if (DATA[i].slug === slug) return DATA[i];
    }
    return null;
  }

  function parseSlugFromHash() {
    var hash = window.location.hash || '';
    var match = hash.match(/^#kue\/([a-z0-9-]+)$/i);
    return match ? match[1] : null;
  }

  function markSelectedTile(slug) {
    for (var key in tileMap) {
      if (Object.prototype.hasOwnProperty.call(tileMap, key)) {
        tileMap[key].classList.toggle('is-selected', key === slug);
      }
    }
  }

  function focusCameraOnTile(slug) {
    var tile = tileMap[slug];
    if (!tile || tile.hidden) return;
    var tileX = parseFloat(tile.style.left) || 0;
    var tileY = parseFloat(tile.style.top) || 0;
    var sw = stage.clientWidth;
    var sh = stage.clientHeight;
    /* Di desktop, arahkan tile ke sisi kanan drawer (sekitar 67% lebar panggung) */
    var targetScreenX = window.innerWidth > 768 ? sw * 0.67 : sw * 0.5;
    var targetScreenY = sh * 0.48;
    var bounded = clampTarget(
      targetScreenX - tileX * cam.tScale,
      targetScreenY - tileY * cam.tScale,
      cam.tScale
    );
    cam.tx = bounded.x;
    cam.ty = bounded.y;
    cam.vx = 0;
    cam.vy = 0;
    if (prefersReduced) {
      cam.x = cam.tx;
      cam.y = cam.ty;
      applyFieldTransform();
    }
  }

  function replayDrawerContentAnimation() {
    if (!drawerBody || prefersReduced) return;
    drawerBody.classList.remove('is-animating');
    void drawerBody.offsetWidth;
    drawerBody.classList.add('is-animating');
  }

  function openDrawer(slug, pushHistory) {
    var kue = findKue(slug);
    if (!kue || !drawer || !drawerBackdrop) return;

    activeSlug = kue.slug;
    drawerImg.src = kue.foto;
    drawerImg.alt = 'Foto ' + kue.nama + ' khas Kampung Kue';
    drawerTitle.textContent = kue.nama;
    drawerDesc.textContent = kue.deskripsi;

    drawerTags.innerHTML = '';
    for (var i = 0; i < kue.kategori.length; i++) {
      var tag = document.createElement('span');
      tag.className = 'kue-drawer__tag';
      tag.textContent = kategoriMap[kue.kategori[i]] || kue.kategori[i];
      drawerTags.appendChild(tag);
    }

    if (drawerCopyStatus) drawerCopyStatus.textContent = '';

    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    drawerBackdrop.classList.add('is-open');
    stage.classList.add('is-dimmed');
    markSelectedTile(kue.slug);
    focusCameraOnTile(kue.slug);
    replayDrawerContentAnimation();

    if (pushHistory) {
      var targetHash = '#kue/' + kue.slug;
      if (window.location.hash !== targetHash) {
        try {
          window.history.pushState({ kueSlug: kue.slug }, '', targetHash);
        } catch (err) {
          window.location.hash = targetHash;
        }
      }
    }

    if (drawerClose) drawerClose.focus();
  }

  function closeDrawer(updateHistory, returnFocus) {
    if (!drawer || !drawerBackdrop) return;
    var wasOpen = drawer.classList.contains('is-open');
    activeSlug = null;

    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    drawerBackdrop.classList.remove('is-open');
    stage.classList.remove('is-dimmed');
    markSelectedTile(null);

    if (updateHistory && wasOpen && parseSlugFromHash()) {
      try {
        var cleanUrl = window.location.pathname + window.location.search;
        window.history.pushState({ kueSlug: null }, '', cleanUrl);
      } catch (err) {
        window.location.hash = '';
      }
    }

    if (returnFocus && lastTriggerEl) {
      lastTriggerEl.focus();
    }
  }

  if (drawerClose) {
    drawerClose.addEventListener('click', function () {
      closeDrawer(true, true);
    });
  }

  if (drawerBackdrop) {
    drawerBackdrop.addEventListener('click', function () {
      closeDrawer(true, true);
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && drawer && drawer.classList.contains('is-open')) {
      closeDrawer(true, true);
    }
  });

  if (drawerCopyBtn) {
    drawerCopyBtn.addEventListener('click', function () {
      if (!activeSlug) return;
      var shareUrl =
        window.location.href.split('#')[0] + '#kue/' + activeSlug;
      var doCopy = window.KampungKueCopy || function () { return Promise.resolve(false); };
      doCopy(shareUrl).then(function (ok) {
        if (drawerCopyStatus) {
          drawerCopyStatus.textContent = ok
            ? 'Tautan kue disalin ke papan klip.'
            : 'Salin tautan dari bilah alamat browser.';
        }
      });
    });
  }

  /* Sinkronisasi tombol Back / Forward browser & perubahan hash */
  function syncDrawerWithURL() {
    var slug = parseSlugFromHash();
    if (slug && findKue(slug)) {
      if (activeSlug !== slug || !drawer.classList.contains('is-open')) {
        openDrawer(slug, false);
      }
    } else if (drawer && drawer.classList.contains('is-open')) {
      closeDrawer(false, false);
    }
  }

  window.addEventListener('popstate', syncDrawerWithURL);
  window.addEventListener('hashchange', syncDrawerWithURL);

  /* Resize handler lembut */
  var resizeTimer = null;
  window.addEventListener('resize', function () {
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      layoutTiles();
    }, 220);
  });

  /* Inisialisasi */
  buildTiles();
  buildFilters();
  updateZoomButtons();
  layoutTiles();
  window.requestAnimationFrame(tick);

  /* Tautan dingin (cold link) langsung membuka drawer */
  var initialSlug = parseSlugFromHash();
  if (initialSlug && findKue(initialSlug)) {
    openDrawer(initialSlug, false);
  }
})();
