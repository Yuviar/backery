/**
 * Skrip Bersama Website Kampung Kue
 * - Satu momen masuk terorkestrasi untuk hero/header (aman tanpa JS)
 * - Navigasi mobile drawer aksesibel (Esc, backdrop, return focus)
 * - Toast informatif untuk tautan berita yang menunggu URL client
 * - Halaman Atur Kunjungan: Salin Alamat, Checklist Persiapan 0/5, dan panel ringkasan kunjungan
 */
(function () {
  'use strict';

  var prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 2. Utilitas Salin Teks (bekerja baik di HTTPS, headless, maupun file:// lokal) */
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard
        .writeText(text)
        .then(function () {
          return true;
        })
        .catch(function () {
          return fallbackCopy(text);
        });
    }
    return Promise.resolve(fallbackCopy(text));
  }

  window.KampungKueCopy = copyText;

  /* 3. Toast ringan untuk informasi non-blokir */
  var toastEl = null;
  var toastTimer = null;

  function showToast(message) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'info-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 3800);
  }

  window.KampungKueToast = showToast;

  /* 4. Navigasi Mobile Drawer */
  var navToggle = document.querySelector('[data-nav-toggle]');
  var navDrawer = document.getElementById('mobile-nav-drawer');
  var navBackdrop = document.getElementById('mobile-nav-backdrop');
  var navClose = document.querySelector('[data-nav-close]');

  function openMobileNav() {
    if (!navDrawer || !navBackdrop || !navToggle) return;
    navDrawer.classList.add('is-open');
    navBackdrop.classList.add('is-open');
    navDrawer.setAttribute('aria-hidden', 'false');
    navToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    if (navClose) navClose.focus();
  }

  function closeMobileNav(returnFocus) {
    if (!navDrawer || !navBackdrop || !navToggle) return;
    navDrawer.classList.remove('is-open');
    navBackdrop.classList.remove('is-open');
    navDrawer.setAttribute('aria-hidden', 'true');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (returnFocus) navToggle.focus();
  }

  if (navToggle && navDrawer && navBackdrop) {
    navToggle.addEventListener('click', openMobileNav);
    if (navClose) {
      navClose.addEventListener('click', function () {
        closeMobileNav(true);
      });
    }
    navBackdrop.addEventListener('click', function () {
      closeMobileNav(true);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navDrawer.classList.contains('is-open')) {
        closeMobileNav(true);
      }
    });
  }

  /* 5. Tombol "Selengkapnya" Kabar Warta (tautan berita menunggu daftar URL resmi client) */
  var pendingNewsBtns = document.querySelectorAll('[data-warta-pending]');
  for (var n = 0; n < pendingNewsBtns.length; n++) {
    pendingNewsBtns[n].addEventListener('click', function (e) {
      e.preventDefault();
      var title = this.getAttribute('data-warta-title') || 'berita ini';
      showToast('Tautan artikel lengkap untuk "' + title + '" sedang menunggu URL resmi dari pengelola Kampung Kue.');
    });
  }

  /* 6. Halaman Atur Kunjungan: Salin Alamat, Checklist 0/5, dan Panel Ringkasan */
  var copyAddressBtn = document.getElementById('btn-salin-alamat');
  var copyAddressFeedback = document.getElementById('salin-alamat-feedback');
  var ALAMAT_RESMI = 'Jl. Rungkut Lor Gg. II No.1, Kali Rungkut, Kec. Rungkut, Surabaya 60293';

  if (copyAddressBtn) {
    copyAddressBtn.addEventListener('click', function () {
      copyText(ALAMAT_RESMI).then(function (ok) {
        if (copyAddressFeedback) {
          copyAddressFeedback.textContent = ok
            ? 'Alamat disalin ke papan klip.'
            : 'Gagal menyalin otomatis. Silakan salin teks alamat di atas.';
        }
        copyAddressBtn.textContent = ok ? 'Alamat Disalin' : 'Salin Alamat';
        window.setTimeout(function () {
          copyAddressBtn.textContent = 'Salin Alamat';
        }, 2400);
      });
    });
  }

  var checklistInputs = document.querySelectorAll('[data-visit-check]');
  var checklistCountEl = document.getElementById('checklist-count');
  var STORAGE_KEY = 'kampungkue_visit_checklist_v1';

  function updateChecklistUI() {
    if (!checklistInputs.length || !checklistCountEl) return;
    var done = 0;
    var state = {};
    for (var i = 0; i < checklistInputs.length; i++) {
      var input = checklistInputs[i];
      var row = input.closest('.step-row');
      if (input.checked) {
        done++;
        if (row) row.classList.add('is-checked');
      } else {
        if (row) row.classList.remove('is-checked');
      }
      state[input.id] = input.checked;
    }
    checklistCountEl.textContent = done + '/' + checklistInputs.length + ' selesai';
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      /* abaikan bila storage dibatasi */
    }
    refreshVisitSummaryText();
  }

  if (checklistInputs.length) {
    try {
      var saved = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) || '{}');
      for (var j = 0; j < checklistInputs.length; j++) {
        if (saved[checklistInputs[j].id]) {
          checklistInputs[j].checked = true;
        }
      }
    } catch (e) {
      /* abaikan */
    }
    for (var k = 0; k < checklistInputs.length; k++) {
      checklistInputs[k].addEventListener('change', updateChecklistUI);
    }
    updateChecklistUI();
  }

  /* Panel Ringkasan Kunjungan (tidak pura-pura terkirim ke server) */
  var summaryBox = document.getElementById('visit-summary-box');
  var summaryTitle = document.getElementById('visit-summary-title');
  var summaryNote = document.getElementById('visit-summary-note');
  var summaryPre = document.getElementById('visit-summary-pre');
  var btnFormKunjungan = document.getElementById('btn-isi-form');
  var btnHubungiKetua = document.getElementById('btn-hubungi-ketua');
  var btnSalinRingkasan = document.getElementById('btn-salin-ringkasan');
  var btnTutupRingkasan = document.getElementById('btn-tutup-ringkasan');
  var summaryFeedback = document.getElementById('visit-summary-feedback');

  function buildVisitSummaryText() {
    var lines = [
      'Rencana Kunjungan Terencana — Kampung Kue Rungkut',
      'Alamat: ' + ALAMAT_RESMI,
      'Jam Operasional: Senin-Minggu, 03.30-09.30',
      '',
      'Status Checklist Persiapan:',
    ];
    for (var i = 0; i < checklistInputs.length; i++) {
      var cb = checklistInputs[i];
      var mark = cb.checked ? '[x]' : '[ ]';
      var stepTitle = cb.getAttribute('data-step-title') || cb.id;
      lines.push(mark + ' ' + stepTitle);
    }
    lines.push('');
    lines.push('Nama Instansi / Komunitas: (isi sebelum dikirim)');
    lines.push('Rencana Tanggal & Jumlah Peserta: (isi sebelum dikirim)');
    lines.push('Agenda Kegiatan: (Cooking Class / Wisata Edukasi / Studi Banding)');
    return lines.join('\n');
  }

  function refreshVisitSummaryText() {
    if (summaryPre) {
      summaryPre.textContent = buildVisitSummaryText();
    }
  }

  function openVisitSummary(mode) {
    if (!summaryBox) return;
    refreshVisitSummaryText();
    if (mode === 'form') {
      summaryTitle.textContent = 'Ringkasan Persiapan Form Kunjungan';
      summaryNote.textContent =
        'Tautan formulir daring resmi sedang menunggu konfirmasi pengelola Kampung Kue, sehingga halaman ini tidak mengirim data ke server. Salin ringkasan berikut untuk dibawa atau dikirim saat mendaftar ke Sekretariat Paguyuban Kampung Kue.';
    } else {
      summaryTitle.textContent = 'Kontak Ketua Paguyuban Kampung Kue';
      summaryNote.textContent =
        'Nomor WhatsApp resmi Ketua Paguyuban sedang menunggu konfirmasi dari pengelola. Sementara ini Anda dapat mengunjungi langsung Sekretariat Paguyuban di Jl. Rungkut Lor Gg. II No.1 pada jam operasional atau mengirim pesan melalui @kampung_kueku. Salin draf pesan di bawah ini bila diperlukan.';
    }
    summaryBox.hidden = false;
    if (summaryFeedback) summaryFeedback.textContent = '';
    summaryBox.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' });
  }

  if (btnFormKunjungan) {
    btnFormKunjungan.addEventListener('click', function () {
      openVisitSummary('form');
    });
  }
  if (btnHubungiKetua) {
    btnHubungiKetua.addEventListener('click', function () {
      openVisitSummary('ketua');
    });
  }
  if (btnTutupRingkasan && summaryBox) {
    btnTutupRingkasan.addEventListener('click', function () {
      summaryBox.hidden = true;
    });
  }
  if (btnSalinRingkasan && summaryPre) {
    btnSalinRingkasan.addEventListener('click', function () {
      copyText(summaryPre.textContent).then(function (ok) {
        if (summaryFeedback) {
          summaryFeedback.textContent = ok
            ? 'Ringkasan kunjungan disalin ke papan klip.'
            : 'Gagal menyalin otomatis. Silakan blok teks di atas dan salin manual.';
        }
      });
    });
  }
})();
