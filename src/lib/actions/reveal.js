/**
 * Aksi Svelte 5 untuk kemunculan section/kartu secara tenang, lambat, dan dua arah:
 * - Muncul saat masuk viewport (scroll ke bawah).
 * - Kembali tersembunyi saat keluar ke bawah viewport (scroll ke atas), lalu muncul lagi saat di-scroll ke bawah.
 * - Menggunakan double-rAF agar animasi selalu ter-play ulang saat berpindah halaman.
 */

export function reveal(node, options = {}) {
  if (typeof window === 'undefined') return {};

  const {
    enabled = true,
    y = 22,
    x = 0,
    delay = 0,
    duration = 760,
    threshold = 0.08,
    rootMargin = '0px 0px -36px 0px'
  } = options;

  if (!enabled) {
    return {};
  }

  const prefersReduced =
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  if (prefersReduced || typeof IntersectionObserver === 'undefined') {
    return {};
  }

  node.style.setProperty('--reveal-y', `${y}px`);
  node.style.setProperty('--reveal-x', `${x}px`);
  node.style.setProperty('--reveal-delay', `${delay}ms`);
  node.style.setProperty('--reveal-duration', `${duration}ms`);
  node.setAttribute('data-reveal', 'hidden');

  let observer = null;
  let raf1 = 0;
  let raf2 = 0;

  raf1 = window.requestAnimationFrame(() => {
    raf2 = window.requestAnimationFrame(() => {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              node.setAttribute('data-reveal', 'shown');
            } else if (entry.boundingClientRect.top > 0) {
              node.setAttribute('data-reveal', 'hidden');
            }
          }
        },
        { threshold, rootMargin }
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
