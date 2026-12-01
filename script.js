/**
 * Naka Weding — Digital Wedding Invitation (Nadia & Raka)
 * Vanilla ES6+ JavaScript (Zero Framework Dependencies)
 */

'use strict';

/* ==========================================================================
   1. CENTRALIZED CONFIGURATION
   ========================================================================== */
const WEDDING_CONFIG = {
  siteName: 'Naka Weding',
  coupleShortName: 'Nadia & Raka',
  weddingDateISO: '2027-04-24T08:00:00+07:00',
  storageKey: 'naka_weding_rsvp_v1',

  events: {
    akad: {
      title: 'Akad Nikah — Nadia & Raka',
      // 08:00 - 10:00 WIB (UTC+7 => 01:00 - 03:00 UTC)
      startUTC: '20270424T010000Z',
      endUTC: '20270424T030000Z',
      location:
        'Glass House, Plataran Menteng, Jl. HOS. Cokroaminoto No. 42, Menteng, Jakarta Pusat 10350',
      description:
        'Akad Nikah Nadia Larasati, S.Ars. & Raka Pradipta, S.T. Mohon kehadiran Bapak/Ibu/Saudara/i tepat waktu.',
      filename: 'akad-nikah-nadia-raka.ics',
    },
    resepsi: {
      title: 'Resepsi Pernikahan — Nadia & Raka',
      // 11:00 - 14:00 WIB (UTC+7 => 04:00 - 07:00 UTC)
      startUTC: '20270424T040000Z',
      endUTC: '20270424T070000Z',
      location:
        'Ballroom Utama, Plataran Menteng, Jl. HOS. Cokroaminoto No. 42, Menteng, Jakarta Pusat 10350',
      description:
        'Resepsi Pernikahan Nadia Larasati, S.Ars. & Raka Pradipta, S.T. Kehadiran dan doa restu Anda merupakan kebahagiaan bagi kami.',
      filename: 'resepsi-nadia-raka.ics',
    },
  },

  gallery: [
    {
      src: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1400&q=85',
      caption: 'Langkah sore hari di sela persiapan hari bahagia.',
    },
    {
      src: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1400&q=85',
      caption: 'Janji yang terikat dalam kesederhanaan dan ketulusan.',
    },
    {
      src: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1400&q=85',
      caption: 'Potret kebersamaan menjelang babak kehidupan baru.',
    },
    {
      src: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1400&q=85',
      caption: 'Tawa hangat yang selalu menjadi rumah.',
    },
    {
      src: 'https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=1400&q=85',
      caption: 'Rangkaian bunga putih sebagai simbol niat yang bersih.',
    },
    {
      src: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1400&q=85',
      caption: 'Menatap masa depan bersama dalam teduhnya senja.',
    },
  ],

  initialWishes: [
    {
      id: 'seed-1',
      name: 'Keluarga Besar Ardiansyah',
      attendance: 'Hadir',
      guests: 2,
      message:
        'Selamat menempuh hidup baru untuk Nadia dan Raka. Semoga menjadi keluarga yang sakinah, mawaddah, warahmah, serta senantiasa diberkahi kebahagiaan.',
      createdAt: 'Baru saja',
    },
    {
      id: 'seed-2',
      name: 'Clara Maharani',
      attendance: 'Hadir',
      guests: 1,
      message:
        'Turut berbahagia untuk kalian berdua! Semoga setiap langkah ke depan selalu dipenuhi rasa syukur dan saling menguatkan.',
      createdAt: '1 jam lalu',
    },
    {
      id: 'seed-3',
      name: 'Dimas Pratama & Pasangan',
      attendance: 'Masih Ragu',
      guests: 2,
      message:
        'Selamat atas pernikahannya Raka & Nadia. Mohon maaf masih menyesuaikan jadwal dinas luar kota, namun doa terbaik kami selalu menyertai kalian.',
      createdAt: 'Kemarin',
    },
  ],
};

/* ==========================================================================
   2. URL PARAMETER (?to=) PARSER — SAFE SANITIZATION VIA .textContent
   ========================================================================== */
function getSanitizedGuestFromURL() {
  const params = new URLSearchParams(window.location.search);
  const rawParam = params.get('to');

  if (!rawParam) {
    return { displayName: 'Tamu Undangan', hasCustomGuest: false };
  }

  let decoded = rawParam;
  try {
    // Handle cases where input may have been double percent-encoded
    decoded = decodeURIComponent(rawParam.replace(/\+/g, ' '));
  } catch {
    decoded = rawParam;
  }

  // Collapse whitespace and trim control characters
  const cleaned = decoded.replace(/\s+/g, ' ').trim().slice(0, 80);

  if (!cleaned) {
    return { displayName: 'Tamu Undangan', hasCustomGuest: false };
  }

  return { displayName: cleaned, hasCustomGuest: true };
}

