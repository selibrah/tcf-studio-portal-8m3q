(() => {
  "use strict";

  const STORAGE_KEY = "tcf_studio_portal_review_v1";
  const OUTBOX_STORAGE_KEY = "tcf_inbox_outbox_v1";
  const DELIVERY_STORAGE_KEY = "tcf_studio_portal_delivery_v1";
  const NOTE_MAX_LEN = 2000;
  const OUTBOX_MAX_ITEMS = 200;
  const AUTO_SEND_DEBOUNCE_MS = 2500;
  const VALID_STATUSES = new Set(["approved", "revision_requested", "pending"]);

  const I18N = {
    fr: {
      brandTitle: "Atelier TCF Canada",
      brandSub: "Espace privé de validation · tcf-canada.net",
      batchPill: "Lot #01 · 9 vidéos",
      installStudio: "Installer le Studio",
      heroTitle: "Revue Lot #01",
      heroInfoBtn: "Infos",
      heroLead:
        "Parcourez les 9 vidéos organiques (Yassine, Coach Karim, Claire), copiez les légendes et réponses prêtes à l'emploi, puis validez ou laissez vos notes pour le montage.",
      renderNotice:
        "État réel des médias : les 9 scripts, légendes et storyboards [A→B→C] sont prêts. Les rendus MP4 1080p démarreront dès la connexion du compte Google Flow dédié.",
      complianceFooter:
        "Plateforme indépendante de préparation au TCF Canada — non affiliée à France Éducation international (FEI) ni à Immigration, Réfugiés et Citoyenneté Canada (IRCC). Aucun score, visa ou statut de résidence permanente n'est garanti.",
      counterApproved: "Approuvées",
      counterRevision: "Révisions",
      counterNotes: "Notes",
      copySummary: "Copier le bilan",
      exportJson: "Exporter JSON",
      sendWhatsapp: "WhatsApp",
      readyFilter: "Prêtes",
      allPersonas: "Toutes",
      statusAll: "Tous statuts",
      statusApproved: "Approuvées",
      statusRevision: "À revoir",
      statusPending: "En attente",
      awaitingRender: "Script prêt · Flow 4A",
      renderedReady: "MP4 1080p prêt",
      openStoryboard: "Storyboard [A→B→C]",
      downloadMp4: "Télécharger MP4",
      captionsDrawer: "Légendes & Hashtags (IG · TT · FB)",
      scriptDrawer: "Script [A→B→C] & QA Studio",
      copyCaption: "Copier la légende",
      copied: "Copié",
      repliesTitle: "Réponses Commentaires & WhatsApp (HQ10)",
      replyPrice: "Réponse Prix",
      replyLink: "Réponse Lien",
      replySkeptic: "Réponse Sceptique",
      replyWa: "Ouverture WhatsApp",
      copyBtn: "Copier",
      approveBtn: "✓ Approuver",
      reviseBtn: "↺ Révision",
      notePlaceholder: "Votre note pour le montage, le script ou le ton…",
      saveSendBtn: "Enregistrer & Envoyer",
      savedPrefix: "Enregistré",
      notSaved: "Sauvegarde locale automatique",
      deliverySending: "Envoi...",
      deliverySentPrefix: "✓ Envoyé au Studio",
      deliveryQueued: "Hors ligne — en file d'attente",
      deliveryLocal: "Enregistré localement",
      syncSynced: "Synchronisé",
      syncSending: "Envoi...",
      syncPendingSuffix: "en attente",
      syncLocal: "Mode local",
      emptyFilter: "Aucune vidéo ne correspond à ce filtre.",
      clipA: "Clip A · Accroche 3s",
      clipB: "Clip B · Preuve / Piège",
      clipC: "Clip C · Appel à l'action",
      subtitleLabel: "Sous-titre à l'écran",
      motionLabel: "Mouvement frame 1",
      freeFact: "3 séries CO/CE gratuites · 0 inscription",
      loadError: "Impossible de charger les données du studio. Vérifiez studio_data.json.",
      exportedOk: "Sauvegarde JSON téléchargée ✓",
      exportedAndFlushed: "Sauvegarde JSON téléchargée · file synchronisée ✓",
      exportedQueuePending: "Sauvegarde JSON téléchargée · file en attente",
      sentToast: "Envoyé au Studio",
      queuedToast: "Hors ligne — mis en file d'attente",
      savedLocalToast: "Enregistré localement",
      flushedToast: "Synchronisé avec le Studio",
    },
    ar: {
      brandTitle: "أستوديو TCF Canada",
      brandSub: "فضاء خاص للمراجعة · tcf-canada.net",
      batchPill: "الدفعة #01 · 9 فيديوهات",
      installStudio: "تحميل السيستيم",
      heroTitle: "مراجعة الدفعة #01",
      heroInfoBtn: "معلومات",
      heroLead:
        "راجع الفيديوهات التسعة ديال ياسين وكوتش كريم وكلير، نسخ النصوص والردود بضغطة وحدة، وعطي الموافقة أو ملاحظاتك على كل فيديو.",
      renderNotice:
        "الحالة الحقيقية للميديا: السكريبتات والستوريبورد [A→B→C] والنصوص كلها واجدة. رندر MP4 1080p غادي يبدأ مباشرة ملي يتوصل حساب Google Flow المعزول.",
      complianceFooter:
        "منصة مستقلة للتحضير لامتحان TCF Canada — غير تابعة لـ France Éducation international (FEI) ولا لـ IRCC. لا توجد أي ضمانة لنقطة أو فيزا أو إقامة دائمة.",
      counterApproved: "موافق عليها",
      counterRevision: "تعديلات",
      counterNotes: "ملاحظات",
      copySummary: "نسخ الملخص",
      exportJson: "JSON",
      sendWhatsapp: "واتساب",
      readyFilter: "جاهزة",
      allPersonas: "الكل",
      statusAll: "جميع الحالات",
      statusApproved: "موافق عليها",
      statusRevision: "تحتاج تعديل",
      statusPending: "في الانتظار",
      awaitingRender: "سكريبت واجد · Flow 4A",
      renderedReady: "MP4 1080p واجد",
      openStoryboard: "الستوريبورد [A→B→C]",
      downloadMp4: "تحميل MP4",
      captionsDrawer: "الكابشن والهاشتاجات (IG · TT · FB)",
      scriptDrawer: "السكريبت [A→B→C] و QA",
      copyCaption: "نسخ الكابشن",
      copied: "تم النسخ",
      repliesTitle: "ردود التعليقات وواتساب (HQ10)",
      replyPrice: "رد الثمن",
      replyLink: "رد الرابط",
      replySkeptic: "رد المشكك",
      replyWa: "افتتاحية واتساب",
      copyBtn: "نسخ",
      approveBtn: "✓ موافق",
      reviseBtn: "↺ تعديل",
      notePlaceholder: "كتب ملاحظتك على المونتاج أو السكريبت أو الأسلوب…",
      saveSendBtn: "حفظ وإرسال",
      savedPrefix: "تم الحفظ",
      notSaved: "حفظ تلقائي محلي",
      deliverySending: "جاري الإرسال...",
      deliverySentPrefix: "✓ وصل للاستوديو",
      deliveryQueued: "بدون أنترنت — فلائحة الانتظار",
      deliveryLocal: "محفوظ محلياً",
      syncSynced: "متزامن",
      syncSending: "جاري الإرسال...",
      syncPendingSuffix: "فلائحة الانتظار",
      syncLocal: "وضع محلي",
      emptyFilter: "ما كاين حتى فيديو بهاد الفلتر.",
      clipA: "المقطع A · خطاف 3 ثوانٍ",
      clipB: "المقطع B · الشرح / الفخ",
      clipC: "المقطع C · الدعوة للعمل",
      subtitleLabel: "الترجمة على الشاشة",
      motionLabel: "حركة بداية اللقطة",
      freeFact: "3 سلاسل CO/CE فابور · بلا تسجيل",
      loadError: "تعذر تحميل بيانات الأستوديو. تأكد من studio_data.json.",
      exportedOk: "تم تحميل نسخة JSON ✓",
      exportedAndFlushed: "تم تحميل نسخة JSON · تمت مزامنة اللائحة ✓",
      exportedQueuePending: "تم تحميل نسخة JSON · الإرسال في الانتظار",
      sentToast: "وصل للاستوديو",
      queuedToast: "بدون أنترنت — تضاف للائحة الانتظار",
      savedLocalToast: "محفوظ محلياً",
      flushedToast: "تمت المزامنة مع الاستوديو",
    },
  };

  const state = {
    lang: "fr",
    readyOnly: false,
    personaFilter: "all",
    statusFilter: "all",
    platformByVideo: {},
    data: null,
    config: {
      studio_whatsapp_number: "",
      client_sales_whatsapp: "+33 6 03 58 20 21",
      reviewer_label: "tcf-canada.net owner",
      webhook_url: null,
    },
    reviews: {},
    deliveryByVideo: {},
    lastSentNoteByVideo: {},
    lastTriggerEl: null,
    isFlushing: false,
    pendingFlush: false,
  };

  const noteDebounceTimers = {};

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.fr[key] || key;
  }

  function safeStorage() {
    try {
      return window && window.localStorage ? window.localStorage : null;
    } catch (_err) {
      return null;
    }
  }

  function loadJsonFromStorage(storage, key, fallback) {
    if (!storage || typeof storage.getItem !== "function") return fallback;
    try {
      const raw = storage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (_err) {
      return fallback;
    }
  }

  function saveJsonToStorage(storage, key, value) {
    if (!storage || typeof storage.setItem !== "function") return false;
    try {
      storage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_err) {
      return false;
    }
  }

  function loadReviews() {
    const parsed = loadJsonFromStorage(safeStorage(), STORAGE_KEY, {});
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      state.reviews = parsed;
    }
    const delivery = loadJsonFromStorage(safeStorage(), DELIVERY_STORAGE_KEY, {});
    if (delivery && typeof delivery === "object" && !Array.isArray(delivery)) {
      Object.keys(delivery).forEach((vid) => {
        const entry = delivery[vid];
        if (entry && entry.state === "sent" && entry.at) {
          state.deliveryByVideo[vid] = { state: "sent", at: entry.at };
        }
        if (entry && typeof entry.note === "string") {
          state.lastSentNoteByVideo[vid] = entry.note;
        }
      });
    }
    const outbox = readOutbox(safeStorage());
    outbox.forEach((evt) => {
      if (evt && evt.video_id) {
        state.deliveryByVideo[evt.video_id] = { state: "queued", at: evt.client_timestamp || null };
      }
    });
  }

  function persistReviews() {
    saveJsonToStorage(safeStorage(), STORAGE_KEY, state.reviews);
  }

  function persistDelivery() {
    const snapshot = {};
    Object.keys(state.deliveryByVideo).forEach((vid) => {
      const info = state.deliveryByVideo[vid];
      if (info && info.state === "sent" && info.at) {
        snapshot[vid] = {
          state: "sent",
          at: info.at,
          note: state.lastSentNoteByVideo[vid] || "",
        };
      }
    });
    saveJsonToStorage(safeStorage(), DELIVERY_STORAGE_KEY, snapshot);
  }

  function getReview(videoId) {
    return state.reviews[videoId] || { status: "pending", note: "", updated_at: null };
  }

  function clampNote(note) {
    return String(note || "").trim().slice(0, NOTE_MAX_LEN);
  }

  function setReview(videoId, patch) {
    const prev = getReview(videoId);
    const nextNote = patch.note !== undefined ? String(patch.note).slice(0, NOTE_MAX_LEN) : prev.note;
    state.reviews[videoId] = {
      status: patch.status !== undefined && VALID_STATUSES.has(patch.status) ? patch.status : prev.status,
      note: nextNote,
      updated_at: new Date().toISOString(),
    };
    persistReviews();
    updateCounters();
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      el.hidden = true;
    }, 2200);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        showToast(t("copied"));
        return true;
      } catch (_err) {
        // Fall through to textarea fallback.
      }
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(t("copied"));
      return true;
    } catch (_err) {
      return false;
    } finally {
      document.body.removeChild(ta);
    }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function isSafeMediaUrl(url) {
    if (typeof url !== "string") return false;
    const trimmed = url.trim();
    if (!trimmed) return false;
    if (/^(javascript|data|vbscript):/i.test(trimmed)) return false;
    if (trimmed.startsWith("//")) return false;
    if (/^https:\/\//i.test(trimmed)) return true;
    if (
      trimmed.startsWith("./") ||
      trimmed.startsWith("assets/") ||
      trimmed.startsWith("videos/") ||
      trimmed.startsWith("/")
    ) {
      return !trimmed.includes(":");
    }
    return false;
  }

  function isSafeWebhookUrl(url) {
    if (typeof url !== "string") return false;
    const trimmed = url.trim();
    if (!trimmed) return false;
    if (/^(javascript|data|vbscript):/i.test(trimmed)) return false;
    if (/^https:\/\//i.test(trimmed)) return true;
    if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(trimmed)) return true;
    return false;
  }

  function sortVideosPlayableFirst(videos) {
    if (!Array.isArray(videos)) return [];
    return videos
      .map((video, idx) => ({ video, idx }))
      .sort((a, b) => {
        const aUrlOk = Boolean(a.video && isSafeMediaUrl(a.video.video_url));
        const bUrlOk = Boolean(b.video && isSafeMediaUrl(b.video.video_url));
        const aRank = aUrlOk && a.video.status === "LAW_C_SHIP_PUBLISHED" ? 0 : aUrlOk ? 1 : 2;
        const bRank = bUrlOk && b.video.status === "LAW_C_SHIP_PUBLISHED" ? 0 : bUrlOk ? 1 : 2;
        if (aRank !== bRank) return aRank - bRank;
        const aOrder = Number.isFinite(Number(a.video && a.video.order)) ? Number(a.video.order) : a.idx;
        const bOrder = Number.isFinite(Number(b.video && b.video.order)) ? Number(b.video.order) : b.idx;
        if (aOrder !== bOrder) return aOrder - bOrder;
        return a.idx - b.idx;
      })
      .map((entry) => entry.video);
  }

  function buildFeedbackEventPayload(opts) {
    const input = opts || {};
    const nowDate =
      input.now && typeof input.now.toISOString === "function" && typeof input.now.getTime === "function"
        ? input.now
        : new Date();
    const tsMs = nowDate.getTime();
    const randPart = Math.random().toString(36).slice(2, 8);
    const status = VALID_STATUSES.has(input.status) ? input.status : "pending";
    const reviewer = String(input.reviewer || state.config.reviewer_label || "tcf-canada.net owner").trim();
    const lang = input.portalLang === "ar" || input.portal_lang === "ar" ? "ar" : "fr";
    const eventId =
      typeof input.eventId === "string" && input.eventId.trim()
        ? input.eventId.trim()
        : `evt_${tsMs}_${randPart}`;

    return {
      event_id: eventId,
      video_id: String(input.videoId || input.video_id || "").trim(),
      status,
      note: clampNote(input.note),
      reviewer: reviewer || "tcf-canada.net owner",
      client_timestamp: nowDate.toISOString(),
      portal_lang: lang,
    };
  }

  function readOutbox(storage) {
    const parsed = loadJsonFromStorage(storage, OUTBOX_STORAGE_KEY, []);
    return Array.isArray(parsed) ? parsed : [];
  }

  function writeOutbox(storage, items) {
    const trimmed = Array.isArray(items) ? items.slice(-OUTBOX_MAX_ITEMS) : [];
    saveJsonToStorage(storage, OUTBOX_STORAGE_KEY, trimmed);
    return trimmed;
  }

  function enqueueOutboxEvent(storage, eventPayload) {
    const current = readOutbox(storage);
    if (!eventPayload || !eventPayload.event_id) return current;
    const exists = current.some((item) => item && item.event_id === eventPayload.event_id);
    const next = exists ? current.slice() : current.concat([eventPayload]);
    return writeOutbox(storage, next);
  }

  async function flushOutboxEvents(opts) {
    const options = opts || {};
    const storage = options.storage || safeStorage();
    const fetchFn = options.fetchFn || (typeof fetch === "function" ? fetch : null);
    const webhookUrl = options.webhookUrl !== undefined ? options.webhookUrl : state.config.webhook_url;
    const onEventSent = typeof options.onEventSent === "function" ? options.onEventSent : null;
    const onEventFailed = typeof options.onEventFailed === "function" ? options.onEventFailed : null;

    const queue = readOutbox(storage);
    if (queue.length === 0) {
      return { ok: true, sent: 0, remaining: 0, skipped: false };
    }
    if (!isSafeWebhookUrl(webhookUrl) || typeof fetchFn !== "function") {
      return { ok: false, sent: 0, remaining: queue.length, skipped: true, reason: "no_webhook_url" };
    }

    let sent = 0;
    let remainingQueue = queue.slice();

    for (let i = 0; i < queue.length; i += 1) {
      const evt = queue[i];
      try {
        const resp = await fetchFn(webhookUrl, {
          method: "POST",
          mode: "cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(evt),
        });
        if (!resp || !resp.ok) {
          const statusErr = new Error(`HTTP_${resp ? resp.status : "NO_RESPONSE"}`);
          if (onEventFailed) onEventFailed(evt, statusErr);
          return {
            ok: false,
            sent,
            remaining: remainingQueue.length,
            skipped: false,
            error: statusErr.message,
          };
        }
        sent += 1;
        remainingQueue = remainingQueue.filter((item) => item && item.event_id !== evt.event_id);
        writeOutbox(storage, remainingQueue);
        const sentAt = new Date().toISOString();
        if (onEventSent) onEventSent(evt, sentAt);
      } catch (err) {
        if (onEventFailed) onEventFailed(evt, err);
        return {
          ok: false,
          sent,
          remaining: remainingQueue.length,
          skipped: false,
          error: err && err.message ? err.message : "NETWORK_ERROR",
        };
      }
    }

    return { ok: true, sent, remaining: 0, skipped: false };
  }

  function buildWhatsappUrl(rawNumber, message) {
    const digits = String(rawNumber || "").replace(/[^\d]/g, "");
    const encoded = encodeURIComponent(message);
    return digits ? `https://wa.me/${digits}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
  }

  function formatShortTime(iso) {
    if (!iso) return "";
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString(state.lang === "ar" ? "ar-MA" : "fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (_err) {
      return "";
    }
  }

  function formatDeliveryLabel(videoId) {
    const info = state.deliveryByVideo[videoId];
    if (info && info.state === "sending") {
      return { cls: "is-sending", text: t("deliverySending") };
    }
    if (info && info.state === "queued") {
      return { cls: "is-queued", text: t("deliveryQueued") };
    }
    if (info && info.state === "sent") {
      const hhmm = formatShortTime(info.at);
      return {
        cls: "is-sent",
        text: hhmm ? `${t("deliverySentPrefix")} · ${hhmm}` : t("deliverySentPrefix"),
      };
    }
    if (info && info.state === "local") {
      const hhmm = formatShortTime(info.at);
      return {
        cls: "is-local",
        text: hhmm ? `${t("deliveryLocal")} · ${hhmm}` : t("deliveryLocal"),
      };
    }
    const rev = getReview(videoId);
    if (!isSafeWebhookUrl(state.config.webhook_url)) {
      if (rev.updated_at || rev.status !== "pending" || (rev.note && rev.note.trim())) {
        const hhmm = formatShortTime(rev.updated_at);
        return {
          cls: "is-local",
          text: hhmm ? `${t("deliveryLocal")} · ${hhmm}` : t("deliveryLocal"),
        };
      }
      return { cls: "", text: t("notSaved") };
    }
    return { cls: "", text: t("notSaved") };
  }

  function updateCardDeliveryUi(videoId, cardEl) {
    const label = formatDeliveryLabel(videoId);
    const hint = (cardEl && cardEl.querySelector(".saved-hint")) || document.getElementById(`saved-${videoId}`);
    if (!hint) return;
    hint.textContent = label.text;
    if (hint.classList && typeof hint.classList.toggle === "function") {
      hint.classList.toggle("is-sending", label.cls === "is-sending");
      hint.classList.toggle("is-sent", label.cls === "is-sent");
      hint.classList.toggle("is-queued", label.cls === "is-queued");
      hint.classList.toggle("is-local", label.cls === "is-local");
    }
    if (typeof hint.setAttribute === "function") {
      hint.setAttribute("data-delivery-state", label.cls ? label.cls.replace("is-", "") : "idle");
    }
  }

  function updateSyncStatusBar() {
    const pill = document.getElementById("syncStatusPill");
    if (!pill) return;
    const queuedCount = readOutbox(safeStorage()).length;
    const syncState = state.isFlushing
      ? "sending"
      : queuedCount > 0
      ? "pending"
      : isSafeWebhookUrl(state.config.webhook_url)
      ? "synced"
      : "local";
    if (pill.classList && typeof pill.classList.toggle === "function") {
      pill.classList.toggle("sync-pill--sending", syncState === "sending");
      pill.classList.toggle("sync-pill--pending", syncState === "pending");
      pill.classList.toggle("sync-pill--synced", syncState === "synced");
      pill.classList.toggle("sync-pill--local", syncState === "local");
    }
    pill.setAttribute("data-sync-state", syncState);
    if (syncState === "sending") {
      pill.textContent = t("syncSending");
    } else if (syncState === "pending") {
      pill.textContent = `${queuedCount} ${t("syncPendingSuffix")}`;
    } else if (syncState === "synced") {
      pill.textContent = t("syncSynced");
    } else {
      pill.textContent = t("syncLocal");
    }
  }

  async function drainOutboxLive(showToastOnSuccess) {
    if (state.isFlushing) {
      state.pendingFlush = true;
      return { ok: false, skipped: true, reason: "already_flushing" };
    }
    state.isFlushing = true;
    updateSyncStatusBar();
    let result = { ok: true, sent: 0, remaining: 0 };
    try {
      result = await flushOutboxEvents({
        storage: safeStorage(),
        webhookUrl: state.config.webhook_url,
        onEventSent: (evt, sentAt) => {
          if (evt && evt.video_id) {
            const remainingForVideo = readOutbox(safeStorage()).some((item) => item && item.video_id === evt.video_id);
            state.lastSentNoteByVideo[evt.video_id] = clampNote(evt.note);
            state.deliveryByVideo[evt.video_id] = remainingForVideo
              ? { state: "queued", at: evt.client_timestamp || sentAt }
              : { state: "sent", at: sentAt };
            persistDelivery();
            updateCardDeliveryUi(evt.video_id);
          }
        },
        onEventFailed: (evt) => {
          if (evt && evt.video_id) {
            state.deliveryByVideo[evt.video_id] = { state: "queued", at: evt.client_timestamp || null };
            updateCardDeliveryUi(evt.video_id);
          }
        },
      });
    } finally {
      state.isFlushing = false;
      updateSyncStatusBar();
    }

    if (state.pendingFlush) {
      state.pendingFlush = false;
      return drainOutboxLive(showToastOnSuccess);
    }
    if (showToastOnSuccess && result.sent > 0 && result.remaining === 0) {
      showToast(t("flushedToast"));
    }
    return result;
  }

  async function sendFeedbackEvent(videoId, opts) {
    const options = opts || {};
    const rev = getReview(videoId);
    const trimmedNote = clampNote(rev.note);
    state.lastSentNoteByVideo[videoId] = trimmedNote;

    if (!isSafeWebhookUrl(state.config.webhook_url)) {
      state.deliveryByVideo[videoId] = { state: "local", at: rev.updated_at || new Date().toISOString() };
      updateCardDeliveryUi(videoId, options.cardEl);
      updateSyncStatusBar();
      if (options.toast) showToast(t("savedLocalToast"));
      return { ok: true, mode: "local" };
    }

    const evt = buildFeedbackEventPayload({
      videoId,
      status: rev.status,
      note: trimmedNote,
      reviewer: state.config.reviewer_label || "tcf-canada.net owner",
      portalLang: state.lang,
    });

    enqueueOutboxEvent(safeStorage(), evt);
    state.deliveryByVideo[videoId] = { state: "sending", at: evt.client_timestamp };
    updateCardDeliveryUi(videoId, options.cardEl);
    updateSyncStatusBar();

    const res = await drainOutboxLive(false);
    if (res && res.reason === "already_flushing") {
      return { ok: true, mode: "sending", event: evt };
    }
    const stillQueued = readOutbox(safeStorage()).some((item) => item && item.video_id === videoId);
    if (!stillQueued && state.deliveryByVideo[videoId] && state.deliveryByVideo[videoId].state === "sent") {
      if (options.toast) showToast(t("sentToast"));
      return { ok: true, mode: "remote", event: evt };
    }
    state.deliveryByVideo[videoId] = { state: "queued", at: evt.client_timestamp };
    updateCardDeliveryUi(videoId, options.cardEl);
    updateSyncStatusBar();
    if (options.toast) showToast(t("queuedToast"));
    return { ok: false, mode: "queued", event: evt, error: res.error || "OFFLINE" };
  }

  function clearNoteTimer(videoId) {
    if (noteDebounceTimers[videoId]) {
      window.clearTimeout(noteDebounceTimers[videoId]);
      delete noteDebounceTimers[videoId];
    }
  }

  function flushNoteIfDirty(videoId, cardEl) {
    clearNoteTimer(videoId);
    const currentNote = clampNote(getReview(videoId).note);
    const lastSent = state.lastSentNoteByVideo[videoId] || "";
    if (currentNote === lastSent) return;
    sendFeedbackEvent(videoId, { cardEl, toast: false });
  }

  function updateHeaderReadiness() {
    const pill = document.getElementById("batchStatusPill");
    if (!pill || !state.data) return;
    const videos = Array.isArray(state.data.videos) ? state.data.videos : [];
    const totalCount = videos.length;
    const renderedCount = videos.filter((v) => isSafeMediaUrl(v.video_url)).length;
    if (renderedCount > 0) {
      pill.textContent =
        state.lang === "ar"
          ? `${renderedCount}/${totalCount} جاهزة`
          : `${renderedCount}/${totalCount} Prêtes`;
      if (pill.classList && typeof pill.classList.toggle === "function") {
        pill.classList.toggle("is-live", true);
      }
    } else {
      pill.textContent = t("batchPill");
      if (pill.classList && typeof pill.classList.toggle === "function") {
        pill.classList.toggle("is-live", false);
      }
    }
  }

  function updateRenderNotice() {
    const notice = document.getElementById("renderNotice");
    const noticeText = document.getElementById("renderNoticeText");
    if (!notice || !noticeText) return;
    const videos = state.data && Array.isArray(state.data.videos) ? state.data.videos : [];
    const totalCount = videos.length;
    const renderedCount = videos.filter((v) => isSafeMediaUrl(v.video_url)).length;
    if (totalCount > 0 && renderedCount === totalCount) {
      notice.hidden = true;
      updateHeaderReadiness();
      return;
    }
    notice.hidden = false;
    if (renderedCount > 0) {
      noticeText.textContent =
        state.lang === "ar"
          ? `${renderedCount}/${totalCount} فيديوهات 1080p جاهزة للعرض الفوري — الباقي قيد الرندر.`
          : `${renderedCount}/${totalCount} vidéos 1080p prêtes à lire — les autres scripts attendent le rendu.`;
    } else {
      noticeText.textContent = t("renderNotice");
    }
    updateHeaderReadiness();
  }

  function applyStaticI18n() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    });
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      const active = btn.getAttribute("data-lang") === state.lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    updateHeaderReadiness();
    updateSyncStatusBar();
  }

  function renderFacts() {
    const host = document.getElementById("factsStrip");
    if (!host || !state.data) return;
    const inv = state.data.verified_site_facts.inventory;
    const prices = state.data.verified_site_facts.pricing_usd;
    const chips = [
      { text: t("freeFact"), free: true },
      { text: `${inv.co_series} CO · ${inv.ce_series} CE · ${inv.ee_prompts} EE · ${inv.eo_prompts} EO`, free: false },
      { text: `${inv.c1_c2_models} modèles C1/C2 · ${inv.exam_topics_edition}`, free: false },
      { text: `$${prices.pack_5_jours} · $${prices.pack_1_mois} · $${prices.pack_2_mois}`, free: false },
    ];
    host.innerHTML = chips
      .map(
        (c) =>
          `<span class="fact-chip${c.free ? " fact-chip--free" : ""}" dir="ltr">${escapeHtml(c.text)}</span>`
      )
      .join("");
  }

  function renderFilters() {
    if (!state.data) return;
    const personaHost = document.getElementById("personaFilters");
    const statusHost = document.getElementById("reviewFilters");
    if (!personaHost || !statusHost) return;
    const videos = Array.isArray(state.data.videos) ? state.data.videos : [];
    const readyCount = videos.filter((v) => isSafeMediaUrl(v.video_url)).length;
    const revCount = videos.filter((v) => getReview(v.id).status === "revision_requested").length;

    const activePersonas = (state.data.personas || []).filter((p) => p.status === "ACTIVE_BATCH_01");
    const primaryButtons = [
      {
        type: "ready",
        id: "ready",
        label: `${t("readyFilter")} (${readyCount})`,
        active: state.readyOnly,
        extraClass: " filter-pill--ready",
      },
      {
        type: "persona",
        id: "all",
        label: `${t("allPersonas")} (${videos.length})`,
        active: !state.readyOnly && state.personaFilter === "all" && state.statusFilter === "all",
        extraClass: "",
      },
      ...activePersonas.map((p) => ({
        type: "persona",
        id: p.id,
        label: `${p.name} (${videos.filter((v) => v.persona_id === p.id).length})`,
        active: !state.readyOnly && state.personaFilter === p.id,
        extraClass: "",
      })),
    ];

    personaHost.innerHTML = primaryButtons
      .map((b) => {
        const attr = b.type === "ready" ? 'data-quick="ready"' : `data-persona="${escapeHtml(b.id)}"`;
        return `<button type="button" class="filter-pill${b.extraClass}${
          b.active ? " is-active" : ""
        }" ${attr} aria-pressed="${b.active ? "true" : "false"}">${escapeHtml(b.label)}</button>`;
      })
      .join("");

    const statusButtons = [
      {
        id: "revision_requested",
        label: revCount > 0 ? `${t("statusRevision")} (${revCount})` : t("statusRevision"),
      },
      { id: "approved", label: t("statusApproved") },
      { id: "pending", label: t("statusPending") },
      { id: "all", label: t("statusAll") },
    ];

    statusHost.innerHTML = statusButtons
      .map(
        (b) =>
          `<button type="button" class="filter-pill${
            !state.readyOnly && state.statusFilter === b.id ? " is-active" : ""
          }" data-status="${escapeHtml(b.id)}" aria-pressed="${
            !state.readyOnly && state.statusFilter === b.id ? "true" : "false"
          }">${escapeHtml(b.label)}</button>`
      )
      .join("");
  }

  function updateCounters() {
    if (!state.data) return;
    let approved = 0;
    let revision = 0;
    let notes = 0;
    (state.data.videos || []).forEach((v) => {
      const r = getReview(v.id);
      if (r.status === "approved") approved += 1;
      if (r.status === "revision_requested") revision += 1;
      if (r.note && r.note.trim().length > 0) notes += 1;
    });
    const elApp = document.getElementById("countApproved");
    const elRev = document.getElementById("countRevision");
    const elNotes = document.getElementById("countNotes");
    if (elApp) elApp.textContent = String(approved);
    if (elRev) elRev.textContent = String(revision);
    if (elNotes) elNotes.textContent = String(notes);
    updateSyncStatusBar();
  }

  function renderReplyRow(videoId, replyKey, label, text) {
    return `
      <div class="reply-item">
        <div class="reply-head">
          <span class="reply-label">${escapeHtml(label)}</span>
          <button type="button" class="btn-mini" data-action="copy-reply" data-id="${escapeHtml(
            videoId
          )}" data-reply="${escapeHtml(replyKey)}">${escapeHtml(t("copyBtn"))}</button>
        </div>
        <p class="reply-copy"><bdi dir="auto">${escapeHtml(text)}</bdi></p>
      </div>`;
  }

  function renderCompactClips(video) {
    const clips = video && video.clips ? video.clips : null;
    if (!clips) return "";
    const slots = [
      { key: "clip_a_hook", label: t("clipA") },
      { key: "clip_b_proof", label: t("clipB") },
      { key: "clip_c_cta", label: t("clipC") },
    ];
    return slots
      .filter((s) => clips[s.key])
      .map((s) => {
        const c = clips[s.key];
        return `
          <div class="qa-clip-item">
            <div class="qa-clip-head">
              <span>${escapeHtml(s.label)}</span>
              <span dir="ltr">${escapeHtml(String(c.duration_s || ""))}s · 1.00x</span>
            </div>
            <p class="qa-clip-script"><bdi dir="auto">${escapeHtml(c.spoken_script || "")}</bdi></p>
          </div>`;
      })
      .join("");
  }

  function renderVideos() {
    const grid = document.getElementById("videoGrid");
    if (!grid || !state.data) return;

    const ordered = sortVideosPlayableFirst(state.data.videos || []);
    const filtered = ordered.filter((v) => {
      if (state.readyOnly && !isSafeMediaUrl(v.video_url)) return false;
      if (state.personaFilter !== "all" && v.persona_id !== state.personaFilter) return false;
      if (state.statusFilter !== "all" && getReview(v.id).status !== state.statusFilter) return false;
      return true;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="empty-state">${escapeHtml(t("emptyFilter"))}</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((v) => {
        const rev = getReview(v.id);
        const plat = state.platformByVideo[v.id] || "instagram_reels";
        const captions = v.captions || {};
        const caption = captions[plat] || "";
        const hashtags = Array.isArray(v.hashtags) ? v.hashtags.join(" ") : "";
        const replies = v.hq10_voss_replies || {};
        const title = state.lang === "ar" ? v.title_ar : v.title_fr;
        const angle = state.lang === "ar" ? v.angle_label_ar : v.angle_label_fr;
        const safeVideoUrl = isSafeMediaUrl(v.video_url) ? v.video_url.trim() : null;
        const safeDownloadUrl = isSafeMediaUrl(v.download_url) ? v.download_url.trim() : null;
        const safePosterUrl = isSafeMediaUrl(v.portal_ref_image) ? v.portal_ref_image.trim() : "";
        const isLive = Boolean(safeVideoUrl);
        const delivery = formatDeliveryLabel(v.id);
        const noteVal = rev.note || "";
        const lawCScore =
          v.law_c_score !== null && v.law_c_score !== undefined && Number.isFinite(Number(v.law_c_score))
            ? Number(v.law_c_score).toFixed(1)
            : null;

        const stageHtml = isLive
          ? `<div class="stage-wrap stage-wrap--video">
              <video class="stage-video" controls playsinline preload="metadata" poster="${escapeHtml(
                safePosterUrl
              )}" src="${escapeHtml(safeVideoUrl)}"></video>
            </div>`
          : `<div class="stage-wrap stage-wrap--portrait">
              <img class="stage-portrait" src="${escapeHtml(safePosterUrl)}" alt="${escapeHtml(
                v.persona_name
              )}" loading="lazy">
            </div>`;

        const cardStateClass =
          (isLive ? " is-playable" : "") +
          (rev.status === "approved"
            ? " is-approved"
            : rev.status === "revision_requested"
            ? " is-revision"
            : "");

        const deliveryStateAttr = delivery.cls ? delivery.cls.replace("is-", "") : "idle";

        return `
        <article class="video-card${cardStateClass}" data-video-id="${escapeHtml(v.id)}">
          ${stageHtml}

          <div class="card-meta">
            <div class="meta-badges">
              <span class="persona-tag"><span class="persona-dot persona-dot--${escapeHtml(
                v.persona_id || ""
              )}" aria-hidden="true"></span>${escapeHtml(v.persona_name)}</span>
              <span class="status-badge${isLive ? " status-badge--live" : ""}">${escapeHtml(
                isLive ? t("renderedReady") : t("awaitingRender")
              )}</span>
              ${
                lawCScore
                  ? `<span class="score-pill" dir="ltr">Law C · ${escapeHtml(lawCScore)}</span>`
                  : ""
              }
              <span class="duration-badge" dir="ltr">00:${String(v.target_duration_s || 0).padStart(2, "0")}</span>
            </div>
            <h2 class="card-title"><bdi dir="auto">${escapeHtml(title)}</bdi></h2>
            <div class="card-submeta">
              <span class="angle-tag"><bdi dir="auto">${escapeHtml(angle)}</bdi></span>
              <span class="offer-line"><bdi dir="auto">${escapeHtml(v.offer_focus || "")}</bdi></span>
            </div>
          </div>

          <div class="card-body">
            <div class="review-zone">
              <div class="verdict-row">
                <button type="button" class="verdict-btn verdict-btn--approve${
                  rev.status === "approved" ? " is-selected" : ""
                }" data-action="verdict" data-id="${escapeHtml(v.id)}" data-verdict="approved" aria-pressed="${
                  rev.status === "approved" ? "true" : "false"
                }">${escapeHtml(t("approveBtn"))}</button>
                <button type="button" class="verdict-btn verdict-btn--revise${
                  rev.status === "revision_requested" ? " is-selected" : ""
                }" data-action="verdict" data-id="${escapeHtml(
                  v.id
                )}" data-verdict="revision_requested" aria-pressed="${
                  rev.status === "revision_requested" ? "true" : "false"
                }">${escapeHtml(t("reviseBtn"))}</button>
              </div>

              <div class="note-wrap">
                <textarea class="note-input" maxlength="${NOTE_MAX_LEN}" data-action="note" data-id="${escapeHtml(
                  v.id
                )}" placeholder="${escapeHtml(t("notePlaceholder"))}">${escapeHtml(noteVal)}</textarea>
                <div class="note-meta-row">
                  <span class="saved-hint${delivery.cls ? " " + delivery.cls : ""}" id="saved-${escapeHtml(
                    v.id
                  )}" data-delivery-state="${escapeHtml(deliveryStateAttr)}">${escapeHtml(delivery.text)}</span>
                  <span class="char-counter${noteVal.length >= 1800 ? " is-near-limit" : ""}" id="chars-${escapeHtml(
                    v.id
                  )}" dir="ltr">${noteVal.length}/${NOTE_MAX_LEN}</span>
                </div>
                <button type="button" class="btn-save-send" data-action="save-note" data-id="${escapeHtml(
                  v.id
                )}">${escapeHtml(t("saveSendBtn"))}</button>
              </div>
            </div>

            <div class="card-drawers">
              <details class="card-drawer">
                <summary>${escapeHtml(t("captionsDrawer"))}</summary>
                <div class="drawer-content">
                  <div class="caption-box">
                    <div class="tabs-row">
                      <div class="platform-tabs" role="tablist">
                        <button type="button" class="tab-btn${
                          plat === "instagram_reels" ? " is-active" : ""
                        }" data-action="tab" data-id="${escapeHtml(v.id)}" data-platform="instagram_reels">Instagram</button>
                        <button type="button" class="tab-btn${
                          plat === "tiktok" ? " is-active" : ""
                        }" data-action="tab" data-id="${escapeHtml(v.id)}" data-platform="tiktok">TikTok</button>
                        <button type="button" class="tab-btn${
                          plat === "facebook_reels" ? " is-active" : ""
                        }" data-action="tab" data-id="${escapeHtml(v.id)}" data-platform="facebook_reels">Facebook</button>
                      </div>
                      <button type="button" class="btn-mini" data-action="copy-caption" data-id="${escapeHtml(
                        v.id
                      )}">${escapeHtml(t("copyCaption"))}</button>
                    </div>
                    <p class="caption-text"><bdi dir="auto">${escapeHtml(caption)}</bdi></p>
                    <p class="hashtags" dir="ltr">${escapeHtml(hashtags)}</p>
                  </div>
                </div>
              </details>

              <details class="card-drawer hq10-drawer">
                <summary>${escapeHtml(t("repliesTitle"))}</summary>
                <div class="reply-list">
                  ${renderReplyRow(v.id, "comment_price_reply", t("replyPrice"), replies.comment_price_reply)}
                  ${renderReplyRow(v.id, "comment_link_reply", t("replyLink"), replies.comment_link_reply)}
                  ${renderReplyRow(v.id, "comment_skeptic_reply", t("replySkeptic"), replies.comment_skeptic_reply)}
                  ${renderReplyRow(v.id, "whatsapp_opener", t("replyWa"), replies.whatsapp_opener)}
                </div>
              </details>

              <details class="card-drawer">
                <summary>${escapeHtml(t("scriptDrawer"))}</summary>
                <div class="drawer-content">
                  <div class="qa-meta-row" dir="ltr">
                    <span>${escapeHtml(v.id)}</span>
                    ${v.language ? `<span>· ${escapeHtml(v.language)}</span>` : ""}
                    ${v.law_c_verdict ? `<span>· ${escapeHtml(v.law_c_verdict)}</span>` : ""}
                    ${lawCScore ? `<span>· ${escapeHtml(lawCScore)}/100</span>` : ""}
                  </div>
                  <div class="qa-clip-list">${renderCompactClips(v)}</div>
                  <div class="qa-actions-row">
                    <button type="button" class="btn-mini" data-action="storyboard" data-id="${escapeHtml(
                      v.id
                    )}">${escapeHtml(t("openStoryboard"))}</button>
                    ${
                      isLive && safeDownloadUrl
                        ? `<a class="btn-mini" href="${escapeHtml(safeDownloadUrl)}" download>${escapeHtml(
                            t("downloadMp4")
                          )}</a>`
                        : ""
                    }
                  </div>
                </div>
              </details>
            </div>
          </div>
        </article>`;
      })
      .join("");
  }

  function openStoryboard(videoId, triggerEl) {
    if (!state.data) return;
    const video = (state.data.videos || []).find((v) => v.id === videoId);
    if (!video || !video.clips) return;
    state.lastTriggerEl = triggerEl || null;

    const modal = document.getElementById("storyboardModal");
    document.getElementById("modalMeta").textContent = `${video.persona_name} · ${video.id} · ${video.target_duration_s}s`;
    document.getElementById("modalTitle").textContent = state.lang === "ar" ? video.title_ar : video.title_fr;

    const slots = [
      { key: "clip_a_hook", label: t("clipA") },
      { key: "clip_b_proof", label: t("clipB") },
      { key: "clip_c_cta", label: t("clipC") },
    ];

    document.getElementById("modalBody").innerHTML = slots
      .filter((s) => video.clips[s.key])
      .map((s) => {
        const c = video.clips[s.key];
        return `
        <section class="clip-block">
          <div class="clip-head">
            <span class="clip-slot">${escapeHtml(s.label)}</span>
            <span class="clip-dur" dir="ltr">${escapeHtml(String(c.duration_s))}s · 1.00x</span>
          </div>
          <p class="clip-script"><bdi dir="auto">${escapeHtml(c.spoken_script)}</bdi></p>
          <p class="clip-sub"><strong>${escapeHtml(t("subtitleLabel"))} :</strong> <bdi dir="auto">${escapeHtml(
            c.onscreen_subtitle
          )}</bdi></p>
          <p class="clip-motion">${escapeHtml(t("motionLabel"))} : ${escapeHtml(c.l20_frame1_motion)}</p>
        </section>`;
      })
      .join("");

    modal.hidden = false;
    document.getElementById("closeModalBtn").focus();
  }

  function closeStoryboard() {
    const modal = document.getElementById("storyboardModal");
    modal.hidden = true;
    if (state.lastTriggerEl && typeof state.lastTriggerEl.focus === "function") {
      state.lastTriggerEl.focus();
    }
  }

  function buildExportPayload() {
    const items = (state.data.videos || []).map((v) => {
      const r = getReview(v.id);
      return {
        video_id: v.id,
        status: r.status,
        note: clampNote(r.note),
        updated_at: r.updated_at,
      };
    });
    const approved = items.filter((i) => i.status === "approved").length;
    const revision = items.filter((i) => i.status === "revision_requested").length;
    const pending = items.filter((i) => i.status === "pending").length;
    const notesCount = items.filter((i) => i.note.length > 0).length;

    return {
      schema_version: "1.0.0",
      studio: "station-tcf-canada",
      batch_id: state.data.batch_id,
      exported_at: new Date().toISOString(),
      reviewer: state.config.reviewer_label || "tcf-canada.net owner",
      summary: {
        total: items.length,
        approved,
        revision_requested: revision,
        pending,
        notes_count: notesCount,
      },
      items,
    };
  }

  function buildWhatsappSummaryText() {
    const payload = buildExportPayload();
    const lines = [
      `Retour Revue TCF Canada — ${state.data.batch_id}`,
      `Approuvées: ${payload.summary.approved}/${payload.summary.total} | Révisions: ${payload.summary.revision_requested} | Notes: ${payload.summary.notes_count}`,
      "",
    ];
    payload.items.forEach((item) => {
      if (item.status === "pending" && !item.note) return;
      const mark = item.status === "approved" ? "OK" : item.status === "revision_requested" ? "REVISION" : "NOTE";
      lines.push(`- ${item.video_id} [${mark}]${item.note ? `: ${item.note}` : ""}`);
    });
    return lines.join("\n");
  }

  async function handleExportJson() {
    const payload = buildExportPayload();
    const jsonText = JSON.stringify(payload, null, 2);

    const blob = new Blob([jsonText], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tcf_portal_feedback_${state.data.batch_id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    if (isSafeWebhookUrl(state.config.webhook_url) && readOutbox(safeStorage()).length > 0) {
      const flushRes = await drainOutboxLive(false);
      if (flushRes && flushRes.sent > 0 && flushRes.remaining === 0) {
        showToast(t("exportedAndFlushed"));
      } else if (flushRes && flushRes.remaining > 0 && !flushRes.skipped) {
        showToast(t("exportedQueuePending"));
      } else {
        showToast(t("exportedOk"));
      }
      return;
    }

    showToast(t("exportedOk"));
  }

  function bindEvents() {
    const heroToggle = document.getElementById("heroToggleBtn");
    if (heroToggle) {
      heroToggle.addEventListener("click", () => {
        const hero = document.getElementById("heroSection");
        if (!hero) return;
        const nextOpen = !hero.classList.contains("is-expanded");
        hero.classList.toggle("is-expanded", nextOpen);
        heroToggle.setAttribute("aria-expanded", nextOpen ? "true" : "false");
      });
    }

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.lang = btn.getAttribute("data-lang") || "fr";
        applyStaticI18n();
        updateRenderNotice();
        renderFacts();
        renderFilters();
        renderVideos();
      });
    });

    document.getElementById("personaFilters").addEventListener("click", (e) => {
      const quickBtn = e.target.closest("[data-quick]");
      if (quickBtn && quickBtn.getAttribute("data-quick") === "ready") {
        state.readyOnly = true;
        state.personaFilter = "all";
        state.statusFilter = "all";
        renderFilters();
        renderVideos();
        return;
      }
      const btn = e.target.closest("[data-persona]");
      if (!btn) return;
      state.readyOnly = false;
      state.personaFilter = btn.getAttribute("data-persona") || "all";
      if (state.personaFilter === "all") {
        state.statusFilter = "all";
      }
      renderFilters();
      renderVideos();
    });

    document.getElementById("reviewFilters").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-status]");
      if (!btn) return;
      state.readyOnly = false;
      state.statusFilter = btn.getAttribute("data-status") || "all";
      renderFilters();
      renderVideos();
    });

    const grid = document.getElementById("videoGrid");
    grid.addEventListener("click", (e) => {
      const target = e.target.closest("[data-action]");
      if (!target || !state.data) return;
      const action = target.getAttribute("data-action");
      const id = target.getAttribute("data-id");
      const video = (state.data.videos || []).find((v) => v.id === id);
      if (!video) return;

      if (action === "storyboard") {
        openStoryboard(id, target);
      } else if (action === "tab") {
        const plat = target.getAttribute("data-platform") || "instagram_reels";
        state.platformByVideo[id] = plat;
        const card = target.closest(".video-card");
        if (card) {
          card.querySelectorAll('.tab-btn[data-action="tab"]').forEach((btn) => {
            const active = btn.getAttribute("data-platform") === plat;
            btn.classList.toggle("is-active", active);
            btn.setAttribute("aria-selected", active ? "true" : "false");
          });
          const captionEl = card.querySelector(".caption-text bdi") || card.querySelector(".caption-text");
          if (captionEl) {
            captionEl.textContent = (video.captions && video.captions[plat]) || "";
          }
        }
      } else if (action === "copy-caption") {
        const plat = state.platformByVideo[id] || "instagram_reels";
        const full = `${(video.captions && video.captions[plat]) || ""}\n\n${(video.hashtags || []).join(" ")}`;
        copyText(full);
      } else if (action === "copy-reply") {
        const rk = target.getAttribute("data-reply");
        copyText((video.hq10_voss_replies && video.hq10_voss_replies[rk]) || "");
      } else if (action === "verdict") {
        const chosen = target.getAttribute("data-verdict");
        const current = getReview(id).status;
        const nextStatus = current === chosen ? "pending" : chosen;
        const card = target.closest(".video-card");
        const ta = card ? card.querySelector(".note-input") : null;
        const patch = { status: nextStatus };
        if (ta && typeof ta.value === "string") {
          patch.note = ta.value;
        }
        clearNoteTimer(id);
        setReview(id, patch);
        if (card) {
          card.classList.toggle("is-approved", nextStatus === "approved");
          card.classList.toggle("is-revision", nextStatus === "revision_requested");
          card.querySelectorAll('.verdict-btn[data-action="verdict"]').forEach((btn) => {
            const isSelected = btn.getAttribute("data-verdict") === nextStatus;
            btn.classList.toggle("is-selected", isSelected);
            btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
          });
        }
        updateCardDeliveryUi(id, card);
        sendFeedbackEvent(id, { cardEl: card, toast: true });
      } else if (action === "save-note") {
        const card = target.closest(".video-card");
        const ta = card ? card.querySelector(".note-input") : null;
        if (ta) {
          clearNoteTimer(id);
          setReview(id, { note: ta.value });
          const counter = card ? card.querySelector(".char-counter") : null;
          if (counter) {
            const len = Math.min(NOTE_MAX_LEN, String(ta.value || "").length);
            counter.textContent = `${len}/${NOTE_MAX_LEN}`;
            counter.classList.toggle("is-near-limit", len >= 1800);
          }
          updateCardDeliveryUi(id, card);
          sendFeedbackEvent(id, { cardEl: card, toast: true });
        }
      }
    });

    grid.addEventListener("input", (e) => {
      const ta = e.target.closest(".note-input");
      if (!ta) return;
      const id = ta.getAttribute("data-id");
      if (!id) return;
      const card = ta.closest(".video-card");
      setReview(id, { note: ta.value });
      const counter = (card && card.querySelector(".char-counter")) || document.getElementById(`chars-${id}`);
      if (counter) {
        const len = Math.min(NOTE_MAX_LEN, String(ta.value || "").length);
        counter.textContent = `${len}/${NOTE_MAX_LEN}`;
        counter.classList.toggle("is-near-limit", len >= 1800);
      }
      updateCardDeliveryUi(id, card);
      clearNoteTimer(id);
      noteDebounceTimers[id] = window.setTimeout(() => {
        flushNoteIfDirty(id, card);
      }, AUTO_SEND_DEBOUNCE_MS);
    });

    grid.addEventListener("focusout", (e) => {
      const ta = e.target.closest(".note-input");
      if (!ta) return;
      const id = ta.getAttribute("data-id");
      if (!id) return;
      const card = ta.closest(".video-card");
      setReview(id, { note: ta.value });
      flushNoteIfDirty(id, card);
    });

    if (typeof window.addEventListener === "function") {
      window.addEventListener("online", () => {
        drainOutboxLive(true);
      });
    }

    document.getElementById("closeModalBtn").addEventListener("click", closeStoryboard);
    document.getElementById("storyboardModal").addEventListener("click", (e) => {
      if (e.target.id === "storyboardModal") closeStoryboard();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !document.getElementById("storyboardModal").hidden) {
        closeStoryboard();
      }
    });

    document.getElementById("copySummaryBtn").addEventListener("click", () => {
      copyText(buildWhatsappSummaryText());
    });

    document.getElementById("exportJsonBtn").addEventListener("click", handleExportJson);

    document.getElementById("sendWhatsappBtn").addEventListener("click", () => {
      const url = buildWhatsappUrl(state.config.studio_whatsapp_number, buildWhatsappSummaryText());
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }

  async function init() {
    loadReviews();
    bindEvents();
    try {
      const [dataResp, cfgResp] = await Promise.all([
        fetch("data/studio_data.json", { cache: "no-store" }),
        fetch("data/portal_config.json", { cache: "no-store" }).catch(() => null),
      ]);
      if (!dataResp.ok) throw new Error(`HTTP ${dataResp.status}`);
      state.data = await dataResp.json();
      if (cfgResp && cfgResp.ok) {
        const loadedCfg = await cfgResp.json();
        state.config = { ...state.config, ...loadedCfg };
        if (loadedCfg.default_language === "ar" || loadedCfg.default_language === "fr") {
          state.lang = loadedCfg.default_language;
        }
      }
      applyStaticI18n();
      updateRenderNotice();
      renderFacts();
      renderFilters();
      renderVideos();
      updateCounters();
      if (isSafeWebhookUrl(state.config.webhook_url) && readOutbox(safeStorage()).length > 0) {
        drainOutboxLive(false);
      }
    } catch (_err) {
      document.getElementById("videoGrid").innerHTML = `<div class="empty-state">${escapeHtml(
        t("loadError")
      )}</div>`;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      OUTBOX_STORAGE_KEY,
      sortVideosPlayableFirst,
      buildFeedbackEventPayload,
      enqueueOutboxEvent,
      flushOutboxEvents,
      isSafeMediaUrl,
      isSafeWebhookUrl,
      buildWhatsappUrl,
    };
  }
})();
