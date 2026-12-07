/**
 * RESENHA DO LUKINHAS — Painel Admin da Agenda (/agenda)
 * Firebase Auth (Email/Password) + Cloud Firestore CRUD em tempo real
 */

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

const els = {
  setupWarning: document.getElementById("setup-warning"),
  userBar: document.getElementById("admin-user-bar"),
  userEmail: document.getElementById("admin-user-email"),
  logoutBtn: document.getElementById("logout-btn"),

  authSection: document.getElementById("auth-section"),
  loginForm: document.getElementById("login-form"),
  loginEmail: document.getElementById("login-email"),
  loginPassword: document.getElementById("login-password"),
  loginError: document.getElementById("login-error"),
  loginSubmitBtn: document.getElementById("login-submit-btn"),

  dashboardSection: document.getElementById("dashboard-section"),
  formModeEyebrow: document.getElementById("form-mode-eyebrow"),
  formModeTitle: document.getElementById("form-mode-title"),
  cancelEditBtn: document.getElementById("cancel-edit-btn"),

  showForm: document.getElementById("show-form"),
  showId: document.getElementById("show-id"),
  showDate: document.getElementById("show-date"),
  showUf: document.getElementById("show-uf"),
  showEvent: document.getElementById("show-event"),
  showCity: document.getElementById("show-city"),
  showStatus: document.getElementById("show-status"),
  showCtaAction: document.getElementById("show-cta-action"),
  showCtaUrlWrap: document.getElementById("show-cta-url-wrap"),
  showCtaUrl: document.getElementById("show-cta-url"),
  saveShowBtn: document.getElementById("save-show-btn"),

  cardPreviewSlot: document.getElementById("card-preview-slot"),
  showsCount: document.getElementById("shows-count"),
  importSamplesBtn: document.getElementById("import-samples-btn"),
  showsList: document.getElementById("shows-list"),
  toast: document.getElementById("admin-toast")
};

let toastTimer = null;
let unsubscribeAgenda = null;
let cachedShows = [];

function showToast(message) {
  if (!els.toast) return;
  els.toast.textContent = message;
  els.toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    els.toast.classList.remove("is-visible");
  }, 3200);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getLocalTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseDateParts(isoDate) {
  if (isRealDate(isoDate)) {
    const [year, monthStr, day] = isoDate.split("-");
    const monthIdx = Number(monthStr) - 1;
    return {
      month: MONTH_NAMES_PT[monthIdx] || "AGENDA",
      day,
      brDate: `${day}/${monthStr}/${year}`
    };
  }
  return { month: "MÊS", day: "00", brDate: "Sem data" };
}

function isRealDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(0);
  dt.setUTCFullYear(y, m - 1, d);
  return y >= 1 && dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function isSafeUrl(value) {
  if (typeof value !== "string" || value.length > 2048 || !/^https?:\/\/[^\s]+$/i.test(value)) return false;
  try {
    const url = new URL(value);
    return Boolean(url.hostname) && !url.username && !url.password;
  } catch { return false; }
}

function validateShow(data) {
  return isRealDate(data.date) && /^[A-Z]{2}$/.test(data.uf)
    && ["event", "city", "status"].every((key) => typeof data[key] === "string" && data[key].trim().length > 0 && data[key].length <= 160)
    && ["olive", "forest"].includes(data.variant)
    && ["whatsapp", "instagram", "linktree", "custom"].includes(data.ctaAction)
    && (data.ctaAction === "custom" ? isSafeUrl(data.ctaUrl) : data.ctaUrl === "");
}

function buildSamples(items) {
  return items.map((item) => {
    // Fixed reference season, never relative to the import date.
    const month = MONTH_NAMES_PT.indexOf(item.month);
    const date = item.date || `${month === 0 ? "2027" : "2026"}-${String(month + 1).padStart(2, "0")}-${item.day}`;
    if (!/^[a-zA-Z0-9_-]+$/.test(item.id || "")) throw new Error("Exemplo sem ID estável.");
    const data = {
      date, ...parseDateParts(date), uf: item.uf, event: item.event, city: item.city,
      status: item.status, variant: item.variant,
      ctaAction: item.ctaAction === "booking" ? "whatsapp" : item.ctaAction,
      ctaUrl: item.ctaAction === "custom" ? item.ctaUrl : ""
    };
    delete data.brDate;
    if (!validateShow(data)) throw new Error("Exemplo inválido.");
    return { id: `sample-${item.id}`, data };
  });
}