function initGuestPersonalization() {
  const { displayName, hasCustomGuest } = getSanitizedGuestFromURL();
  const coverGuestEl = document.getElementById('cover-guest-name');
  const rsvpNameInput = document.getElementById('rsvp-name');

  if (coverGuestEl) {
    // Strictly use .textContent to prevent XSS
    coverGuestEl.textContent = displayName;
  }

  if (rsvpNameInput && hasCustomGuest) {
    rsvpNameInput.value = displayName;
  }
}

/* ==========================================================================
   3. FLOATING AUDIO CONTROLLER
   ========================================================================== */
const AudioController = (() => {
  const audioEl = document.getElementById('bg-music');
  const toggleBtn = document.getElementById('audio-toggle-btn');
  const iconPlaying = document.getElementById('audio-icon-playing');
  const iconPaused = document.getElementById('audio-icon-paused');
  let isPlaying = false;

  function syncUI(playing) {
    isPlaying = playing;
    if (!toggleBtn || !iconPlaying || !iconPaused) return;

    toggleBtn.setAttribute('aria-pressed', String(playing));
    toggleBtn.setAttribute(
      'aria-label',
      playing ? 'Jeda musik latar' : 'Putar musik latar'
    );

    iconPlaying.classList.toggle('hidden', !playing);
    iconPaused.classList.toggle('hidden', playing);
  }

  async function play() {
    if (!audioEl) return;
    audioEl.volume = 0.55;
    try {
      await audioEl.play();
      syncUI(true);
    } catch {
      // Autoplay blocked or device muted — keep paused state cleanly
      syncUI(false);
    }
  }

  function pause() {
    if (!audioEl) return;
    audioEl.pause();
    syncUI(false);
  }

  function toggle() {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }

  function init() {
    if (!toggleBtn || !audioEl) return;
    toggleBtn.addEventListener('click', toggle);
    audioEl.addEventListener('play', () => syncUI(true));
    audioEl.addEventListener('pause', () => syncUI(false));
  }

  return { init, play, pause };
})();

/* ==========================================================================
   4. COVER GATE (100dvh FULLSCREEN OPENER & SCROLL LOCK)
   ========================================================================== */
function initCoverGate() {
  const coverGate = document.getElementById('cover-gate');
  const openBtn = document.getElementById('open-invitation-btn');

  if (!coverGate || !openBtn) return;

  // Ensure scroll is locked while Cover Gate is active
  document.body.classList.add('overflow-hidden');

  openBtn.addEventListener('click', () => {
    // Unlock page scrolling
    document.body.classList.remove('overflow-hidden');

    // Smooth slide-up & fade-out (duration-700)
    coverGate.classList.add(
      '-translate-y-full',
      'opacity-0',
      'pointer-events-none'
    );
    coverGate.setAttribute('aria-hidden', 'true');

    // Start background music upon user interaction
    AudioController.play();

    window.setTimeout(() => {
      coverGate.classList.add('hidden');
    }, 720);
  });
}

/* ==========================================================================
   5. REAL-TIME COUNTDOWN TIMER
   ========================================================================== */
