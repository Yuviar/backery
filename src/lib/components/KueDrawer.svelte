<script>
  import { fade, fly, scale } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';
  import { KATEGORI_LABEL_MAP } from '$lib/data-kue.js';
  import { copyText } from '$lib/utils.js';

  let { kue = null, onclose } = $props();

  let closeBtn = $state(null);
  let copyStatus = $state('');

  /* Kata kunci ber-highlight hijau per kue seperti deskripsi Onde-Onde di Comp 1_2 (0:30–0:44) */
  const HIGHLIGHT_KEYWORDS = {
    'onde-onde': ['biji wijen', 'kacang hijau manis', 'renyah', 'kenyal'],
    'kue-apem': ['tepung beras dan santan', 'empuk', 'daun pandan'],
    pastel: ['berkulit renyah', 'tumisan sayuran dan bihun', 'gurih'],
    'kue-cung-cung': ['kerucut gulung', 'krim vla manis'],
    nagasari: ['pisang manis', 'daun pisang'],
    'kue-tok': ['tepung ketan', 'kacang hijau halus'],
    'lumpia-1': ['berlapis', 'rempah hangat'],
    klepon: ['beraroma pandan', 'gula merah', 'kelapa parut'],
    'putu-ayu': ['bernuansa pandan', 'kelapa parut gurih'],
    'dadar-gulung': ['unti kelapa parut manis', 'lembut dan legit'],
    'kue-lumpur': ['santan dan kentang', 'kismis'],
    lemper: ['beras ketan kukus', 'daun pisang'],
    'kue-wajik': ['gula merah dan santan', 'legit'],
    carabinang: ['berserat lembut', 'santan manis'],
    risol: ['sayuran atau ragout', 'tepung panir'],
    'tahu-isi': ['adonan renyah', 'tumisan sayuran segar'],
    donat: ['empuk', 'meses cokelat'],
    'pie-susu': ['vla susu panggang', 'buah tangan'],
    'lumpia-2': ['kulit tipis renyah', 'sayuran dan rebung'],
    cucur: ['tepung beras dan gula merah', 'berserat renyah'],
    'bolu-kukus': ['mekar', 'ringan yang lembut']
  };

  function segmentDescription(slug, text) {
    const terms = HIGHLIGHT_KEYWORDS[slug];
    if (!terms || terms.length === 0) return [{ text, highlight: false }];
    const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
    return text
      .split(regex)
      .filter((part) => part.length > 0)
      .map((part) => ({
        text: part,
        highlight: terms.some((t) => t.toLowerCase() === part.toLowerCase())
      }));
  }

  let descSegments = $derived(kue ? segmentDescription(kue.slug, kue.deskripsi) : []);

  $effect(() => {
    if (kue) {
      copyStatus = '';
      queueMicrotask(() => closeBtn?.focus());
    }
  });

  async function handleCopyLink() {
    if (!kue || typeof window === 'undefined') return;
    const shareUrl = `${window.location.origin}/jenis-kue#kue/${kue.slug}`;
    const ok = await copyText(shareUrl);
    copyStatus = ok
      ? 'Tautan kue disalin ke papan klip.'
      : 'Salin tautan dari bilah alamat browser.';
  }

  function handleKeydown(e) {
    if (e.key === 'Escape' && kue) {
      onclose?.();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#if kue}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="kue-drawer-backdrop"
    transition:fade={{ duration: 240 }}
    onclick={() => onclose?.()}
  ></div>

  <div
    class="kue-drawer"
    id="kue-drawer"
    role="dialog"
    aria-modal="true"
    aria-labelledby="kue-drawer-title"
    transition:fly={{ x: -460, duration: 380, easing: cubicOut, opacity: 1 }}
  >
    <!-- Bingkai aksen doodle hijau seperti panel Onde-Onde di Comp 1_2 (0:28–0:44) -->
    <img
      class="kue-drawer__doodle kue-drawer__doodle--top"
      src="/img/doodle-hijau.webp"
      alt=""
      aria-hidden="true"
    />
    <img
      class="kue-drawer__doodle kue-drawer__doodle--bottom"
      src="/img/doodle-hijau.webp"
      alt=""
      aria-hidden="true"
    />

    <div class="kue-drawer__head">
      <span class="kue-drawer__label">Detail Kue</span>
      <button
        bind:this={closeBtn}
        class="kue-drawer__close"
        id="kue-drawer-close"
        type="button"
        aria-label="Tutup detail kue"
        onclick={() => onclose?.()}
      >
        &times;
      </button>
    </div>

    {#key kue.slug}
      <div class="kue-drawer__body">
        <div class="kue-drawer__stage">
          <img
            class="kue-drawer__img"
            id="kue-drawer-img"
            src={kue.foto}
            alt="Foto {kue.nama} khas Kampung Kue"
            in:scale={{ start: 0.84, duration: 360, easing: cubicOut }}
          />
        </div>

        <div
          class="kue-drawer__tags"
          id="kue-drawer-tags"
          in:fly={{ y: 10, duration: 280, delay: 40, easing: cubicOut }}
        >
          {#each kue.kategori as kat (kat)}
            <span class="kue-drawer__tag">{KATEGORI_LABEL_MAP[kat] ?? kat}</span>
          {/each}
        </div>

        <h2
          class="kue-drawer__title"
          id="kue-drawer-title"
          in:fly={{ y: 12, duration: 300, delay: 75, easing: cubicOut }}
        >
          {kue.nama}
        </h2>

        <p
          class="kue-drawer__desc"
          id="kue-drawer-desc"
          in:fly={{ y: 12, duration: 300, delay: 110, easing: cubicOut }}
        >{#each descSegments as seg}{#if seg.highlight}<mark class="kue-highlight">{seg.text}</mark>{:else}{seg.text}{/if}{/each}</p>

        <p
          class="kue-drawer__price-note"
          in:fly={{ y: 12, duration: 300, delay: 145, easing: cubicOut }}
        >
          Jajanan di sentra Kampung Kue tersedia dengan harga mulai Rp1.500; ketersediaan harian mengikuti jadwal produksi masing-masing ibu produsen.
        </p>

        <div
          class="kue-drawer__actions"
          in:fly={{ y: 12, duration: 300, delay: 180, easing: cubicOut }}
        >
          <button
            class="btn btn--hijau"
            id="kue-drawer-copy"
            type="button"
            onclick={handleCopyLink}
          >
            Salin Tautan Kue
          </button>
          <a class="btn btn--kuning" href="/atur-kunjungan">Kunjungi Kampung Kue</a>
        </div>

        <p class="kue-drawer__copy-status" id="kue-drawer-copy-status" role="status" aria-live="polite">
          {copyStatus}
        </p>
      </div>
    {/key}
  </div>
{/if}
