/**
 * Aksi Svelte 5 untuk kemunculan section/kartu secara tenang, lambat, dan satu kali (once).
 * - Satu pemilik animasi per elemen.
 * - Tanpa menyembunyikan konten saat SSR/prerender atau bila JS/IntersectionObserver tidak berjalan.
 * - Menghormati prefers-reduced-motion.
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

  /* Jika elemen sudah berada di atas atau sebagian besar sudah di dalam viewport, langsung tampil */
  const rect = node.getBoundingClientRect();
  if (rect.top < window.innerHeight * 0.92) {
    return {};
  }

  node.style.setProperty('--reveal-y', `${y}px`);
  node.style.setProperty('--reveal-x', `${x}px`);
  node.style.setProperty('--reveal-delay', `${delay}ms`);
  node.style.setProperty('--reveal-duration', `${duration}ms`);
  node.setAttribute('data-reveal', 'hidden');

  let revealed = false;

  function show() {
    if (revealed) return;
    revealed = true;
    node.setAttribute('data-reveal', 'shown');
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
          show();
          observer.unobserve(node);
          break;
        }
      }
    },
    { threshold, rootMargin }
  );

  observer.observe(node);

  return {
    destroy() {
      observer.disconnect();
    }
  };
}
