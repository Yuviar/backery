<script>
  import { onMount } from 'svelte';
  import { slide } from 'svelte/transition';
  import PageHero from '$lib/components/PageHero.svelte';
  import DomeShoulder from '$lib/components/DomeShoulder.svelte';
  import { reveal } from '$lib/actions/reveal.js';
  import { ALAMAT_RESMI, MAPS_URL, copyText } from '$lib/utils.js';

  const STORAGE_KEY = 'kampungkue_visit_checklist_v1';

  /* Urutan 01–05 mengikuti persis design client fix design web-10.svg & Comp 1 terbaru 1:06–1:18 */
  const steps = [
    {
      num: '01',
      id: 'check-step-1',
      title: 'Follow Akun Medsos Kampung Kue',
      summaryLabel: '01 Follow Akun Medsos Kampung Kue',
      socials: true,
      odd: true
    },
    {
      num: '02',
      id: 'check-step-2',
      title: 'Datang Langsung ke Kampung Kue',
      summaryLabel: '02 Datang Langsung ke Kampung Kue (surat ke Ketua Paguyuban & form kegiatan)',
      odd: false
    },
    {
      num: '03',
      id: 'check-step-3',
      title: 'Mengajukan Surat ke Camat',
      summaryLabel: '03 Mengajukan Surat ke Camat Rungkut',
      odd: true
    },
    {
      num: '04',
      id: 'check-step-4',
      title: 'Pelaksanaan Kegiatan',
      summaryLabel: '04 Pelaksanaan Kegiatan sesuai jadwal',
      odd: false
    },
    {
      num: '05',
      id: 'check-step-5',
      title: 'Dokumentasi & Publikasi',
      summaryLabel: '05 Dokumentasi & Publikasi di media sosial Kampung Kue',
      odd: true
    }
  ];

  let checkedMap = $state({
    'check-step-1': false,
    'check-step-2': false,
    'check-step-3': false,
    'check-step-4': false,
    'check-step-5': false
  });

  let completedCount = $derived(Object.values(checkedMap).filter(Boolean).length);

  let copyAddressBtnText = $state('Salin Alamat');
  let copyAddressFeedback = $state('');

  let summaryMode = $state(null); /* null | 'form' | 'ketua' */
  let summaryFeedback = $state('');

  let summaryText = $derived.by(() => {
    const lines = [
      'Rencana Kunjungan Terencana — Kampung Kue Rungkut',
      `Alamat: ${ALAMAT_RESMI}`,
      'Jam Operasional: Senin-Minggu, 03.30-09.30',
      '',
      'Status Checklist Persiapan:'
    ];
    for (const s of steps) {
      lines.push(`${checkedMap[s.id] ? '[x]' : '[ ]'} ${s.summaryLabel}`);
    }
    lines.push('');
    lines.push('Nama Instansi / Komunitas: (isi sebelum dikirim)');
    lines.push('Rencana Tanggal & Jumlah Peserta: (isi sebelum dikirim)');
    lines.push('Agenda Kegiatan: (Cooking Class / Wisata Edukasi / Studi Banding)');
    return lines.join('\n');
  });

  onMount(() => {
    try {
      const saved = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) || '{}');
      for (const s of steps) {
        if (typeof saved[s.id] === 'boolean') {
          checkedMap[s.id] = saved[s.id];
        }
      }
    } catch {
      /* abaikan bila storage dibatasi */
    }
  });

  function persistChecklist() {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(checkedMap));
    } catch {
      /* abaikan */
    }
  }

  async function handleCopyAddress() {
    const ok = await copyText(ALAMAT_RESMI);
    copyAddressFeedback = ok
      ? 'Alamat disalin ke papan klip.'
      : 'Gagal menyalin otomatis. Silakan salin teks alamat di atas.';
    copyAddressBtnText = ok ? 'Alamat Disalin' : 'Salin Alamat';
    setTimeout(() => {
      copyAddressBtnText = 'Salin Alamat';
    }, 2400);
  }

  function openSummary(mode) {
    summaryMode = mode;
    summaryFeedback = '';
  }

  async function handleCopySummary() {
    const ok = await copyText(summaryText);
    summaryFeedback = ok
      ? 'Ringkasan kunjungan disalin ke papan klip.'
      : 'Gagal menyalin otomatis. Silakan blok teks di atas dan salin manual.';
  }
