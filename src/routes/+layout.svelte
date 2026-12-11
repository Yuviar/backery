<script>
  import '../app.css';
  import { onMount } from 'svelte';
  import { preloadCode } from '$app/navigation';
  import { fly } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';
  import NavBar from '$lib/components/NavBar.svelte';
  import Footer from '$lib/components/Footer.svelte';
  import { toastState } from '$lib/toast.svelte.js';

  let { children } = $props();

  /* Preload JS route lain di latar belakang agar klik menu navbar selalu instan tanpa buffering */
  onMount(() => {
    const timer = setTimeout(() => {
      preloadCode('/', '/jenis-kue', '/atur-kunjungan', '/galeri').catch(() => {});
    }, 350);
    return () => clearTimeout(timer);
  });
</script>

<a class="skip-link" href="#konten-utama">Langsung ke konten utama</a>

<NavBar />

{@render children()}

<Footer />

{#if toastState.visible}
  <div
    class="info-toast"
    role="status"
    aria-live="polite"
    transition:fly={{ y: 18, duration: 240, easing: cubicOut }}
  >
    {toastState.message}
  </div>
{/if}
