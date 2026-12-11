<script>
  import '../app.css';
  import { fly } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';
  import NavBar from '$lib/components/NavBar.svelte';
  import Footer from '$lib/components/Footer.svelte';
  import { toastState } from '$lib/toast.svelte.js';

  let { children } = $props();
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