</script>

<svelte:head>
  <title>Atur Kunjungan — Kampung Kue Rungkut, Surabaya</title>
  <meta
    name="description"
    content="Panduan kunjungan umum dan 5 tahapan resmi kunjungan terencana ke Kampung Kue Jl. Rungkut Lor Gg. II No.1, Surabaya."
  />
</svelte:head>

<!-- Transisi disc putih naik-mengembang dari Comp 1_2 & Comp 1 terbaru 0:48–0:50 -->
<PageHero title="Atur Kunjungan" discWipe={false} floatDoodles={true} />

<main id="konten-utama" class="rounded-sheet-bottom">
  <div class="dome-section rounded-sheet-bottom__inner">
    <DomeShoulder color="#DCE9FC" />
    <img class="side-doodle side-doodle--tl doodle-drift-slow" src="/img/doodle-hijau.webp" alt="" loading="lazy" aria-hidden="true" />
    <img class="side-doodle side-doodle--tr doodle-drift-slow-alt" src="/img/doodle-hijau.webp" alt="" loading="lazy" aria-hidden="true" />
    <img class="side-doodle side-doodle--ml doodle-drift-slow" src="/img/doodle-hijau.webp" alt="" loading="lazy" aria-hidden="true" />
    <img class="side-doodle side-doodle--mr doodle-drift-slow-alt" src="/img/doodle-hijau.webp" alt="" loading="lazy" aria-hidden="true" />

    <div class="container">
      <!-- Heading: "Ikuti 5 tahapan" italic pink (Comp 1 terbaru 0:50–0:52) -->
      <section class="visit-intro" aria-label="Pengantar panduan kunjungan" use:reveal={{ y: 20, duration: 760 }}>
        <p class="visit-intro__lead">
          <span class="visit-intro__accent">Ikuti 5 tahapan</span> resmi di bawah ini untuk kunjungan terencana.
        </p>
      </section>

      <!-- Dua kartu info masuk berurutan (Comp 1 terbaru 0:52–0:58) -->
      <section class="visit-overview" id="alamat-lokasi" aria-label="Alur pagi, alamat, dan jam operasional">
        <div class="visit-panel" use:reveal={{ y: 24, delay: 0, duration: 760 }}>
          <h2 class="sr-only">Alur Aktivitas Pagi</h2>
          <ul class="morning-list">
            <li>
              <span class="morning-list__time">03.30</span>
              <p class="morning-list__desc">Jam buka, ramai pengulak</p>
            </li>
            <li>
              <span class="morning-list__time">06.00</span>
              <p class="morning-list__desc">Jam ramai bagi pengunjung luar, mahasiswa atau keluarga</p>
            </li>
            <li>
              <span class="morning-list__time">09.00</span>
              <p class="morning-list__desc">Mulai sepi dan persiapan tutup</p>
            </li>
          </ul>
        </div>

        <div class="visit-overview__divider" aria-hidden="true"></div>

        <div class="visit-panel" use:reveal={{ y: 24, delay: 180, duration: 760 }}>
          <div>
            <h2 class="visit-panel__heading">Alamat</h2>
            <p class="visit-panel__text">{ALAMAT_RESMI}</p>
          </div>

          <div>
            <h2 class="visit-panel__heading">Jam Operasional</h2>
            <p class="visit-panel__text">Senin-Minggu, 03.30-09.30</p>
          </div>

          <div class="visit-panel__actions">
            <button
              class="btn btn--outline-hijau"
              id="btn-salin-alamat"
              type="button"
              onclick={handleCopyAddress}
            >
              {copyAddressBtnText}
            </button>
            <a
              class="btn btn--hijau"
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Buka Maps
            </a>
          </div>
          <p class="copy-feedback" id="salin-alamat-feedback" role="status" aria-live="polite">
            {copyAddressFeedback}
          </p>
        </div>
      </section>

      <!-- Banner Informasi Pengunjung Umum (Comp 1 terbaru 0:58–1:00) -->
      <section class="public-banner" aria-labelledby="judul-pengunjung-umum" use:reveal={{ y: 22, duration: 780 }}>
        <div class="public-banner__icon" aria-hidden="true">
          <svg
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M6 8h12l-1 12H7L6 8z" />
            <path d="M9 8V6a3 3 0 0 1 6 0v2" />
          </svg>
        </div>
        <div>
          <span class="public-banner__badge">Informasi Pengunjung Umum</span>
          <h2 class="public-banner__title" id="judul-pengunjung-umum">
            Hanya ingin jalan - jalan atau jajan kue? Tidak perlu izin!
          </h2>
          <p class="public-banner__text">
            Tidak perlu izin. Datang saja pada jam aktivitas. Minta izin sebelum memotret orang yang sedang bekerja. Orang orang akan menyambut dengan ramah
          </p>
        </div>
      </section>
    </div>

    <!-- Strip Daun Pisang dengan 5 Foto Kue Cut-out (sama dengan Tentang Kami) -->
    <div class="banana-strip" aria-label="Ragam jajanan tradisional Kampung Kue di atas daun pisang">
      <div class="banana-strip__band">
        <div class="banana-strip__kue-row">
          <img class="banana-strip__kue banana-strip__kue--top" src="/img/kue/kue-apem.webp" alt="Kue Apem tradisional" loading="lazy" />
          <img class="banana-strip__kue banana-strip__kue--bottom" src="/img/kue/onde-onde.webp" alt="Onde-Onde wijen" loading="lazy" />
          <img class="banana-strip__kue banana-strip__kue--top-wide" src="/img/kue/nagasari.webp" alt="Nagasari bungkus daun pisang" loading="lazy" />
          <img class="banana-strip__kue banana-strip__kue--bottom" src="/img/kue/kue-tok.webp" alt="Kue Tok merah" loading="lazy" />
          <img class="banana-strip__kue banana-strip__kue--top-wide" src="/img/kue/pastel.webp" alt="Pastel goreng isi sayur" loading="lazy" />
        </div>
      </div>
    </div>

    <div class="container">
      <!-- Alur Proses Berkegiatan 01–05: masuk satu-satu saat di-scroll (Comp 1 terbaru 1:06–1:18) -->
      <section class="steps-section" aria-labelledby="judul-alur">
        <header class="steps-header" use:reveal={{ y: 20, duration: 760 }}>
          <p class="steps-header__kicker">Informasi Kunjungan Terencana</p>
          <h2 class="steps-header__title" id="judul-alur">Alur Proses Berkegiatan</h2>
          <div class="checklist-pill" aria-live="polite">
            <span>Checklist Persiapan :</span>
            <span class="checklist-pill__count" id="checklist-count">
              {completedCount}/{steps.length} selesai
            </span>
          </div>
        </header>

        <div class="steps-track">
          <ol class="steps-list">
            {#each steps as step (step.id)}
              <li
                class="step-row"
                class:step-row--odd={step.odd}
                class:step-row--even={!step.odd}
                class:is-checked={checkedMap[step.id]}
                use:reveal={{ y: 26, duration: 780 }}
              >
                <div class="step-row__num-col">
                  <span class="step-row__num">{step.num}</span>
                </div>
                <span class="step-row__dot" aria-hidden="true"></span>
                <div class="step-row__body-col">
                  <h3 class="step-row__title">{step.title}</h3>

                  {#if step.num === '01'}
                    <p class="step-row__desc">
                      Ikuti akun resmi kami untuk pembaruan informasi kegiatan sentra:
                    </p>
                    <div class="step-row__socials">
                      <span class="social-chip social-chip--ig">@kampung_kueku</span>
                      <span class="social-chip social-chip--fb">kampoeng Kueku</span>
                    </div>
                  {:else if step.num === '02'}
                    <p class="step-row__desc">
                      Mengajukan surat resmi yang ditujukan kepada <strong>Ketua Paguyuban Kampung Kue</strong>, mengisi form kegiatan, dan mendiskusikan bentuk kegiatannya.
                    </p>
                  {:else if step.num === '03'}
                    <p class="step-row__desc">
                      Mengajukan surat resmi pemberitahuan atau permohonan izin kegiatan yang ditujukan kepada <strong>Camat Rungkut</strong>.
                    </p>
                  {:else if step.num === '04'}
                    <p class="step-row__desc">
                      Menjalankan agenda kunjungan sesuai jadwal dan kesepakatan bersama paguyuban.
                    </p>
                  {:else if step.num === '05'}
                    <p class="step-row__desc">
                      Menyampaikan dokumentasi kegiatan dan mengunggahnya di media sosial Kampung Kue.
                    </p>
                  {/if}

                  <label class="step-check" for={step.id}>
                    <input
                      type="checkbox"
                      id={step.id}
                      bind:checked={checkedMap[step.id]}
                      onchange={persistChecklist}
                    />
                    <span>Tandai langkah ini selesai</span>
                  </label>
                </div>
              </li>
            {/each}
          </ol>
        </div>
      </section>

      <!-- Kotak CTA Biru (Comp 1 terbaru 1:18–1:20 & fix design web-10.svg) -->
      <section class="visit-cta" id="kontak-paguyuban" aria-labelledby="judul-cta-kunjungan" use:reveal={{ y: 26, duration: 800 }}>
        <h2 class="visit-cta__title" id="judul-cta-kunjungan">Siap Mengajukan Kunjungan Kegiatan?</h2>
        <p class="visit-cta__desc">
          Lengkapi formulir pendaftaran kegiatan terlebih dahulu sebelum menyerahkan surat resmi ke Sekretariat Paguyuban Kampung Kue.
        </p>
        <div class="visit-cta__actions">
          <!-- Tujuan URL form & nomor WA Ketua Paguyuban menunggu konfirmasi client (prd.md §4.3 & §8.5) -->
          <button class="btn btn--pink" id="btn-isi-form" type="button" onclick={() => openSummary('form')}>
            Isi Form Kunjungan
          </button>
          <button
            class="btn btn--putih-pink"
            id="btn-hubungi-ketua"
            type="button"
            onclick={() => openSummary('ketua')}
          >
            Hubungi Ketua Paguyuban
          </button>
        </div>

        {#if summaryMode}
          <div class="visit-summary-box" id="visit-summary-box" transition:slide={{ duration: 240 }}>
            <h3 class="visit-summary-box__title" id="visit-summary-title">
              {summaryMode === 'form'
                ? 'Ringkasan Persiapan Form Kunjungan'
                : 'Kontak Ketua Paguyuban Kampung Kue'}
            </h3>
            <p class="visit-summary-box__note">
              {#if summaryMode === 'form'}
                Tautan formulir daring resmi sedang menunggu konfirmasi pengelola Kampung Kue, sehingga halaman ini tidak mengirim data ke server. Salin ringkasan berikut untuk dibawa atau dikirim saat mendaftar ke Sekretariat Paguyuban Kampung Kue.
              {:else}
                Nomor WhatsApp resmi Ketua Paguyuban sedang menunggu konfirmasi dari pengelola. Sementara ini Anda dapat mengunjungi langsung Sekretariat Paguyuban di Jl. Rungkut Lor Gg. II No.1 pada jam operasional atau mengirim pesan melalui @kampung_kueku. Salin draf pesan di bawah ini bila diperlukan.
              {/if}
            </p>
            <pre class="visit-summary-box__pre" id="visit-summary-pre">{summaryText}</pre>
            <div class="visit-summary-box__actions">
              <button
                class="btn btn--hijau"
                id="btn-salin-ringkasan"
                type="button"
                onclick={handleCopySummary}
              >
                Salin Ringkasan Kunjungan
              </button>
              <button
                class="btn btn--outline-hijau"
                id="btn-tutup-ringkasan"
                type="button"
                onclick={() => (summaryMode = null)}
              >
                Tutup
              </button>
            </div>
            <p class="copy-feedback" id="visit-summary-feedback" role="status" aria-live="polite">
              {summaryFeedback}
            </p>
          </div>
        {/if}
      </section>
    </div>
  </div>
</main>