async function importMissingSamples(samples, db, api) {
  return api.runTransaction(db, async (transaction) => {
    const refs = samples.map((sample) => api.doc(db, "agenda", sample.id));
    const snapshots = await Promise.all(refs.map((ref) => transaction.get(ref)));
    let created = 0;
    snapshots.forEach((snapshot, i) => {
      if (snapshot.exists()) return;
      transaction.set(refs[i], { ...samples[i].data, createdAt: api.serverTimestamp(), updatedAt: api.serverTimestamp() });
      created++;
    });
    return { created, skipped: samples.length - created };
  });
}

function showPersistentError(message) {
  if (els.loginError) {
    els.loginError.textContent = message;
    els.loginError.hidden = false;
  }
}

function getSelectedVariant() {
  const checked = document.querySelector('input[name="show-variant"]:checked');
  return checked && checked.value === "forest" ? "forest" : "olive";
}

function setSelectedVariant(variant) {
  const target = variant === "forest" ? "forest" : "olive";
  const radio = document.querySelector(`input[name="show-variant"][value="${target}"]`);
  if (radio) radio.checked = true;
}

function toggleCustomUrlField() {
  if (!els.showCtaAction || !els.showCtaUrlWrap) return;
  const isCustom = els.showCtaAction.value === "custom";
  els.showCtaUrlWrap.hidden = !isCustom;
  if (els.showCtaUrl) {
    els.showCtaUrl.required = isCustom;
  }
}

function renderCardPreview() {
  if (!els.cardPreviewSlot) return;
  const dateParts = parseDateParts(els.showDate ? els.showDate.value : "");
  const variant = getSelectedVariant();
  const event = escapeHtml((els.showEvent && els.showEvent.value.trim()) || "NOME DO EVENTO");
  const uf = escapeHtml(((els.showUf && els.showUf.value.trim()) || "BR").toUpperCase());
  const city = escapeHtml(((els.showCity && els.showCity.value.trim()) || "SUA CIDADE").toUpperCase());
  const status = escapeHtml(((els.showStatus && els.showStatus.value.trim()) || "Show Completo").toUpperCase());

  const dripSvg =
    variant === "forest"
      ? `<svg class="agenda-drip" viewBox="0 0 212 58" preserveAspectRatio="none" aria-hidden="true">
          <path fill="currentColor" d="M0,0 L212,0 L212,10 C205,10 205,29 194,29 C183,29 182,11 170,11 C157,11 157,46 143,46 C129,46 128,10 114,10 C102,10 102,22 91,22 C80,22 79,11 66,11 C52,11 50,43 36,43 C22,43 20,12 0,12 Z" />
          <circle fill="currentColor" cx="143" cy="53.5" r="3.3" />
          <circle fill="currentColor" cx="36" cy="50.5" r="2.4" />
          <ellipse fill="rgba(255,255,255,0.16)" cx="140.5" cy="37" rx="1.6" ry="4.5" />
          <ellipse fill="rgba(255,255,255,0.16)" cx="33.5" cy="34" rx="1.4" ry="3.8" />
        </svg>`
      : `<svg class="agenda-drip" viewBox="0 0 212 58" preserveAspectRatio="none" aria-hidden="true">
          <path fill="currentColor" d="M0,0 L212,0 L212,12 C202,12 199,36 186,36 C173,36 172,10 158,10 C145,10 144,24 133,24 C122,24 121,11 108,11 C94,11 92,45 78,45 C64,45 63,11 50,11 C38,11 37,31 24,31 C11,31 10,12 0,12 Z" />
          <circle fill="currentColor" cx="78" cy="53" r="3.4" />
          <circle fill="currentColor" cx="186" cy="44.5" r="2.3" />
          <ellipse fill="rgba(255,255,255,0.16)" cx="75.5" cy="36" rx="1.6" ry="4.5" />
          <ellipse fill="rgba(255,255,255,0.16)" cx="183.5" cy="28" rx="1.3" ry="3.4" />
        </svg>`;

  els.cardPreviewSlot.innerHTML = `
    <div class="agenda-card agenda-card--${variant}">
      <div class="agenda-card-top">
        <span class="agenda-month">${escapeHtml(dateParts.month)}</span>
        <span class="agenda-event">${event}</span>
      </div>
      <div class="agenda-day">${escapeHtml(dateParts.day)}</div>
      <div class="agenda-card-bottom">
        <span class="agenda-uf">${uf}</span>
        <span class="agenda-city">${city}</span>
        <span class="agenda-status">${status}</span>
      </div>
      ${dripSvg}
    </div>
  `;
}

