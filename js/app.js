/**
 * RESENHA DO LUKINHAS — Interatividade, Áudio Web Audio API, Carrosséis & Modais
 */

(function () {
  "use strict";

  const config = window.RESENHA_CONFIG;
  const engine = window.PagodeAudioEngine;

  if (!config || !engine) return;

  const state = {
    activeTrackIndex: 0,
    hasInteractedAudio: false,
    isSeeking: false,
    agendaExpanded: false,
    agendaItems: Array.isArray(config.agenda) ? config.agenda.slice() : [],
    photoOffset: 0,
    lightboxIndex: 0
  };

  const els = {
    navToggle: document.getElementById("nav-toggle"),
    mobileDrawer: document.getElementById("mobile-drawer"),

    heroPlayBtn: document.getElementById("hero-play-btn"),
    heroPlayIcon: document.getElementById("hero-play-icon"),
    heroPlayKicker: document.getElementById("hero-play-kicker"),
    heroPlayLabel: document.getElementById("hero-play-label"),

    featureVideoCard: document.getElementById("feature-video-card"),
    featurePlayBtn: document.getElementById("feature-play-btn"),
    featurePlaySymbol: document.getElementById("feature-play-symbol"),
    featureVideoTitle: document.getElementById("feature-video-title"),
    featureVideoSub: document.getElementById("feature-video-sub"),
    featureVideoThumb: document.getElementById("feature-video-thumb"),
    featureYtLink: document.getElementById("feature-yt-link"),
    featureCanvas: document.getElementById("feature-visualizer"),

    mainTrackCover: document.getElementById("main-track-cover"),
    mainTrackBadge: document.getElementById("main-track-badge"),
    mainTrackTitle: document.getElementById("main-track-title"),
    mainTrackSub: document.getElementById("main-track-sub"),
    mainPlayBtn: document.getElementById("main-play-btn"),
    prevTrackBtn: document.getElementById("prev-track-btn"),
    nextTrackBtn: document.getElementById("next-track-btn"),
    mainYoutubeLink: document.getElementById("main-youtube-link"),
    currentTime: document.getElementById("current-time"),
    totalTime: document.getElementById("total-time"),
    seekSlider: document.getElementById("seek-slider"),
    albumGrid: document.getElementById("album-grid"),

    agendaTrack: document.getElementById("agenda-track"),
    agendaPrev: document.getElementById("agenda-prev"),
    agendaNext: document.getElementById("agenda-next"),
    agendaExpand: document.getElementById("agenda-expand"),

    photosGrid: document.getElementById("photos-grid"),
    photosPrev: document.getElementById("photos-prev"),
    photosNext: document.getElementById("photos-next"),

    contactsList: document.getElementById("contacts-list"),

    miniDock: document.getElementById("mini-dock"),
    dockCover: document.getElementById("dock-cover"),
    dockTrackTitle: document.getElementById("dock-track-title"),
    dockTrackStatus: document.getElementById("dock-track-status"),
    dockPlayBtn: document.getElementById("dock-play-btn"),
    dockCloseBtn: document.getElementById("dock-close-btn"),
    dockCanvas: document.getElementById("dock-visualizer"),

    lightboxModal: document.getElementById("lightbox-modal"),
    lightboxImg: document.getElementById("lightbox-img"),
    lightboxPrev: document.getElementById("lightbox-prev"),
    lightboxNext: document.getElementById("lightbox-next"),

    toast: document.getElementById("toast"),
    currentYear: document.getElementById("current-year")
  };

  let toastTimer = null;
  let lightboxReturnFocus = null;
  let lightboxInertState = [];

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      els.toast.classList.remove("is-visible");
    }, 3400);
  }

  /* ------------------------------------------------------------------------
     MODAIS & NAVEGAÇÃO MOBILE
     ------------------------------------------------------------------------ */
  function openModal(modalEl) {
    if (!modalEl) return;
    if (modalEl === els.lightboxModal) {
      lightboxReturnFocus = document.activeElement;
      lightboxInertState = Array.from(document.body.children)
        .filter((child) => child !== modalEl && child.tagName !== "SCRIPT")
        .map((child) => ({ child, inert: child.inert }));
      lightboxInertState.forEach(({ child }) => { child.inert = true; });
    }
    modalEl.hidden = false;
    document.body.style.overflow = "hidden";
    if (modalEl === els.lightboxModal) modalEl.querySelector(".lightbox-close")?.focus();
  }

  function closeModal(modalEl) {
    if (!modalEl) return;
    modalEl.hidden = true;
    if (modalEl === els.lightboxModal) {
      lightboxInertState.forEach(({ child, inert }) => { child.inert = inert; });
      lightboxInertState = [];
      lightboxReturnFocus?.focus();
      lightboxReturnFocus = null;
    }
    const anyOpen = [els.lightboxModal].some((m) => m && !m.hidden);
    if (!anyOpen) {
      document.body.style.overflow = "";
    }
  }

  function closeMobileDrawer() {
    if (!els.mobileDrawer || !els.navToggle) return;
    const shouldReturnFocus = !els.mobileDrawer.hidden && els.mobileDrawer.contains(document.activeElement);
    els.mobileDrawer.hidden = true;
    els.navToggle.setAttribute("aria-expanded", "false");
    els.navToggle.setAttribute("aria-label", "Abrir menu");
    const lightboxOpen = els.lightboxModal && !els.lightboxModal.hidden;
    if (!lightboxOpen) {
      document.body.style.overflow = "";
    }
    if (shouldReturnFocus) els.navToggle.focus();
  }

  function setupNavigationAndModals() {
    if (els.navToggle && els.mobileDrawer) {
      els.navToggle.addEventListener("click", () => {
        const nextOpen = els.mobileDrawer.hidden;
        if (nextOpen) {
          els.mobileDrawer.hidden = false;
          els.navToggle.setAttribute("aria-expanded", "true");
          els.navToggle.setAttribute("aria-label", "Fechar menu");
          document.body.style.overflow = "hidden";
          els.mobileDrawer.querySelector("button, a")?.focus();
        } else {
          closeMobileDrawer();
        }
      });

      els.mobileDrawer.addEventListener("click", (e) => {
        if (e.target === els.mobileDrawer) closeMobileDrawer();
      });

      els.mobileDrawer.querySelectorAll("a, button").forEach((item) => {
        item.addEventListener("click", closeMobileDrawer);
      });
    }

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-close-modal");
        closeModal(document.getElementById(id));
      });
    });

    [els.lightboxModal].forEach((backdrop) => {
      if (!backdrop) return;
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeModal(backdrop);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        const drawerWasOpen = els.mobileDrawer && !els.mobileDrawer.hidden;
        closeMobileDrawer();
        if (drawerWasOpen) els.navToggle?.focus();
        [els.lightboxModal].forEach(closeModal);
      } else if (els.lightboxModal && !els.lightboxModal.hidden) {
        if (e.key === "Tab") {
          const focusables = Array.from(els.lightboxModal.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'));
          if (focusables.length) {
            const first = focusables[0], last = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
          }
        }
        if (e.key === "ArrowLeft") shiftLightbox(-1);
        if (e.key === "ArrowRight") shiftLightbox(1);
      }
    });
  }

  /* ------------------------------------------------------------------------
     PLAYER DE BLOCOS & MOTOR WEB AUDIO
     ------------------------------------------------------------------------ */
  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
    const totalSecs = Math.floor(seconds);
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function getActiveTrack() {
    return config.tracks[state.activeTrackIndex] || config.tracks[0];
  }

  function syncProgressUI() {
    const track = getActiveTrack();
    const current = engine.getCurrentTime();
    const duration = engine.getDuration();
    const totalLabel = duration > 0 ? formatTime(duration) : track.duration || "00:00";

    if (els.currentTime) els.currentTime.textContent = formatTime(current);
    if (els.totalTime) els.totalTime.textContent = totalLabel;

    if (els.seekSlider && !state.isSeeking) {
      const ratio = duration > 0 ? Math.max(0, Math.min(1, current / duration)) : 0;
      els.seekSlider.value = String(Math.round(ratio * 1000));
      els.seekSlider.style.setProperty("--seek-pct", `${ratio * 100}%`);
    }

    if (els.dockTrackStatus) {
      els.dockTrackStatus.textContent = engine.isPlaying()
        ? `Tocando agora • ${formatTime(current)} / ${totalLabel}`
        : `Pausado • Bloco ${track.number} (${track.mood})`;
    }
  }

  function syncPlayerUI() {
    const track = getActiveTrack();
    const playing = engine.isPlaying();

    if (els.heroPlayBtn) els.heroPlayBtn.classList.toggle("is-playing", playing);
    if (els.heroPlayIcon) els.heroPlayIcon.textContent = playing ? "❚❚" : "↗";
    if (els.heroPlayKicker) els.heroPlayKicker.textContent = playing ? "TOCANDO AGORA" : "OUÇA AGORA";
    if (els.heroPlayLabel) els.heroPlayLabel.textContent = playing ? `BLOCO ${track.number} • PAUSAR` : "BLOCOS AO VIVO";

    if (els.mainTrackCover && track.cover) els.mainTrackCover.src = track.cover;
    if (els.mainTrackBadge) els.mainTrackBadge.textContent = `Bloco ${track.number} • ${track.mood}`;
    if (els.mainTrackTitle) els.mainTrackTitle.textContent = track.title;
    if (els.mainTrackSub) {
      const fullSub = `${config.brand.name} • ${track.subtitle}`;
      els.mainTrackSub.textContent = fullSub;
      els.mainTrackSub.title = track.subtitle;
    }
    if (els.mainYoutubeLink) els.mainYoutubeLink.href = track.listenUrl || config.links.youtube;

    if (els.mainPlayBtn) els.mainPlayBtn.classList.toggle("is-playing", playing);

    if (els.dockCover && track.cover) els.dockCover.src = track.cover;
    if (els.dockTrackTitle) els.dockTrackTitle.textContent = track.title;
    if (els.dockPlayBtn) els.dockPlayBtn.textContent = playing ? "❚❚" : "▶";
    if (els.dockPlayBtn) els.dockPlayBtn.setAttribute("aria-label", playing ? "Pausar reprodução" : "Retomar reprodução");

    syncProgressUI();

    if (els.miniDock) {
      const showDock = state.hasInteractedAudio;
      if (!showDock && document.activeElement && els.miniDock.contains(document.activeElement)) {
        document.activeElement.blur();
      }
      els.miniDock.classList.toggle("is-visible", showDock);
      els.miniDock.setAttribute("aria-hidden", String(!showDock));
    }

    document.querySelectorAll(".album-cover-btn").forEach((btn, idx) => {
      btn.classList.toggle("is-active", idx === state.activeTrackIndex);
    });
  }

  function handleTogglePlayback() {
    state.hasInteractedAudio = true;
    engine.toggle(getActiveTrack());
    syncPlayerUI();
  }

  function closeMiniDock() {
    state.hasInteractedAudio = false;
    engine.pause();
    syncPlayerUI();
  }

  function selectTrack(index, autoPlay = true) {
    const total = config.tracks.length;
    state.activeTrackIndex = ((index % total) + total) % total;
    const track = getActiveTrack();
    engine.loadTrack(track);
    if (autoPlay) {
      state.hasInteractedAudio = true;
      engine.play(track);
    }
    syncPlayerUI();
  }

  function renderAlbumCovers() {
    if (!els.albumGrid) return;
    els.albumGrid.innerHTML = config.tracks
      .map(
        (track, idx) => `
        <button
          type="button"
          class="album-cover-btn ${idx === state.activeTrackIndex ? "is-active" : ""}"
          data-track-index="${idx}"
          aria-label="Tocar ${track.title}"
        >
          <img src="${track.cover}" alt="Capa ${track.title}" loading="lazy" decoding="async" width="720" height="720" />
          <div class="album-cover-overlay">
            <span class="album-cover-num">BLOCO ${track.number}</span>
            <span class="album-cover-label">${track.shortTitle}</span>
          </div>
        </button>
      `
      )
      .join("");

    els.albumGrid.querySelectorAll(".album-cover-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-track-index"));
        if (idx === state.activeTrackIndex) {
          handleTogglePlayback();
        } else {
          selectTrack(idx, true);
        }
      });
    });
  }

  function hydrateFeaturedVideo() {
    const fv = config.featuredVideo;
    if (!fv) return;
    if (els.featureVideoThumb && fv.thumbnail) {
      els.featureVideoThumb.onerror = function () {
        this.onerror = null;
        if (fv.fallbackThumbnail) this.src = fv.fallbackThumbnail;
      };
      els.featureVideoThumb.src = fv.thumbnail;
    }
    if (els.featureVideoTitle && fv.title) els.featureVideoTitle.textContent = fv.title;
    if (els.featureVideoSub && fv.subtitle) els.featureVideoSub.textContent = fv.subtitle;
    if (els.featureYtLink && fv.youtubeUrl) els.featureYtLink.href = fv.youtubeUrl;
  }

  function playFeaturedVideo() {
    const fv = config.featuredVideo || {};
    const videoId = fv.youtubeId || "s53zyRjDhR4";
    const watchUrl = fv.youtubeUrl || `https://www.youtube.com/watch?v=${videoId}`;

    if (engine.isPlaying()) {
      engine.pause();
      syncPlayerUI();
    }

    if (window.location.protocol === "file:") {
      window.open(watchUrl, "_blank", "noopener,noreferrer");
      showToast(`Abrindo ${fv.title || "Bloco 03 — Ao Vivo"} no YouTube!`);
      return;
    }

    if (!els.featureVideoCard) return;
    if (!els.featureVideoCard.querySelector(".feature-video-iframe")) {
      const iframe = document.createElement("iframe");
      iframe.className = "feature-video-iframe";
      iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
      iframe.title = fv.title ? `RESENHA DO LUKINHAS - ${fv.title}` : "RESENHA DO LUKINHAS - Bloco 3 (Ao Vivo)";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      iframe.allowFullscreen = true;
      els.featureVideoCard.appendChild(iframe);
    }
    els.featureVideoCard.classList.add("is-video-active");
  }

  /* ------------------------------------------------------------------------
     VISUALIZADORES EM TEMPO REAL
     ------------------------------------------------------------------------ */
  function startVisualizerLoop() {
    const freqData = new Uint8Array(64);
    let phase = 0;

    function drawBars(canvas, barCount, palette) {
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const hasLive = engine.getFrequencyData(freqData);
      const gap = 3;
      const barWidth = (w - gap * (barCount - 1)) / barCount;

      for (let i = 0; i < barCount; i++) {
        let ratio;
        if (hasLive) {
          const sample = freqData[Math.min(freqData.length - 1, Math.floor((i / barCount) * 38))];
          ratio = Math.max(0.14, sample / 255);
        } else {
          ratio = 0.16 + 0.14 * Math.sin(phase + i * 0.45);
        }

        const barHeight = Math.max(3, ratio * (h - 4));
        const x = i * (barWidth + gap);
        const y = h - barHeight - 2;

        ctx.fillStyle = palette[i % palette.length];
        ctx.fillRect(x, y, barWidth, barHeight);
      }
    }

    function frame() {
      phase += 0.05;
      drawBars(els.featureCanvas, 18, ["#F7C600", "#FFFFFF", "#F7C600"]);
      drawBars(els.dockCanvas, 12, ["#F7C600", "#FFFFFF"]);
      window.requestAnimationFrame(frame);
    }

    window.requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------------------
     AGENDA PÔSTERES OLIVA & VERDE MUSGO
     ------------------------------------------------------------------------ */
  const MONTH_NAMES_PT = [
    "JANEIRO",
    "FEVEREIRO",
    "MARÇO",
    "ABRIL",
    "MAIO",
    "JUNHO",
    "JULHO",
    "AGOSTO",
    "SETEMBRO",
    "OUTUBRO",
    "NOVEMBRO",
    "DEZEMBRO"
  ];

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function isSafeHttpUrl(url) {
    return typeof url === "string" && /^https?:\/\//i.test(url.trim());
  }

  function getLocalTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function formatAgendaDoc(docId, data) {
    const rawDate = typeof data.date === "string" ? data.date.trim() : "";
    let month = typeof data.month === "string" ? data.month : "";
    let day = typeof data.day === "string" ? data.day : "";

    if (isValidAgendaDate(rawDate)) {
      const parts = rawDate.split("-");
      const monthIndex = Number(parts[1]) - 1;
      month = MONTH_NAMES_PT[monthIndex] || month;
      day = parts[2];
    }

    return {
      id: docId,
      date: rawDate,
      variant: data.variant === "forest" ? "forest" : "olive",
      month: (month || "AGENDA").toUpperCase(),
      event: (data.event || "SHOW AO VIVO").toUpperCase(),
      day: day || "--",
      uf: (data.uf || "BR").toUpperCase(),
      city: (data.city || "EM BREVE").toUpperCase(),
      status: data.status || "Confirmado",
      ctaAction: data.ctaAction || "whatsapp",
      ctaUrl: data.ctaUrl || ""
    };
  }

  function isValidAgendaDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  }

  function renderAgenda(items = state.agendaItems) {
    if (!els.agendaTrack) return;
    state.agendaItems = Array.isArray(items) ? items : [];

    const dripA = `
      <svg class="agenda-drip" viewBox="0 0 212 58" preserveAspectRatio="none" aria-hidden="true">
        <path fill="currentColor" d="M0,0 L212,0 L212,12 C202,12 199,36 186,36 C173,36 172,10 158,10 C145,10 144,24 133,24 C122,24 121,11 108,11 C94,11 92,45 78,45 C64,45 63,11 50,11 C38,11 37,31 24,31 C11,31 10,12 0,12 Z" />
        <circle fill="currentColor" cx="78" cy="53" r="3.4" />
        <circle fill="currentColor" cx="186" cy="44.5" r="2.3" />
        <ellipse fill="rgba(255,255,255,0.16)" cx="75.5" cy="36" rx="1.6" ry="4.5" />
        <ellipse fill="rgba(255,255,255,0.16)" cx="183.5" cy="28" rx="1.3" ry="3.4" />
      </svg>`;

    const dripB = `
      <svg class="agenda-drip" viewBox="0 0 212 58" preserveAspectRatio="none" aria-hidden="true">
        <path fill="currentColor" d="M0,0 L212,0 L212,10 C205,10 205,29 194,29 C183,29 182,11 170,11 C157,11 157,46 143,46 C129,46 128,10 114,10 C102,10 102,22 91,22 C80,22 79,11 66,11 C52,11 50,43 36,43 C22,43 20,12 0,12 Z" />
        <circle fill="currentColor" cx="143" cy="53.5" r="3.3" />
        <circle fill="currentColor" cx="36" cy="50.5" r="2.4" />
        <ellipse fill="rgba(255,255,255,0.16)" cx="140.5" cy="37" rx="1.6" ry="4.5" />
        <ellipse fill="rgba(255,255,255,0.16)" cx="33.5" cy="34" rx="1.4" ry="3.8" />
      </svg>`;

    els.agendaTrack.innerHTML = state.agendaItems
      .map((item, idx) => {
        const variant = item.variant === "forest" ? "forest" : "olive";
        const month = escapeHtml(item.month);
        const event = escapeHtml(item.event);
        const day = escapeHtml(item.day);
        const uf = escapeHtml(item.uf);
        const city = escapeHtml(item.city);
        const status = escapeHtml(item.status);
        return `
        <button
          type="button"
          class="agenda-card agenda-card--${variant}"
          data-agenda-index="${idx}"
          aria-label="${month} dia ${day} — ${event} em ${city}"
        >
          <div class="agenda-card-top">
            <span class="agenda-month">${month}</span>
            <span class="agenda-event">${event}</span>
          </div>

          <div class="agenda-day">${day}</div>

          <div class="agenda-card-bottom">
            <span class="agenda-uf">${uf}</span>
            <span class="agenda-city">${city}</span>
            <span class="agenda-status">${status}</span>
          </div>
          ${idx % 2 === 0 ? dripA : dripB}
        </button>
      `;
      })
      .join("");

    els.agendaTrack.querySelectorAll(".agenda-card").forEach((card) => {
      card.addEventListener("click", () => {
        const idx = Number(card.getAttribute("data-agenda-index"));
        const item = state.agendaItems[idx];
        if (!item) return;

        if (item.ctaAction === "custom" && isSafeHttpUrl(item.ctaUrl)) {
          window.open(item.ctaUrl.trim(), "_blank", "noopener,noreferrer");
        } else if (item.ctaAction === "booking" || item.ctaAction === "whatsapp") {
          window.open(config.links.whatsapp || config.links.linktree, "_blank", "noopener,noreferrer");
        } else if (item.ctaAction === "linktree") {
          window.open(config.links.linktree, "_blank", "noopener,noreferrer");
        } else {
          window.open(config.links.instagram, "_blank", "noopener,noreferrer");
        }
      });
    });
  }

  async function loadAgendaFromFirebase() {
    if (typeof window.isResenhaFirebaseConfigured !== "function" || !window.isResenhaFirebaseConfigured()) {
      return;
    }

    const sdkVersion = window.RESENHA_FIREBASE_SDK_VERSION || "11.0.2";
    try {
      const [{ initializeApp, getApps }, { getFirestore, collection, getDocs, query, orderBy }] =
        await Promise.all([
          import(`https://www.gstatic.com/firebasejs/${sdkVersion}/firebase-app.js`),
          import(`https://www.gstatic.com/firebasejs/${sdkVersion}/firebase-firestore.js`)
        ]);

      const apps = getApps();
      const app = apps.length ? apps[0] : initializeApp(window.RESENHA_FIREBASE_CONFIG);
      const db = getFirestore(app);
      const snapshot = await getDocs(query(collection(db, "agenda"), orderBy("date", "asc")));

      if (snapshot.empty) {
        return;
      }

      const todayISO = getLocalTodayISO();
      const upcoming = [];

      snapshot.forEach((docSnap) => {
        const data = docSnap.data() || {};
        const item = formatAgendaDoc(docSnap.id, data);
        if (isValidAgendaDate(item.date) && item.date >= todayISO) {
          upcoming.push(item);
        }
      });

      if (upcoming.length > 0) {
        renderAgenda(upcoming);
      } else {
        renderAgenda([
          {
            id: "agenda-aberta",
            variant: "forest",
            month: "AGENDA ABERTA",
            event: "CONTRATE O SHOW",
            day: "360",
            uf: "BR",
            city: "SUA CIDADE",
            status: "Chamar no WhatsApp",
            ctaAction: "whatsapp"
          }
        ]);
      }
    } catch (err) {
      console.warn("Não foi possível carregar a agenda do Firebase; usando fallback local.", err);
    }
  }

  function getAgendaStep() {
    if (!els.agendaTrack) return 240;
    const firstCard = els.agendaTrack.querySelector(".agenda-card");
    if (!firstCard) return 240;
    const gap = parseFloat(window.getComputedStyle(els.agendaTrack).columnGap || "18") || 18;
    return Math.round(firstCard.getBoundingClientRect().width + gap);
  }

  function setupAgendaControls() {
    if (els.agendaPrev && els.agendaTrack) {
      els.agendaPrev.addEventListener("click", () => {
        els.agendaTrack.scrollBy({ left: -getAgendaStep(), behavior: "smooth" });
      });
    }

    if (els.agendaNext && els.agendaTrack) {
      els.agendaNext.addEventListener("click", () => {
        els.agendaTrack.scrollBy({ left: getAgendaStep(), behavior: "smooth" });
      });
    }

    if (els.agendaExpand && els.agendaTrack) {
      els.agendaExpand.addEventListener("click", () => {
        state.agendaExpanded = !state.agendaExpanded;
        els.agendaTrack.classList.toggle("is-expanded", state.agendaExpanded);
        els.agendaExpand.setAttribute("aria-expanded", String(state.agendaExpanded));
        els.agendaExpand.textContent = state.agendaExpanded ? "VER MENOS" : "VER MAIS";
      });
    }
  }

  /* ------------------------------------------------------------------------
     FOTOS 3 COLUNAS + LIGHTBOX
     ------------------------------------------------------------------------ */
  function renderPhotos() {
    if (!els.photosGrid || !config.gallery.length) return;
    const total = config.gallery.length;
    const visible = [];
    for (let i = 0; i < Math.min(3, total); i++) {
      const realIndex = (state.photoOffset + i) % total;
      visible.push({ item: config.gallery[realIndex], realIndex });
    }

    els.photosGrid.innerHTML = visible
      .map(
        ({ item, realIndex }) => `
        <button
          type="button"
          class="photo-card"
          data-photo-index="${realIndex}"
          aria-label="Ampliar foto"
        >
          <img src="${item.image}" alt="${item.alt}" loading="lazy" decoding="async" width="${getGalleryImageSize(item.image).width}" height="${getGalleryImageSize(item.image).height}" />
        </button>
      `
      )
      .join("");

    els.photosGrid.querySelectorAll(".photo-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.lightboxIndex = Number(btn.getAttribute("data-photo-index"));
        updateLightbox();
        openModal(els.lightboxModal);
      });
    });
  }

  function getGalleryImageSize(src) {
    const filename = String(src).split("/").pop();
    const sizes = {
      "show-palco-aberto.jpg": [768, 1024],
      "show-palco-luz.jpg": [767, 1024],
      "show-palco-banjo.jpg": [768, 1024],
      "show-palco-voz.jpg": [768, 1024]
    };
    const size = sizes[filename] || [900, 1200];
    return { width: size[0], height: size[1] };
  }

  function updateLightbox() {
    const item = config.gallery[state.lightboxIndex];
    if (!item || !els.lightboxImg) return;
    els.lightboxImg.src = item.image;
    els.lightboxImg.alt = item.alt;
    const size = getGalleryImageSize(item.image);
    els.lightboxImg.width = size.width;
    els.lightboxImg.height = size.height;
  }

  function shiftLightbox(delta) {
    const total = config.gallery.length;
    state.lightboxIndex = ((state.lightboxIndex + delta) % total + total) % total;
    updateLightbox();
  }

  function setupPhotosControls() {
    if (els.photosPrev) {
      els.photosPrev.addEventListener("click", () => {
        const total = config.gallery.length;
        state.photoOffset = ((state.photoOffset - 1) % total + total) % total;
        renderPhotos();
      });
    }

    if (els.photosNext) {
      els.photosNext.addEventListener("click", () => {
        const total = config.gallery.length;
        state.photoOffset = (state.photoOffset + 1) % total;
        renderPhotos();
      });
    }

    if (els.lightboxPrev) els.lightboxPrev.addEventListener("click", () => shiftLightbox(-1));
    if (els.lightboxNext) els.lightboxNext.addEventListener("click", () => shiftLightbox(1));
  }

  /* ------------------------------------------------------------------------
     CONTATOS
     ------------------------------------------------------------------------ */
  function renderContacts() {
    if (!els.contactsList || !config.contacts) return;
    els.contactsList.innerHTML = config.contacts
      .map(
        (c) => `
        <div class="contact-item">
          <span class="contact-badge">${c.badge}</span>
          <div class="contact-lines">
            ${c.lines
              .map((line) =>
                typeof line === "string"
                  ? `<span>${line}</span>`
                  : `<a href="${line.href}" target="_blank" rel="noopener noreferrer">${line.text}</a>`
              )
              .join("")}
          </div>
        </div>
      `
      )
      .join("");
  }

  /* ------------------------------------------------------------------------
     INICIALIZAÇÃO
     ------------------------------------------------------------------------ */
  function init() {
    if (els.currentYear) {
      els.currentYear.textContent = String(new Date().getFullYear());
    }

    engine.setVolume(0.82);
    engine.loadTrack(getActiveTrack());

    hydrateFeaturedVideo();
    setupNavigationAndModals();
    renderAlbumCovers();
    renderAgenda();
    setupAgendaControls();
    loadAgendaFromFirebase();
    renderPhotos();
    setupPhotosControls();
    renderContacts();
    startVisualizerLoop();
    syncPlayerUI();

    [els.heroPlayBtn, els.mainPlayBtn, els.dockPlayBtn].forEach((btn) => {
      if (btn) btn.addEventListener("click", handleTogglePlayback);
    });

    if (els.dockCloseBtn) {
      els.dockCloseBtn.addEventListener("click", closeMiniDock);
    }

    if (els.featurePlayBtn) {
      els.featurePlayBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        playFeaturedVideo();
      });
    }

    if (els.featureVideoCard) {
      els.featureVideoCard.addEventListener("click", (e) => {
        if (e.target.closest("a") || els.featureVideoCard.classList.contains("is-video-active")) return;
        playFeaturedVideo();
      });
    }

    if (els.prevTrackBtn) {
      els.prevTrackBtn.addEventListener("click", () => selectTrack(state.activeTrackIndex - 1, true));
    }

    if (els.nextTrackBtn) {
      els.nextTrackBtn.addEventListener("click", () => selectTrack(state.activeTrackIndex + 1, true));
    }

    if (els.seekSlider) {
      els.seekSlider.addEventListener("input", (e) => {
        state.isSeeking = true;
        const ratio = Number(e.target.value) / 1000;
        els.seekSlider.style.setProperty("--seek-pct", `${ratio * 100}%`);
        const duration = engine.getDuration();
        if (els.currentTime && duration > 0) {
          els.currentTime.textContent = formatTime(ratio * duration);
        }
      });

      const commitSeek = (e) => {
        const ratio = Number(e.target.value) / 1000;
        engine.seekRatio(ratio);
        state.isSeeking = false;
        syncProgressUI();
      };

      els.seekSlider.addEventListener("change", commitSeek);
      els.seekSlider.addEventListener("pointerup", () => {
        state.isSeeking = false;
      });
    }

    engine.onStateChange(() => {
      syncPlayerUI();
    });

    engine.onTimeUpdate(() => {
      syncProgressUI();
    });

    engine.onEnded(() => {
      selectTrack(state.activeTrackIndex + 1, true);
    });

    engine.onError((_err, track) => {
      const label = (track && track.title) || "este bloco";
      showToast(`Não foi possível tocar ${label} aqui. Tente abrir pelo botão YouTube ↗.`);
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
