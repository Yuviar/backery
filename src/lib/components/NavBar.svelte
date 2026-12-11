<script>
  import { page } from '$app/state';
  import { afterNavigate } from '$app/navigation';
  import { fade, fly } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';
  import { MAPS_URL } from '$lib/utils.js';

  const navItems = [
    { href: '/', label: 'Tentang Kami' },
    { href: '/atur-kunjungan', label: 'Atur Kunjungan' },
    { href: '/jenis-kue', label: 'Lihat Jenis Kue' },
    { href: '/galeri', label: 'Galeri' }
  ];

  let mobileOpen = $state(false);
  let toggleBtn = $state(null);
  let closeBtn = $state(null);

  function normalizePath(p) {
    if (!p || p === '/') return '/';
    return p.replace(/\/+$/, '');
  }

  let currentPath = $derived(normalizePath(page.url.pathname));

  function openMobileNav() {
    mobileOpen = true;
  }

  function closeMobileNav(returnFocus = false) {
    mobileOpen = false;
    if (returnFocus && toggleBtn) {
      queueMicrotask(() => toggleBtn?.focus());
    }
  }

  $effect(() => {
    if (typeof document === 'undefined') return;
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    if (mobileOpen && closeBtn) {
      closeBtn.focus();
    }
    return () => {
      document.body.style.overflow = '';
    };
  });

  afterNavigate(() => {
    mobileOpen = false;
  });

  function handleWindowKeydown(e) {
    if (e.key === 'Escape' && mobileOpen) {
      closeMobileNav(true);
    }
  }
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<div class="site-nav-wrap" data-persistent-nav>
  <nav class="site-nav" aria-label="Navigasi utama">
    <a class="site-nav__brand" href="/">Kampung Kue</a>

    <ul class="site-nav__links">
      {#each navItems as item (item.href)}
        <li>
          <a
            class="site-nav__link"
            href={item.href}
            aria-current={currentPath === item.href ? 'page' : undefined}
          >
            {item.label}
          </a>
        </li>
      {/each}
    </ul>

    <div class="site-nav__actions">
      <span class="site-nav__lang" title="Bahasa Indonesia" aria-label="Bahasa Indonesia">
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9.5" />
          <path d="M2.5 12h19M12 2.5a14 14 0 0 1 0 19M12 2.5a14 14 0 0 0 0 19" />
        </svg>
        ID
      </span>
      <a
        class="btn btn--pink site-nav__maps"
        href={MAPS_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        Buka di maps
      </a>
      <button
        bind:this={toggleBtn}
        class="site-nav__toggle"
        type="button"
        onclick={openMobileNav}
        aria-expanded={mobileOpen}
        aria-controls="mobile-nav-drawer"
        aria-label="Buka menu navigasi"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
    </div>
  </nav>
</div>

{#if mobileOpen}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="mobile-nav-backdrop"
    transition:fade={{ duration: 220 }}
    onclick={() => closeMobileNav(true)}
  ></div>

  <aside
    class="mobile-nav-drawer"
    id="mobile-nav-drawer"
    aria-label="Menu seluler"
    transition:fly={{ x: 320, duration: 280, easing: cubicOut, opacity: 1 }}
  >
    <div class="mobile-nav-drawer__top">
      <a class="site-nav__brand" href="/">Kampung Kue</a>
      <button
        bind:this={closeBtn}
        class="mobile-nav-drawer__close"
        type="button"
        onclick={() => closeMobileNav(true)}
        aria-label="Tutup menu"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>

    <ul class="mobile-nav-drawer__list">
      {#each navItems as item (item.href)}
        <li>
          <a
            class="mobile-nav-drawer__link"
            href={item.href}
            aria-current={currentPath === item.href ? 'page' : undefined}
          >
            {item.label}
          </a>
        </li>
      {/each}
    </ul>

    <div class="mobile-nav-drawer__foot">
      <a class="btn btn--pink" href={MAPS_URL} target="_blank" rel="noopener noreferrer">
        Buka di maps
      </a>
    </div>
  </aside>
{/if}