function resetShowForm() {
  if (!els.showForm) return;
  els.showForm.reset();
  if (els.showId) els.showId.value = "";
  if (els.showDate) els.showDate.value = getLocalTodayISO();
  if (els.showCtaAction) els.showCtaAction.value = "whatsapp";
  setSelectedVariant("olive");
  toggleCustomUrlField();

  if (els.formModeEyebrow) els.formModeEyebrow.textContent = "NOVO SHOW";
  if (els.formModeTitle) els.formModeTitle.textContent = "ADICIONAR DATA";
  if (els.saveShowBtn) els.saveShowBtn.textContent = "SALVAR SHOW";
  if (els.cancelEditBtn) els.cancelEditBtn.hidden = true;
  renderCardPreview();
}

function populateShowForm(show) {
  if (els.showId) els.showId.value = show.id;
  if (els.showDate) els.showDate.value = show.date || getLocalTodayISO();
  if (els.showUf) els.showUf.value = show.uf || "";
  if (els.showEvent) els.showEvent.value = show.event || "";
  if (els.showCity) els.showCity.value = show.city || "";
  if (els.showStatus) els.showStatus.value = show.status || "";
  if (els.showCtaAction) els.showCtaAction.value = show.ctaAction || "whatsapp";
  if (els.showCtaUrl) els.showCtaUrl.value = show.ctaUrl || "";
  setSelectedVariant(show.variant);
  toggleCustomUrlField();

  if (els.formModeEyebrow) els.formModeEyebrow.textContent = "EDITANDO SHOW";
  if (els.formModeTitle) els.formModeTitle.textContent = "ATUALIZAR DATA";
  if (els.saveShowBtn) els.saveShowBtn.textContent = "ATUALIZAR SHOW";
  if (els.cancelEditBtn) els.cancelEditBtn.hidden = false;
  renderCardPreview();
  els.showForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function translateAuthError(code) {
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "E-mail ou senha inválidos.";
    case "auth/invalid-email":
      return "Informe um e-mail válido.";
    case "auth/too-many-requests":
      return "Muitas tentativas. Aguarde alguns instantes e tente novamente.";
    case "auth/network-request-failed":
      return "Sem conexão com a internet para autenticar.";
    default:
      return "Não foi possível entrar. Verifique suas credenciais e configuração do Firebase.";
  }
}

function setupPreviewBindings() {
  if (els.showDate && !els.showDate.value) {
    els.showDate.value = getLocalTodayISO();
  }
  toggleCustomUrlField();
  renderCardPreview();

  [els.showDate, els.showUf, els.showEvent, els.showCity, els.showStatus].forEach((input) => {
    if (input) input.addEventListener("input", renderCardPreview);
  });

  document.querySelectorAll('input[name="show-variant"]').forEach((radio) => {
    radio.addEventListener("change", renderCardPreview);
  });

  if (els.showCtaAction) {
    els.showCtaAction.addEventListener("change", toggleCustomUrlField);
  }

  if (els.cancelEditBtn) {
    els.cancelEditBtn.addEventListener("click", resetShowForm);
  }
}