function initCountdown() {
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minutesEl = document.getElementById('cd-minutes');
  const secondsEl = document.getElementById('cd-seconds');
  const statusEl = document.getElementById('countdown-status');

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  const targetTime = new Date(WEDDING_CONFIG.weddingDateISO).getTime();

  function pad(num) {
    return String(num).padStart(2, '0');
  }

  function updateTick() {
    const now = Date.now();
    const diff = targetTime - now;

    if (diff <= 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minutesEl.textContent = '00';
      secondsEl.textContent = '00';
      if (statusEl) {
        statusEl.textContent = 'Alhamdulillah, rangkaian acara pernikahan telah berlangsung.';
        statusEl.classList.remove('hidden');
      }
      return false;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    daysEl.textContent = pad(days);
    hoursEl.textContent = pad(hours);
    minutesEl.textContent = pad(minutes);
    secondsEl.textContent = pad(seconds);
    return true;
  }

  if (updateTick()) {
    const timerId = window.setInterval(() => {
      if (!updateTick()) {
        window.clearInterval(timerId);
      }
    }, 1000);
  }
}

/* ==========================================================================
   6. GOOGLE CALENDAR LINKS & .ICS DOWNLOAD
   ========================================================================== */
function buildGoogleCalendarUrl(ev) {
  const base = 'https://calendar.google.com/calendar/render';
  const query = new URLSearchParams({
    action: 'TEMPLATE',
    text: ev.title,
    dates: `${ev.startUTC}/${ev.endUTC}`,
    details: ev.description,
    location: ev.location,
  });
  return `${base}?${query.toString()}`;
}

function downloadICSFile(ev) {
  const uid = `${Date.now()}@naka-weding.local`;
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');

  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Naka Weding//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${ev.startUTC}`,
    `DTEND:${ev.endUTC}`,
    `SUMMARY:${ev.title}`,
    `DESCRIPTION:${ev.description}`,
    `LOCATION:${ev.location}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([icsLines.join('\r\n')], {
    type: 'text/calendar;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = ev.filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function initCalendarActions() {
  const gcalAkad = document.getElementById('gcal-akad-link');
  const gcalResepsi = document.getElementById('gcal-resepsi-link');

  if (gcalAkad) {
    gcalAkad.href = buildGoogleCalendarUrl(WEDDING_CONFIG.events.akad);
  }
  if (gcalResepsi) {
    gcalResepsi.href = buildGoogleCalendarUrl(WEDDING_CONFIG.events.resepsi);
  }

  document.querySelectorAll('[data-ics-event]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-ics-event');
      const eventData = WEDDING_CONFIG.events[key];
      if (eventData) {
        downloadICSFile(eventData);
      }
    });
  });
}

/* ==========================================================================
   7. GALLERY LIGHTBOX MODAL
   ========================================================================== */
function initLightbox() {
  const modal = document.getElementById('lightbox-modal');
  const imgEl = document.getElementById('lightbox-img');
  const captionEl = document.getElementById('lightbox-caption');
  const counterEl = document.getElementById('lightbox-counter');
  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');
  const triggers = document.querySelectorAll('[data-lightbox-index]');

  if (!modal || !imgEl || !triggers.length) return;

  let currentIndex = 0;
  let isOpen = false;

  function renderSlide(index) {
    const items = WEDDING_CONFIG.gallery;
    currentIndex = (index + items.length) % items.length;
    const item = items[currentIndex];

    imgEl.src = item.src;
    imgEl.alt = item.caption;
    if (captionEl) captionEl.textContent = item.caption;
    if (counterEl) {
      counterEl.textContent = `${currentIndex + 1} / ${items.length}`;
    }
  }

  function openModal(index) {
    renderSlide(index);
    isOpen = true;
    modal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    isOpen = false;
    modal.classList.add('hidden');
    // Only unlock scroll if Cover Gate is already dismissed
    const coverGate = document.getElementById('cover-gate');
    const coverStillBlocking =
      coverGate && coverGate.getAttribute('aria-hidden') !== 'true';
    if (!coverStillBlocking) {
      document.body.classList.remove('overflow-hidden');
    }
  }

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const idx = Number.parseInt(
        trigger.getAttribute('data-lightbox-index') || '0',
        10
      );
      openModal(idx);
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (prevBtn) {
    prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      renderSlide(currentIndex - 1);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      renderSlide(currentIndex + 1);
    });
  }

  // Click backdrop outside image to close
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') renderSlide(currentIndex - 1);
    if (e.key === 'ArrowRight') renderSlide(currentIndex + 1);
  });
}

/* ==========================================================================
   8. CLIPBOARD COPY (DIGITAL ENVELOPE & GIFT ADDRESS)
   ========================================================================== */
async function copyTextSafe(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fall through to execCommand fallback for restricted in-app webviews
    }
  }

  // Fallback for local file:// testing or restricted in-app webviews
  const tempArea = document.createElement('textarea');
  tempArea.value = text;
  tempArea.setAttribute('readonly', '');
  tempArea.style.position = 'fixed';
  tempArea.style.left = '-9999px';
  document.body.appendChild(tempArea);
  tempArea.focus();
  tempArea.select();
  const copied = document.execCommand('copy');
  document.body.removeChild(tempArea);
  if (!copied) {
    throw new Error('Clipboard copy failed');
  }
}

function initClipboardButtons() {
  const buttons = document.querySelectorAll('.copy-btn');

  buttons.forEach((btn) => {
    let resetTimer = null;

    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy-value') || '';
      const defaultLabel = btn.getAttribute('data-default-label') || 'Salin';
      const labelEl = btn.querySelector('.copy-label');
      const iconCopy = btn.querySelector('.icon-copy');
      const iconCheck = btn.querySelector('.icon-check');

      if (!value) return;

      try {
        await copyTextSafe(value);

        if (labelEl) labelEl.textContent = 'Berhasil Disalin';
        if (iconCopy) iconCopy.classList.add('hidden');
        if (iconCheck) iconCheck.classList.remove('hidden');

        if (resetTimer) window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          if (labelEl) labelEl.textContent = defaultLabel;
          if (iconCopy) iconCopy.classList.remove('hidden');
          if (iconCheck) iconCheck.classList.add('hidden');
        }, 2000);
      } catch {
        if (labelEl) labelEl.textContent = 'Gagal Menyalin';
        if (resetTimer) window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          if (labelEl) labelEl.textContent = defaultLabel;
        }, 2000);
      }
    });
  });
}

/* ==========================================================================
   9. MODULAR ASYNC RSVP & GUESTBOOK SERVICE (LOCALSTORAGE + API-READY)
   ========================================================================== */
const RsvpService = (() => {
  /**
   * Catatan Integrasi Backend:
   * Untuk menghubungkan ke Supabase atau Google Apps Script Web App,
   * cukup ganti isi fungsi async `fetchWishes()` dan `createWish(entry)`
   * dengan pemanggilan `await fetch(API_ENDPOINT, ...)`.
   */
  function readLocalWishes() {
    try {
      const raw = window.localStorage.getItem(WEDDING_CONFIG.storageKey);
      if (!raw) {
        window.localStorage.setItem(
          WEDDING_CONFIG.storageKey,
          JSON.stringify(WEDDING_CONFIG.initialWishes)
        );
        return [...WEDDING_CONFIG.initialWishes];
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [...WEDDING_CONFIG.initialWishes];
    } catch {
      return [...WEDDING_CONFIG.initialWishes];
    }
  }

  function writeLocalWishes(list) {
    try {
      window.localStorage.setItem(
        WEDDING_CONFIG.storageKey,
        JSON.stringify(list)
      );
    } catch {
      // Ignore storage quota errors in restricted private browsing
    }
  }

  async function fetchWishes() {
    return readLocalWishes();
  }

  async function createWish(payload) {
    const current = readLocalWishes();
    const formattedDate = new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());

    const newEntry = {
      id: `wish-${Date.now()}`,
      name: payload.name,
      attendance: payload.attendance,
      guests: payload.attendance === 'Tidak Hadir' ? 0 : payload.guests,
      message: payload.message,
      createdAt: formattedDate,
    };

    const updated = [newEntry, ...current];
    writeLocalWishes(updated);
    return updated;
  }

  return { fetchWishes, createWish };
})();

function createWishCardElement(item) {
  const card = document.createElement('article');
  card.className = 'editorial-card rounded-2xl p-6 sm:p-7 space-y-3.5';

  // Header row: Name + Attendance Badge
  const header = document.createElement('div');
  header.className = 'flex flex-wrap items-start justify-between gap-3';

  const authorWrap = document.createElement('div');
  authorWrap.className = 'space-y-1';

  const nameEl = document.createElement('h4');
  nameEl.className = 'font-medium text-[16px] text-midnight tracking-[0.01em]';
  nameEl.textContent = item.name;

  const metaEl = document.createElement('p');
  metaEl.className = 'text-xs text-midnight/55 tracking-[0.02em]';
  const guestNote =
    item.attendance === 'Hadir' && item.guests > 0
      ? ` · ${item.guests} Tamu`
      : '';
  metaEl.textContent = `${item.createdAt || 'Baru saja'}${guestNote}`;

  authorWrap.appendChild(nameEl);
  authorWrap.appendChild(metaEl);

  const badge = document.createElement('span');
  if (item.attendance === 'Hadir') {
    badge.className =
      'inline-flex items-center px-3.5 py-1 rounded-full text-xs font-medium bg-arctic/35 text-midnight border border-sky/25';
  } else if (item.attendance === 'Masih Ragu') {
    badge.className =
      'inline-flex items-center px-3.5 py-1 rounded-full text-xs font-medium bg-ice text-denim border hairline-border';
  } else {
    badge.className =
      'inline-flex items-center px-3.5 py-1 rounded-full text-xs font-medium bg-ice/80 text-midnight/70 border hairline-border';
  }
  badge.textContent = item.attendance;

  header.appendChild(authorWrap);
  header.appendChild(badge);

  // Message paragraph
  const messageEl = document.createElement('p');
  messageEl.className = 'text-[15.5px] text-midnight/80 leading-[1.85] tracking-[0.012em] break-words';
  messageEl.textContent = item.message;

  card.appendChild(header);
  card.appendChild(messageEl);

  return card;
}

function initRsvp() {
  const form = document.getElementById('rsvp-form');
  const nameInput = document.getElementById('rsvp-name');
  const attendanceSelect = document.getElementById('rsvp-attendance');
  const guestsSelect = document.getElementById('rsvp-guests');
  const guestCountWrapper = document.getElementById('guest-count-wrapper');
  const messageInput = document.getElementById('rsvp-message');
  const counterEl = document.getElementById('message-counter');
  const feedbackEl = document.getElementById('rsvp-feedback');
  const submitBtn = document.getElementById('rsvp-submit-btn');
  const listEl = document.getElementById('guestbook-list');
  const totalCountEl = document.getElementById('wish-total-count');
  const statAttendingEl = document.getElementById('stat-attending');
  const statOtherEl = document.getElementById('stat-other');

  if (!form || !listEl) return;

  function renderWishesList(wishes) {
    listEl.replaceChildren();

    let attendingCount = 0;
    let otherCount = 0;

    wishes.forEach((item) => {
      if (item.attendance === 'Hadir') {
        attendingCount += 1;
      } else {
        otherCount += 1;
      }
      listEl.appendChild(createWishCardElement(item));
    });

    if (totalCountEl) totalCountEl.textContent = String(wishes.length);
    if (statAttendingEl) statAttendingEl.textContent = String(attendingCount);
    if (statOtherEl) statOtherEl.textContent = String(otherCount);
  }

  function showFeedback(text, isError = false) {
    if (!feedbackEl) return;
    feedbackEl.textContent = text;
    feedbackEl.className = isError
      ? 'text-sm rounded-xl px-4 py-2.5 bg-midnight text-mist'
      : 'text-sm rounded-xl px-4 py-2.5 bg-arctic/35 text-midnight border border-sky/35';
  }

  // Toggle guest count field visibility/state based on attendance status
  if (attendanceSelect && guestsSelect && guestCountWrapper) {
    attendanceSelect.addEventListener('change', () => {
      const notAttending = attendanceSelect.value === 'Tidak Hadir';
      guestsSelect.disabled = notAttending;
      guestCountWrapper.classList.toggle('opacity-50', notAttending);
    });
  }

  // Character counter for message textarea
  if (messageInput && counterEl) {
    messageInput.addEventListener('input', () => {
      counterEl.textContent = `${messageInput.value.length} / 350`;
    });
  }

  // Initial load
  RsvpService.fetchWishes().then(renderWishesList);

  // Handle form submission
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = (nameInput ? nameInput.value : '').replace(/\s+/g, ' ').trim();
    const attendance = attendanceSelect ? attendanceSelect.value : 'Hadir';
    const guests = Number.parseInt(guestsSelect ? guestsSelect.value : '1', 10) || 1;
    const message = (messageInput ? messageInput.value : '').trim();

    if (!name) {
      showFeedback('Mohon isi nama lengkap Anda terlebih dahulu.', true);
      if (nameInput) nameInput.focus();
      return;
    }

    if (!message) {
      showFeedback('Mohon tuliskan ucapan atau doa restu Anda.', true);
      if (messageInput) messageInput.focus();
      return;
    }

    if (submitBtn) submitBtn.disabled = true;

    try {
      const updated = await RsvpService.createWish({
        name,
        attendance,
        guests,
        message,
      });

      renderWishesList(updated);
      if (messageInput) messageInput.value = '';
      if (counterEl) counterEl.textContent = '0 / 350';
      listEl.scrollTo({ top: 0, behavior: 'smooth' });

      showFeedback(
        'Terima kasih! Konfirmasi kehadiran dan doa restu Anda telah tersimpan.'
      );
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

/* ==========================================================================
   10. ACTIVE NAVIGATION HIGHLIGHT & SUBTLE SCROLL REVEAL
   ========================================================================== */
function initNavigationAndReveal() {
  // Subtle fade-up reveal
  const revealTargets = document.querySelectorAll('.reveal-on-scroll');
  if ('IntersectionObserver' in window && revealTargets.length) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealTargets.forEach((el) => revealObserver.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }

  // Active section highlight on mobile bottom nav & desktop top nav
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('[data-nav-link]');

  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            const isMatch = link.getAttribute('data-nav-link') === activeId;
            link.classList.toggle('text-denim', isMatch);
            link.classList.toggle('font-semibold', isMatch);
          });
        });
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0 }
    );

    sections.forEach((sec) => navObserver.observe(sec));
  }
}

/* ==========================================================================
   BOOTSTRAP ON DOM READY
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }

  initGuestPersonalization();
  AudioController.init();
  initCoverGate();
  initCountdown();
  initCalendarActions();
  initLightbox();
  initClipboardButtons();
  initRsvp();
  initNavigationAndReveal();
});