async function bootstrapAdmin() {
  if (els.loginSubmitBtn) els.loginSubmitBtn.disabled = true;
  setupPreviewBindings();

  if (typeof window.isResenhaFirebaseConfigured !== "function" || !window.isResenhaFirebaseConfigured()) {
    if (els.setupWarning) els.setupWarning.hidden = false;
    if (els.loginSubmitBtn) els.loginSubmitBtn.disabled = true;
    return;
  }

  const sdkVersion = window.RESENHA_FIREBASE_SDK_VERSION || "11.0.2";
  const [
    { initializeApp, getApps },
    { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut },
    { getFirestore, collection, query, orderBy, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, getDoc, runTransaction }
  ] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${sdkVersion}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${sdkVersion}/firebase-auth.js`),
    import(`https://www.gstatic.com/firebasejs/${sdkVersion}/firebase-firestore.js`)
  ]);

  const apps = getApps();
  const app = apps.length ? apps[0] : initializeApp(window.RESENHA_FIREBASE_CONFIG);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const agendaRef = collection(db, "agenda");
  if (els.loginSubmitBtn) els.loginSubmitBtn.disabled = false;

  function renderShowsList(shows) {
    cachedShows = shows;
    if (els.showsCount) els.showsCount.textContent = String(shows.length);
    if (els.importSamplesBtn) els.importSamplesBtn.hidden = false;
    if (!els.showsList) return;

    if (!shows.length) {
      els.showsList.innerHTML =
        '<p class="admin-empty-msg">Nenhuma data cadastrada no Firestore ainda. Adicione um show ao lado ou clique em "Importar exemplos".</p>';
      return;
    }

    const todayISO = getLocalTodayISO();

    els.showsList.innerHTML = shows
      .map((show) => {
        const parts = parseDateParts(show.date);
        const isPast = Boolean(show.date && show.date < todayISO);
        const rowClass = `admin-show-row ${show.variant === "forest" ? "admin-show-row--forest" : ""} ${isPast ? "is-past" : ""}`;
        return `
          <div class="${rowClass}" data-id="${escapeHtml(show.id)}">
            <div class="admin-show-info">
              <div class="admin-show-meta">
                <span class="admin-date-badge">${escapeHtml(parts.brDate)}</span>
                <span class="admin-status-tag ${isPast ? "admin-status-tag--past" : ""}">
                  ${isPast ? "Passado" : "No site"}
                </span>
              </div>
              <strong>${escapeHtml(show.event || "SHOW AO VIVO")}</strong>
              <span class="admin-show-sub">${escapeHtml(show.city || "")} • ${escapeHtml(show.uf || "")} — ${escapeHtml(show.status || "")}</span>
            </div>
            <div class="admin-show-actions">
              <button type="button" class="admin-action-btn" data-action="edit" data-id="${escapeHtml(show.id)}">Editar</button>
              <button type="button" class="admin-action-btn admin-action-btn--danger" data-action="delete" data-id="${escapeHtml(show.id)}">Excluir</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  if (els.showsList) {
    els.showsList.addEventListener("click", async (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      const action = btn.getAttribute("data-action");
      const id = btn.getAttribute("data-id");
      const targetShow = cachedShows.find((s) => s.id === id);
      if (!targetShow) return;

      if (action === "edit") {
        populateShowForm(targetShow);
      } else if (action === "delete") {
        if (!btn.classList.contains("is-confirming")) {
          btn.classList.add("is-confirming");
          btn.textContent = "Confirmar?";
          window.setTimeout(() => {
            if (btn.isConnected) {
              btn.classList.remove("is-confirming");
              btn.textContent = "Excluir";
            }
          }, 3500);
          return;
        }

        btn.disabled = true;
        try {
          await deleteDoc(doc(db, "agenda", id));
          if (els.showId && els.showId.value === id) {
            resetShowForm();
          }
          showToast("Show removido da agenda!");
        } catch (err) {
          console.error(err);
          showToast("Erro ao excluir show.");
          btn.disabled = false;
        }
      }
    });
  }

  if (els.loginForm) {
    els.loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (els.loginError) els.loginError.hidden = true;

      const email = els.loginEmail ? els.loginEmail.value.trim() : "";
      const password = els.loginPassword ? els.loginPassword.value : "";

      if (!email || !password) {
        if (els.loginError) {
          els.loginError.textContent = "Preencha e-mail e senha.";
          els.loginError.hidden = false;
        }
        return;
      }

      if (els.loginSubmitBtn) {
        els.loginSubmitBtn.disabled = true;
        els.loginSubmitBtn.textContent = "ENTRANDO...";
      }

      try {
        await signInWithEmailAndPassword(auth, email, password);
        if (els.loginPassword) els.loginPassword.value = "";
      } catch (err) {
        if (els.loginError) {
          els.loginError.textContent = translateAuthError(err && err.code);
          els.loginError.hidden = false;
        }
      } finally {
        if (els.loginSubmitBtn) {
          els.loginSubmitBtn.disabled = false;
          els.loginSubmitBtn.textContent = "ENTRAR";
        }
      }
    });
  }

  if (els.logoutBtn) {
    els.logoutBtn.addEventListener("click", async () => {
      await signOut(auth);
      showToast("Sessão encerrada.");
    });
  }

  if (els.showForm) {
    els.showForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const date = els.showDate ? els.showDate.value : "";
      const uf = els.showUf ? els.showUf.value.trim().toUpperCase() : "";
      const event = els.showEvent ? els.showEvent.value.trim().toUpperCase() : "";
      const city = els.showCity ? els.showCity.value.trim().toUpperCase() : "";
      const status = (els.showStatus && els.showStatus.value.trim()) || "Show Completo";
      const variant = getSelectedVariant();
      const ctaAction = els.showCtaAction ? els.showCtaAction.value : "whatsapp";
      const ctaUrl = ctaAction === "custom" && els.showCtaUrl ? els.showCtaUrl.value.trim() : "";

      if (!date || !uf || !event || !city) {
        showToast("Preencha data, UF, evento e cidade.");
        return;
      }

      const dateParts = parseDateParts(date);
      const payload = {
        date,
        month: dateParts.month,
        day: dateParts.day,
        uf,
        event,
        city,
        status,
        variant,
        ctaAction,
        ctaUrl,
        updatedAt: serverTimestamp()
      };
      if (!validateShow(payload)) {
        showToast("Confira a data real, os campos (até 160 caracteres) e a URL HTTP(S).");
        return;
      }

      const editingId = els.showId ? els.showId.value.trim() : "";
      if (els.saveShowBtn) els.saveShowBtn.disabled = true;

      try {
        if (editingId) {
          await updateDoc(doc(db, "agenda", editingId), payload);
          showToast("Show atualizado!");
        } else {
          await addDoc(agendaRef, {
            ...payload,
            createdAt: serverTimestamp()
          });
          showToast("Show adicionado à agenda!");
        }
        resetShowForm();
      } catch (err) {
        console.error(err);
        showToast("Erro ao salvar. Confira suas permissões no Firestore.");
      } finally {
        if (els.saveShowBtn) els.saveShowBtn.disabled = false;
      }
    });
  }

  if (els.importSamplesBtn) {
    els.importSamplesBtn.addEventListener("click", async () => {
      const sampleList = (window.RESENHA_CONFIG && window.RESENHA_CONFIG.agenda) || [];
      if (!sampleList.length) return;
      els.importSamplesBtn.disabled = true;

      try {
        const result = await importMissingSamples(buildSamples(sampleList), db, { runTransaction, doc, serverTimestamp });
        showToast(`${result.created} criados; ${result.skipped} ignorados (já existentes).`);
      } catch (err) {
        console.error(err);
        showToast("Erro ao importar exemplos.");
      } finally {
        els.importSamplesBtn.disabled = false;
      }
    });
  }

  let authGeneration = 0;
  onAuthStateChanged(auth, async (user) => {
    const generation = ++authGeneration;
    if (unsubscribeAgenda) {
      unsubscribeAgenda();
      unsubscribeAgenda = null;
    }

    if (els.authSection) els.authSection.hidden = false;
    if (els.dashboardSection) els.dashboardSection.hidden = true;
    if (els.userBar) els.userBar.hidden = true;
    cachedShows = [];
    if (user) {
      try {
        const admin = await getDoc(doc(db, "admins", user.uid));
        if (generation !== authGeneration) return;
        if (!admin.exists()) throw new Error("not-admin");
      } catch (err) {
        if (generation !== authGeneration) return;
        showPersistentError("Acesso administrativo não autorizado ou indisponível. Contate o responsável.");
        return;
      }
      if (els.authSection) els.authSection.hidden = true;
      if (els.dashboardSection) els.dashboardSection.hidden = false;
      if (els.userBar) els.userBar.hidden = false;
      if (els.userEmail) els.userEmail.textContent = user.email || "";

      const q = query(agendaRef, orderBy("date", "asc"));
      unsubscribeAgenda = onSnapshot(
        q,
        (snapshot) => {
          const items = [];
          snapshot.forEach((docSnap) => {
            items.push({ id: docSnap.id, ...(docSnap.data() || {}) });
          });
          renderShowsList(items);
        },
        (err) => {
          console.error(err);
          showToast("Erro ao carregar shows do Firestore.");
        }
      );
    } else {
      if (els.authSection) els.authSection.hidden = false;
      if (els.dashboardSection) els.dashboardSection.hidden = true;
      if (els.userBar) els.userBar.hidden = true;
      if (els.userEmail) els.userEmail.textContent = "";
      cachedShows = [];
    }
  });
}

bootstrapAdmin().catch((err) => {
  console.error(err);
  if (els.loginSubmitBtn) els.loginSubmitBtn.disabled = true;
  if (els.dashboardSection) els.dashboardSection.hidden = true;
  showPersistentError("Não foi possível iniciar o painel Firebase. Recarregue a página ou contate o responsável.");
});
