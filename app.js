(() => {
  "use strict";

  const STORAGE_KEY = "tcf_studio_portal_review_v1";
  const OUTBOX_STORAGE_KEY = "tcf_inbox_outbox_v1";
  const DELIVERY_STORAGE_KEY = "tcf_studio_portal_delivery_v1";
  const GLOBAL_FEEDBACK_VIDEO_ID = "TCF_B01_CLAIRE_GLOBAL";
  const NOTE_MAX_LEN = 2000;
  const OUTBOX_MAX_ITEMS = 200;
  const AUTO_SEND_DEBOUNCE_MS = 2500;
  const CHIP_BATCH_DEBOUNCE_MS = 600;
  const VALID_STATUSES = new Set(["approved", "revision_requested", "pending"]);
  const VALID_MOODS = new Set(["parfait", "tres_bien", "presque", "a_refaire"]);
  const ASPECT_KEYS = ["hook", "voice", "subtitles", "offer_cta"];
  const MAX_QUICK_TAGS = 20;
  const MAX_TIMESTAMPS = 25;
  const MAX_TIMESTAMP_SEC = 600;
  const SAFE_TAG_RE = /^[a-z0-9_-]{2,48}$/;
  const TIMESTAMP_LABEL_RE = /^\d{1,2}:\d{2}$/;

  const MOOD_OPTIONS = [
    { id: "parfait", rating: 5, emoji: "🔥", fr: "Parfait", ar: "ناضي" },
    { id: "tres_bien", rating: 4, emoji: "👍", fr: "Très bien", ar: "مزيان بزاف" },
    { id: "presque", rating: 3, emoji: "🔧", fr: "Presque", ar: "قريب" },
    { id: "a_refaire", rating: 1, emoji: "🔄", fr: "À refaire", ar: "خاصو يتعاود" },
  ];

  const MOOD_BY_ID = Object.fromEntries(MOOD_OPTIONS.map((m) => [m.id, m]));

  const ASPECT_PILLARS = [
    { key: "hook", fr: "Accroche 3s", ar: "البداية 3 ثوانٍ" },
    { key: "voice", fr: "Voix & Accent", ar: "الصوت واللكنة" },
    { key: "subtitles", fr: "Sous-titres", ar: "السوطيتر" },
    { key: "offer_cta", fr: "Offre / CTA", ar: "العرض / CTA" },
  ];

  const FEEDBACK_QUICK_TAGS = [
    // Points forts (Love)
    { id: "hook_strong", group: "love", emoji: "🔥", fr: "Accroche forte", ar: "بداية واعرة" },
    { id: "voice_natural", group: "love", emoji: "🎙️", fr: "Voix très naturelle", ar: "صوت طبيعي بزاف" },
    { id: "look_claire_ok", group: "love", emoji: "👩", fr: "Look Claire validé", ar: "ستايل كلير زوين" },
    { id: "subtitles_clear", group: "love", emoji: "📝", fr: "Sous-titres lisibles", ar: "الكتابة واضحة" },
    { id: "offer_clear", group: "love", emoji: "💰", fr: "Offre claire", ar: "العرض واضح" },
    { id: "ready_to_publish", group: "love", emoji: "🚀", fr: "Prêt à publier", ar: "جاهزة للنشر" },
    // À ajuster (Tweak)
    { id: "more_dynamic", group: "tweak", emoji: "⚡", fr: "Plus dynamique", ar: "ديناميك كثر" },
    { id: "shorter", group: "tweak", emoji: "✂️", fr: "Plus court", ar: "قصر شوية" },
    { id: "adjust_script", group: "tweak", emoji: "🗣️", fr: "Ajuster le script", ar: "عدل السكريبت" },
    { id: "adjust_subtitles", group: "tweak", emoji: "💬", fr: "Ajuster sous-titres", ar: "عدل السوطيتر" },
    { id: "adjust_cta_price", group: "tweak", emoji: "🎯", fr: "Ajuster le CTA / message", ar: "عدل الدعوة للعمل" },
    { id: "add_whatsapp", group: "tweak", emoji: "📱", fr: "Ajouter WhatsApp", ar: "زيد واتساب" },
    { id: "test_other_hook", group: "tweak", emoji: "🔁", fr: "Tester autre accroche", ar: "جرب بداية أخرى" },
  ];

  const GLOBAL_DIRECTION_TAGS = [
    { id: "more_claire_videos", emoji: "👩", fr: "Plus de vidéos Claire", ar: "فيديوهات كثر ديال كلير" },
    { id: "focus_free_3_series", emoji: "🎁", fr: "Mettre en avant les 4 épreuves", ar: "ركز على الاختبارات الأربعة" },
    { id: "focus_whatsapp", emoji: "📱", fr: "Plus d'appels WhatsApp", ar: "زيد واتساب كثر" },
    { id: "tone_more_pro", emoji: "🎓", fr: "Ton plus pro", ar: "أسلوب بروفيسيونيل كثر" },
    { id: "tone_more_warm", emoji: "☀️", fr: "Ton plus chaleureux", ar: "أسلوب قريب ودافئ" },
    { id: "ready_next_batch", emoji: "🚀", fr: "OK pour le prochain lot", ar: "موافق على الدفعة الجاية" },
  ];

  const NOTE_STARTERS = [
    { id: "ok_as_is", emoji: "✅", fr: "Validé tel quel", ar: "مزيان هكا" },
    { id: "cut_end", emoji: "✂️", fr: "Coupe la fin", ar: "قطع اللخر" },
    { id: "change_text", emoji: "💬", fr: "Change le texte affiché", ar: "بدل النص اللي كيبان" },
    { id: "highlight_free", emoji: "🎯", fr: "Mets plus en avant TCF-Canada.net", ar: "بين TCF-Canada.net كثر" },
  ];

  const I18N = {
    fr: {
      brandTitle: "tcf-canada.net",
      brandSub: "Studio de validation · Claire",
      batchPill: "Claire · 3 prêtes",
      installStudio: "Kit autonome (/dl/)",
      heroTitle: "Revue de Claire",
      heroSub: "Regardez, cliquez, validez — vos retours arrivent en direct au studio.",
      heroInfoBtn: "Infos",
      heroLead:
        "Donnez votre avis en quelques secondes avec les boutons rapides, les étoiles, le marquage de seconde ou la dictée vocale. Chaque clic s'enregistre et s'envoie automatiquement.",
      renderNotice:
        "Vidéo prête en haut pour validation immédiate. Les deux scripts suivants préparent le prochain tournage de Claire.",
      complianceFooter:
        "Plateforme indépendante de préparation au TCF Canada — non affiliée à France Éducation international (FEI) ni à Immigration, Réfugiés et Citoyenneté Canada (IRCC). Aucun score, visa ou statut de résidence permanente n'est garanti.",
      counterApproved: "Validées",
      counterRevision: "À ajuster",
      counterNotes: "Notes",
      copySummary: "Copier le bilan",
      exportJson: "Exporter JSON",
      sendWhatsapp: "Envoyer sur WhatsApp",
      readyFilter: "Prêtes",
      readyFilterClaire: "Vidéo prête",
      allPersonas: "Toutes",
      allClaire: "Toutes Claire",
      upcomingFilter: "Scripts à venir",
      statusAll: "Tous statuts",
      statusApproved: "Validées",
      statusRevision: "À revoir",
      statusRevisionClaire: "À ajuster",
      statusPending: "En attente",
      awaitingRender: "Script prêt — prochain tournage",
      renderedReady: "MP4 1080p prêt",
      upcomingClaireTitle: "Prochaines vidéos de Claire",
      upcomingClaireSub: "Scripts prêts — validez l'angle ou ajustez avant le tournage.",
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
      approveBtn: "✓ Valider",
      reviseBtn: "↺ Demander une modif",
      moodLabel: "Votre ressenti rapide",
      pillarsLabel: "Vote rapide sur 4 points",
      lovesLabel: "Points forts",
      tweaksLabel: "À ajuster",
      markTsPrefix: "Marquer",
      micStart: "Dicter",
      micListening: "Écoute en cours…",
      micError: "Dictée indisponible sur cet appareil.",
      notePlaceholder: "Ajoutez une note précise pour le montage ou le script…",
      saveSendBtn: "Envoyer mon retour",
      globalTitle: "Avis global sur Claire & la direction",
      globalSub: "Une note rapide pour orienter les prochaines vidéos de Claire.",
      globalDirLabel: "Direction souhaitée",
      globalPlaceholder: "Un commentaire global sur le style, le ton, le rythme ou les prochains sujets de Claire…",
      globalSendBtn: "Envoyer mon avis global",
      savedPrefix: "Enregistré",
      notSaved: "Envoi automatique à chaque clic",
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
      freeFact: "4 épreuves officielles · 167 min",
      loadError: "Impossible de charger les données du studio. Vérifiez studio_data.json.",
      exportedOk: "Sauvegarde JSON téléchargée ✓",
      exportedAndFlushed: "Sauvegarde JSON téléchargée · file synchronisée ✓",
      exportedQueuePending: "Sauvegarde JSON téléchargée · file en attente",
      sentToast: "✓ Envoyé au Studio",
      queuedToast: "Hors ligne — mis en file d'attente",
      savedLocalToast: "Enregistré localement",
      flushedToast: "Synchronisé avec le Studio",
      tsAddedToast: "Seconde marquée",
    },
    ar: {
      brandTitle: "tcf-canada.net",
      brandSub: "أستوديو المراجعة · كلير",
      batchPill: "كلير · 3 جاهزة",
      installStudio: "Kit مستقل (/dl/)",
      heroTitle: "مراجعة كلير",
      heroSub: "تفرج، كليكي، ووافق — الفيدباك ديالك كيوصل مباشرة للاستوديو.",
      heroInfoBtn: "معلومات",
      heroLead:
        "عطي رأيك فثواني بالأزرار السريعة، النجوم، تعليم الثانية فالفيديو أو التسجيل بالصوت. كل كليك كيتسجل ويتصيفط بوحدو.",
      renderNotice:
        "الفيديو الجاهز كاين لفوق للمراجعة الفورية. وجوج سكريبتات جايين واجدين للتصوير المقبل ديال كلير.",
      complianceFooter:
        "منصة مستقلة للتحضير لامتحان TCF Canada — غير تابعة لـ France Éducation international (FEI) ولا لـ IRCC. لا توجد أي ضمانة لنقطة أو فيزا أو إقامة دائمة.",
      counterApproved: "موافق عليها",
      counterRevision: "خاصها تعديل",
      counterNotes: "ملاحظات",
      copySummary: "نسخ الملخص",
      exportJson: "JSON",
      sendWhatsapp: "واتساب",
      readyFilter: "جاهزة",
      readyFilterClaire: "فيديو جاهز",
      allPersonas: "الكل",
      allClaire: "كامل كلير",
      upcomingFilter: "سكريبتات جاية",
      statusAll: "جميع الحالات",
      statusApproved: "موافق عليها",
      statusRevision: "تحتاج تعديل",
      statusRevisionClaire: "خاصها تعديل",
      statusPending: "في الانتظار",
      awaitingRender: "سكريبت واجد — التصوير الجاي",
      renderedReady: "MP4 1080p واجد",
      upcomingClaireTitle: "الفيديوهات الجايين ديال كلير",
      upcomingClaireSub: "سكريبتات واجدة — عطي رأيك قبل التصوير.",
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
      reviseBtn: "↺ طلب تعديل",
      moodLabel: "التقييم السريع",
      pillarsLabel: "تصويت سريع على 4 نقط",
      lovesLabel: "نقط القوة",
      tweaksLabel: "شنو خاصو يتبدل",
      markTsPrefix: "علّم",
      micStart: "سجل بالصوت",
      micListening: "كنسمعك دابا…",
      micError: "التسجيل بالصوت ما خدامش فهاد الجهاز.",
      notePlaceholder: "كتب ملاحظتك على المونتاج أو السكريبت…",
      saveSendBtn: "إرسال الفيدباك",
      globalTitle: "رأيك العام على كلير والاتجاه",
      globalSub: "ملاحظة سريعة باش نوجهو الفيديوهات الجايين ديال كلير.",
      globalDirLabel: "الاتجاه المطلوب",
      globalPlaceholder: "شي ملاحظة عامة على الستايل، الأسلوب، الرتم أو المواضيع الجاية ديال كلير…",
      globalSendBtn: "إرسال رأيي العام",
      savedPrefix: "تم الحفظ",
      notSaved: "إرسال تلقائي مع كل كليك",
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
      freeFact: "4 اختبارات رسمية · 167 دقيقة",
      loadError: "تعذر تحميل بيانات الأستوديو. تأكد من studio_data.json.",
      exportedOk: "تم تحميل نسخة JSON ✓",
      exportedAndFlushed: "تم تحميل نسخة JSON · تمت مزامنة اللائحة ✓",
      exportedQueuePending: "تم تحميل نسخة JSON · الإرسال في الانتظار",
      sentToast: "✓ وصل للاستوديو",
      queuedToast: "بدون أنترنت — تضاف للائحة الانتظار",
      savedLocalToast: "محفوظ محلياً",
      flushedToast: "تمت المزامنة مع الاستوديو",
      tsAddedToast: "تعلّمت الثانية",
    },
  };

  const state = {
    lang: "fr",
    readyOnly: false,
    upcomingOnly: false,
    personaFilter: "all",
    statusFilter: "all",
    platformByVideo: {},
    data: null,
    config: {
      studio_whatsapp_number: "",
      client_sales_whatsapp: "+33 6 03 58 20 21",
      reviewer_label: "tcf-canada.net owner",
      webhook_url: null,
      portal_focus_mode: "claire_only",
      portal_visible_personas: ["claire"],
    },
    reviews: {},
    deliveryByVideo: {},
    lastSentNoteByVideo: {},
    lastTriggerEl: null,
    isFlushing: false,
    pendingFlush: false,
    activeMicVideoId: null,
    activeRecognition: null,
  };

  const noteDebounceTimers = {};
  const chipDebounceTimers = {};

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

  function supportsSpeechRecognition() {
    try {
      return Boolean(
        typeof window !== "undefined" &&
          (window.SpeechRecognition || window.webkitSpeechRecognition)
      );
    } catch (_err) {
      return false;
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

  function emptyAspectVotes() {
    return { hook: null, voice: null, subtitles: null, offer_cta: null };
  }

  function formatTimestampLabel(seconds) {
    const num = Number(seconds);
    const total = Number.isFinite(num) && num >= 0 ? Math.floor(num) : 0;
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${mins}:${String(secs).padStart(2, "0")}`;
  }

  function sanitizeRating(val) {
    if (val === null || val === undefined || typeof val === "boolean") return null;
    const num = Number(val);
    if (!Number.isInteger(num) || num < 1 || num > 5) return null;
    return num;
  }

  function sanitizeMood(val) {
    if (typeof val !== "string") return null;
    const norm = val.trim().toLowerCase();
    return VALID_MOODS.has(norm) ? norm : null;
  }

  function sanitizeQuickTags(tags) {
    if (!Array.isArray(tags)) return [];
    const seen = new Set();
    const out = [];
    for (let i = 0; i < tags.length; i += 1) {
      if (typeof tags[i] !== "string") continue;
      const norm = tags[i].trim().toLowerCase();
      if (!SAFE_TAG_RE.test(norm) || seen.has(norm)) continue;
      seen.add(norm);
      out.push(norm);
      if (out.length >= MAX_QUICK_TAGS) break;
    }
    return out;
  }

  function sanitizeAspectVotes(raw) {
    const out = emptyAspectVotes();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
    ASPECT_KEYS.forEach((k) => {
      const v = raw[k];
      out[k] = v === "up" || v === "down" ? v : null;
    });
    return out;
  }

  function sanitizeTimestamps(raw) {
    if (!Array.isArray(raw)) return [];
    const bySec = new Map();
    raw.forEach((item) => {
      const isObj = Boolean(item && typeof item === "object" && !Array.isArray(item));
      const secVal = typeof item === "number" ? item : isObj ? item.sec : undefined;
      if (typeof secVal === "boolean" || secVal === null || secVal === undefined || secVal === "") return;
      const n = Number(secVal);
      if (!Number.isFinite(n) || n < 0 || n > MAX_TIMESTAMP_SEC) return;
      const explicitLabel = isObj ? item.label : undefined;
      if (explicitLabel !== undefined && (typeof explicitLabel !== "string" || !TIMESTAMP_LABEL_RE.test(explicitLabel))) {
        return;
      }
      const sec = Math.floor(n);
      const label = formatTimestampLabel(sec);
      if (!TIMESTAMP_LABEL_RE.test(label)) return;
      if (!bySec.has(sec)) {
        bySec.set(sec, { sec, label });
      }
    });
    return Array.from(bySec.values())
      .sort((a, b) => a.sec - b.sec)
      .slice(0, MAX_TIMESTAMPS);
  }

  function moodForRating(rating) {
    if (rating === 5) return "parfait";
    if (rating === 4) return "tres_bien";
    if (rating === 3) return "presque";
    if (rating === 1 || rating === 2) return "a_refaire";
    return null;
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
    const raw = state.reviews[videoId];
    if (!raw || typeof raw !== "object") {
      return {
        status: "pending",
        note: "",
        rating: null,
        mood: null,
        quick_tags: [],
        aspect_votes: emptyAspectVotes(),
        timestamps: [],
        updated_at: null,
      };
    }
    return {
      status: VALID_STATUSES.has(raw.status) ? raw.status : "pending",
      note: typeof raw.note === "string" ? raw.note : "",
      rating: sanitizeRating(raw.rating),
      mood: sanitizeMood(raw.mood),
      quick_tags: sanitizeQuickTags(raw.quick_tags),
      aspect_votes: sanitizeAspectVotes(raw.aspect_votes),
      timestamps: sanitizeTimestamps(raw.timestamps),
      updated_at: raw.updated_at || null,
    };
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
      rating: patch.rating !== undefined ? sanitizeRating(patch.rating) : prev.rating,
      mood: patch.mood !== undefined ? sanitizeMood(patch.mood) : prev.mood,
      quick_tags: patch.quick_tags !== undefined ? sanitizeQuickTags(patch.quick_tags) : prev.quick_tags,
      aspect_votes:
        patch.aspect_votes !== undefined ? sanitizeAspectVotes(patch.aspect_votes) : prev.aspect_votes,
      timestamps: patch.timestamps !== undefined ? sanitizeTimestamps(patch.timestamps) : prev.timestamps,
      updated_at: new Date().toISOString(),
    };
    persistReviews();
    updateCounters();
    return state.reviews[videoId];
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

  function filterVisibleVideos(videos, config) {
    if (!Array.isArray(videos)) return [];
    const cfg = config && typeof config === "object" ? config : {};
    if (Array.isArray(cfg.portal_visible_personas)) {
      const normalized = cfg.portal_visible_personas
        .filter((p) => typeof p === "string")
        .map((p) => p.trim().toLowerCase())
        .filter(Boolean);
      if (normalized.includes("all") || normalized.includes("*")) {
        return videos.slice();
      }
      if (normalized.length > 0) {
        const allowSet = new Set(normalized);
        return videos.filter((v) => v && allowSet.has(String(v.persona_id || "").trim().toLowerCase()));
      }
      if (cfg.portal_focus_mode === "claire_only") {
        return videos.filter((v) => v && String(v.persona_id || "").trim().toLowerCase() === "claire");
      }
      return videos.slice();
    }
    if (cfg.portal_focus_mode === "claire_only") {
      return videos.filter((v) => v && String(v.persona_id || "").trim().toLowerCase() === "claire");
    }
    return videos.slice();
  }

  function isClaireOnlyMode(config) {
    const cfg = config || state.config || {};
    if (Array.isArray(cfg.portal_visible_personas)) {
      const norm = cfg.portal_visible_personas
        .filter((p) => typeof p === "string")
        .map((p) => p.trim().toLowerCase())
        .filter(Boolean);
      if (norm.length === 1 && norm[0] === "claire") return true;
      if (norm.length > 0) return false;
    }
    return cfg.portal_focus_mode === "claire_only";
  }

  function getVisibleVideos() {
    if (!state.data || !Array.isArray(state.data.videos)) return [];
    return filterVisibleVideos(state.data.videos, state.config);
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
      rating: sanitizeRating(input.rating),
      mood: sanitizeMood(input.mood),
      quick_tags: sanitizeQuickTags(input.quick_tags !== undefined ? input.quick_tags : input.quickTags),
      aspect_votes: sanitizeAspectVotes(
        input.aspect_votes !== undefined ? input.aspect_votes : input.aspectVotes
      ),
      timestamps: sanitizeTimestamps(input.timestamps),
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
    const onEventDropped = typeof options.onEventDropped === "function" ? options.onEventDropped : null;

    const queue = readOutbox(storage);
    if (queue.length === 0) {
      return { ok: true, sent: 0, dropped: 0, remaining: 0, skipped: false };
    }
    if (!isSafeWebhookUrl(webhookUrl) || typeof fetchFn !== "function") {
      return { ok: false, sent: 0, dropped: 0, remaining: queue.length, skipped: true, reason: "no_webhook_url" };
    }

    let sent = 0;
    let dropped = 0;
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
          const status = resp ? resp.status : null;
          const statusErr = new Error(`HTTP_${status !== null && status !== undefined ? status : "NO_RESPONSE"}`);
          if (status === 400 || status === 413) {
            dropped += 1;
            remainingQueue = remainingQueue.filter((item) => item && item.event_id !== evt.event_id);
            writeOutbox(storage, remainingQueue);
            if (onEventDropped) onEventDropped(evt, statusErr);
            continue;
          }
          if (onEventFailed) onEventFailed(evt, statusErr);
          return {
            ok: false,
            sent,
            dropped,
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
          dropped,
          remaining: remainingQueue.length,
          skipped: false,
          error: err && err.message ? err.message : "NETWORK_ERROR",
        };
      }
    }

    return { ok: true, sent, dropped, remaining: remainingQueue.length, skipped: false };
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

  function hasAnyFeedback(rev) {
    if (!rev) return false;
    if (rev.status && rev.status !== "pending") return true;
    if (rev.note && rev.note.trim().length > 0) return true;
    if (rev.rating !== null && rev.rating !== undefined) return true;
    if (rev.mood) return true;
    if (Array.isArray(rev.quick_tags) && rev.quick_tags.length > 0) return true;
    if (Array.isArray(rev.timestamps) && rev.timestamps.length > 0) return true;
    if (rev.aspect_votes && ASPECT_KEYS.some((k) => rev.aspect_votes[k] === "up" || rev.aspect_votes[k] === "down")) {
      return true;
    }
    return false;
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
      if (rev.updated_at || hasAnyFeedback(rev)) {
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
        onEventDropped: (evt, err) => {
          if (typeof console !== "undefined" && typeof console.warn === "function") {
            console.warn("Dropped invalid outbox event", evt && evt.event_id, err && err.message);
          }
          if (evt && evt.video_id) {
            const remainingForVideo = readOutbox(safeStorage()).some((item) => item && item.video_id === evt.video_id);
            if (remainingForVideo) {
              state.deliveryByVideo[evt.video_id] = { state: "queued", at: evt.client_timestamp || null };
            } else if (
              state.deliveryByVideo[evt.video_id] &&
              state.deliveryByVideo[evt.video_id].state === "queued"
            ) {
              delete state.deliveryByVideo[evt.video_id];
            }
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
      rating: rev.rating,
      mood: rev.mood,
      quick_tags: rev.quick_tags,
      aspect_votes: rev.aspect_votes,
      timestamps: rev.timestamps,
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

  function clearChipTimer(videoId) {
    if (chipDebounceTimers[videoId]) {
      window.clearTimeout(chipDebounceTimers[videoId]);
      delete chipDebounceTimers[videoId];
    }
  }

  function scheduleBatchedSend(videoId, cardEl) {
    clearChipTimer(videoId);
    chipDebounceTimers[videoId] = window.setTimeout(() => {
      delete chipDebounceTimers[videoId];
      clearNoteTimer(videoId);
      sendFeedbackEvent(videoId, { cardEl, toast: false });
    }, CHIP_BATCH_DEBOUNCE_MS);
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
    const textEl = (pill.querySelector && pill.querySelector("#batchStatusText")) || pill;
    const videos = getVisibleVideos();
    const totalCount = videos.length;
    const renderedCount = videos.filter((v) => isSafeMediaUrl(v.video_url)).length;
    const claireOnly = isClaireOnlyMode();

    if (renderedCount > 0) {
      if (claireOnly) {
        textEl.textContent =
          state.lang === "ar"
            ? `كلير · ${renderedCount} جاهزة`
            : `Claire · ${renderedCount} prête${renderedCount > 1 ? "s" : ""}`;
      } else {
        textEl.textContent =
          state.lang === "ar"
            ? `${renderedCount}/${totalCount} جاهزة`
            : `${renderedCount}/${totalCount} Prêtes`;
      }
      if (pill.classList && typeof pill.classList.toggle === "function") {
        pill.classList.toggle("is-live", true);
      }
    } else {
      textEl.textContent = claireOnly
        ? state.lang === "ar"
          ? `كلير · ${totalCount} سكريبت`
          : `Claire · ${totalCount} scripts`
        : t("batchPill");
      if (pill.classList && typeof pill.classList.toggle === "function") {
        pill.classList.toggle("is-live", false);
      }
    }
  }

  function updateRenderNotice() {
    const notice = document.getElementById("renderNotice");
    const noticeText = document.getElementById("renderNoticeText");
    if (!notice || !noticeText) return;
    const videos = getVisibleVideos();
    const totalCount = videos.length;
    const renderedCount = videos.filter((v) => isSafeMediaUrl(v.video_url)).length;

    if (isClaireOnlyMode()) {
      // Keep the Claire-only top super calm — video plays immediately above the fold
      notice.hidden = true;
      updateHeaderReadiness();
      return;
    }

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
    if (!host || !state.data || !state.data.verified_site_facts) return;
    const inv = state.data.verified_site_facts.inventory || {};
    const coCount = inv.comprehension_orale_series ?? inv.co_series ?? 30;
    const ceCount = inv.comprehension_ecrite_series ?? inv.ce_series ?? 30;
    const eeCount = inv.expression_ecrite_prompts ?? inv.ee_prompts ?? 65;
    const eoCount = inv.expression_orale_prompts ?? inv.eo_prompts ?? 66;
    const chips = [
      { text: t("freeFact"), free: true },
      {
        text: `${coCount} séries Compréhension orale · ${ceCount} Compréhension écrite · ${eeCount} Expression écrite · ${eoCount} Expression orale`,
        free: false,
      },
      { text: `${inv.c1_c2_models ?? 36} modèles C1/C2 · ${inv.exam_topics_edition || "2026/2027"}`, free: false },
      { text: "tcf-canada.net · Préparation indépendante", free: false },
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
    const videos = getVisibleVideos();
    const readyCount = videos.filter((v) => isSafeMediaUrl(v.video_url)).length;
    const upcomingCount = videos.length - readyCount;
    const revCount = videos.filter((v) => getReview(v.id).status === "revision_requested").length;

    if (isClaireOnlyMode()) {
      const primaryButtons = [
        {
          attr: 'data-quick="ready"',
          label: `${t("readyFilterClaire")} (${readyCount})`,
          active: state.readyOnly,
          extraClass: " filter-pill--ready",
        },
        {
          attr: 'data-persona="all"',
          label: `${t("allClaire")} (${videos.length})`,
          active: !state.readyOnly && !state.upcomingOnly && state.statusFilter === "all",
          extraClass: "",
        },
        {
          attr: 'data-quick="upcoming"',
          label: `${t("upcomingFilter")} (${upcomingCount})`,
          active: state.upcomingOnly,
          extraClass: "",
        },
      ];
      personaHost.innerHTML = primaryButtons
        .map(
          (b) =>
            `<button type="button" class="filter-pill${b.extraClass}${
              b.active ? " is-active" : ""
            }" ${b.attr} aria-pressed="${b.active ? "true" : "false"}">${escapeHtml(b.label)}</button>`
        )
        .join("");

      const statusButtons = [
        {
          id: "revision_requested",
          label: revCount > 0 ? `${t("statusRevisionClaire")} (${revCount})` : t("statusRevisionClaire"),
        },
        { id: "approved", label: t("statusApproved") },
      ];
      statusHost.innerHTML = statusButtons
        .map(
          (b) =>
            `<button type="button" class="filter-pill${
              !state.readyOnly && !state.upcomingOnly && state.statusFilter === b.id ? " is-active" : ""
            }" data-status="${escapeHtml(b.id)}" aria-pressed="${
              !state.readyOnly && !state.upcomingOnly && state.statusFilter === b.id ? "true" : "false"
            }">${escapeHtml(b.label)}</button>`
        )
        .join("");
      return;
    }

    const visiblePersonaIds = new Set(videos.map((v) => v.persona_id));
    const activePersonas = (state.data.personas || []).filter(
      (p) => p.status === "ACTIVE_BATCH_01" && visiblePersonaIds.has(p.id)
    );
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
        active: !state.readyOnly && !state.upcomingOnly && state.personaFilter === "all" && state.statusFilter === "all",
        extraClass: "",
      },
      ...activePersonas.map((p) => ({
        type: "persona",
        id: p.id,
        label: `${p.name} (${videos.filter((v) => v.persona_id === p.id).length})`,
        active: !state.readyOnly && !state.upcomingOnly && state.personaFilter === p.id,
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
            !state.readyOnly && !state.upcomingOnly && state.statusFilter === b.id ? " is-active" : ""
          }" data-status="${escapeHtml(b.id)}" aria-pressed="${
            !state.readyOnly && !state.upcomingOnly && state.statusFilter === b.id ? "true" : "false"
          }">${escapeHtml(b.label)}</button>`
      )
      .join("");
  }

  function updateCounters() {
    if (!state.data) return;
    let approved = 0;
    let revision = 0;
    let notes = 0;
    getVisibleVideos().forEach((v) => {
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

  function renderTimestampChipsHtml(videoId, timestamps) {
    if (!Array.isArray(timestamps) || timestamps.length === 0) return "";
    return timestamps
      .map(
        (ts) =>
          `<span class="ts-chip" dir="ltr">⏱️ ${escapeHtml(ts.label)}<button type="button" class="ts-chip-remove" data-action="remove-ts" data-id="${escapeHtml(
            videoId
          )}" data-sec="${escapeHtml(String(ts.sec))}" aria-label="${escapeHtml(
            state.lang === "ar" ? `حذف ${ts.label}` : `Retirer ${ts.label}`
          )}">×</button></span>`
      )
      .join("");
  }

  function renderMoodStarsHtml(videoId, rev) {
    const starsHtml = [1, 2, 3, 4, 5]
      .map((n) => {
        const active = rev.rating !== null && n <= rev.rating;
        return `<button type="button" class="star-btn${active ? " is-active" : ""}" data-action="star" data-id="${escapeHtml(
          videoId
        )}" data-rating="${n}" aria-label="${n}/5" aria-pressed="${rev.rating === n ? "true" : "false"}">★</button>`;
      })
      .join("");

    const moodsHtml = MOOD_OPTIONS.map((m) => {
      const label = state.lang === "ar" ? m.ar : m.fr;
      const selected = rev.mood === m.id;
      return `<button type="button" class="mood-pill${selected ? " is-selected" : ""}" data-action="mood" data-id="${escapeHtml(
        videoId
      )}" data-mood="${escapeHtml(m.id)}" aria-pressed="${selected ? "true" : "false"}">${escapeHtml(
        m.emoji
      )} ${escapeHtml(label)}</button>`;
    }).join("");

    return `
      <div class="mood-score-box">
        <div class="studio-group-head">
          <span class="studio-group-label">${escapeHtml(t("moodLabel"))}</span>
          <div class="star-row" role="group" aria-label="Note sur 5">${starsHtml}</div>
        </div>
        <div class="mood-grid" role="group" aria-label="${escapeHtml(t("moodLabel"))}">${moodsHtml}</div>
      </div>`;
  }

  function renderPillarsHtml(videoId, rev) {
    const votes = rev.aspect_votes || emptyAspectVotes();
    const cards = ASPECT_PILLARS.map((p) => {
      const label = state.lang === "ar" ? p.ar : p.fr;
      const val = votes[p.key];
      return `
        <div class="pillar-card">
          <span class="pillar-label">${escapeHtml(label)}</span>
          <div class="pillar-btns">
            <button type="button" class="thumb-btn thumb-btn--up${
              val === "up" ? " is-active" : ""
            }" data-action="aspect" data-id="${escapeHtml(videoId)}" data-aspect="${escapeHtml(
              p.key
            )}" data-vote="up" aria-label="${escapeHtml(label)} +" aria-pressed="${
              val === "up" ? "true" : "false"
            }">👍</button>
            <button type="button" class="thumb-btn thumb-btn--down${
              val === "down" ? " is-active" : ""
            }" data-action="aspect" data-id="${escapeHtml(videoId)}" data-aspect="${escapeHtml(
              p.key
            )}" data-vote="down" aria-label="${escapeHtml(label)} -" aria-pressed="${
              val === "down" ? "true" : "false"
            }">👎</button>
          </div>
        </div>`;
    }).join("");

    return `
      <div class="feedback-block">
        <span class="studio-group-label">${escapeHtml(t("pillarsLabel"))}</span>
        <div class="pillars-grid">${cards}</div>
      </div>`;
  }

  function renderQuickTagsHtml(videoId, rev) {
    const activeSet = new Set(rev.quick_tags || []);
    const renderChip = (tag) => {
      const label = state.lang === "ar" ? tag.ar : tag.fr;
      const selected = activeSet.has(tag.id);
      const kindCls = tag.group === "love" ? "fb-chip--love" : "fb-chip--tweak";
      return `<button type="button" class="fb-chip ${kindCls}${
        selected ? " is-selected" : ""
      }" data-action="tag" data-id="${escapeHtml(videoId)}" data-tag="${escapeHtml(
        tag.id
      )}" aria-pressed="${selected ? "true" : "false"}">${escapeHtml(tag.emoji)} ${escapeHtml(label)}</button>`;
    };

    const loves = FEEDBACK_QUICK_TAGS.filter((x) => x.group === "love").map(renderChip).join("");
    const tweaks = FEEDBACK_QUICK_TAGS.filter((x) => x.group === "tweak").map(renderChip).join("");

    return `
      <div class="feedback-block">
        <span class="studio-group-label">${escapeHtml(t("lovesLabel"))}</span>
        <div class="chip-cloud">${loves}</div>
      </div>
      <div class="feedback-block">
        <span class="studio-group-label">${escapeHtml(t("tweaksLabel"))}</span>
        <div class="chip-cloud">${tweaks}</div>
      </div>`;
  }

  function renderNoteBoxHtml(videoId, rev, opts) {
    const options = opts || {};
    const noteVal = rev.note || "";
    const delivery = formatDeliveryLabel(videoId);
    const deliveryStateAttr = delivery.cls ? delivery.cls.replace("is-", "") : "idle";
    const showTs = Boolean(options.showTimestampTool);
    const showMic = supportsSpeechRecognition();
    const showStarters = Boolean(options.showStarters);
    const placeholder = options.placeholder || t("notePlaceholder");
    const sendLabel = options.sendLabel || t("saveSendBtn");
    const isListening = state.activeMicVideoId === videoId;

    const toolbarItems = [];
    if (showTs) {
      toolbarItems.push(
        `<button type="button" class="tool-btn tool-btn--ts" data-action="mark-ts" data-id="${escapeHtml(
          videoId
        )}">⏱️ <span class="ts-btn-label">${escapeHtml(t("markTsPrefix"))} 0:00</span></button>`
      );
    }
    if (showMic) {
      toolbarItems.push(
        `<button type="button" class="tool-btn tool-btn--mic${
          isListening ? " is-listening" : ""
        }" data-action="mic" data-id="${escapeHtml(videoId)}" aria-pressed="${
          isListening ? "true" : "false"
        }">🎤 <span class="mic-btn-label">${escapeHtml(
          isListening ? t("micListening") : t("micStart")
        )}</span></button>`
      );
    }

    const startersHtml = showStarters
      ? `<div class="starter-row" role="group" aria-label="Notes rapides">${NOTE_STARTERS.map((s) => {
          const text = state.lang === "ar" ? s.ar : s.fr;
          return `<button type="button" class="starter-pill" data-action="starter" data-id="${escapeHtml(
            videoId
          )}" data-starter="${escapeHtml(text)}">${escapeHtml(s.emoji)} ${escapeHtml(text)}</button>`;
        }).join("")}</div>`
      : "";

    return `
      <div class="note-wrap">
        ${toolbarItems.length > 0 ? `<div class="note-toolbar">${toolbarItems.join("")}</div>` : ""}
        ${showTs ? `<div class="ts-chip-list" id="ts-${escapeHtml(videoId)}">${renderTimestampChipsHtml(videoId, rev.timestamps)}</div>` : ""}
        ${startersHtml}
        <textarea class="note-input" maxlength="${NOTE_MAX_LEN}" data-action="note" data-id="${escapeHtml(
          videoId
        )}" placeholder="${escapeHtml(placeholder)}">${escapeHtml(noteVal)}</textarea>
        <div class="note-meta-row">
          <span class="saved-hint${delivery.cls ? " " + delivery.cls : ""}" id="saved-${escapeHtml(
            videoId
          )}" data-delivery-state="${escapeHtml(deliveryStateAttr)}">${escapeHtml(delivery.text)}</span>
          <span class="char-counter${noteVal.length >= 1800 ? " is-near-limit" : ""}" id="chars-${escapeHtml(
            videoId
          )}" dir="ltr">${noteVal.length}/${NOTE_MAX_LEN}</span>
        </div>
        <button type="button" class="btn-save-send" data-action="save-note" data-id="${escapeHtml(
          videoId
        )}">${escapeHtml(sendLabel)}</button>
      </div>`;
  }

  function renderSingleVideoCard(v, isHeroCard) {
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
    const lawCScore =
      v.law_c_score !== null && v.law_c_score !== undefined && Number.isFinite(Number(v.law_c_score))
        ? Number(v.law_c_score).toFixed(1)
        : null;

    const stageHtml = isLive
      ? `<div class="stage-wrap stage-wrap--video"><video class="stage-video" controls playsinline preload="metadata" poster="${escapeHtml(
          safePosterUrl
        )}" src="${escapeHtml(safeVideoUrl)}"></video></div>`
      : `<div class="stage-wrap stage-wrap--portrait"><img class="stage-portrait" src="${escapeHtml(
          safePosterUrl
        )}" alt="${escapeHtml(v.persona_name)}" loading="lazy"></div>`;

    const cardStateClass =
      (isHeroCard ? " video-card--hero" : " video-card--upcoming") +
      (isLive ? " is-playable" : "") +
      (rev.status === "approved"
        ? " is-approved"
        : rev.status === "revision_requested"
        ? " is-revision"
        : "");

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

            ${renderMoodStarsHtml(v.id, rev)}
            ${isLive ? renderPillarsHtml(v.id, rev) : ""}
            ${renderQuickTagsHtml(v.id, rev)}
            ${renderNoteBoxHtml(v.id, rev, {
              showTimestampTool: isLive,
              showStarters: true,
              placeholder: t("notePlaceholder"),
              sendLabel: t("saveSendBtn"),
            })}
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
  }

  function renderGlobalFeedbackCard() {
    const host = document.getElementById("globalFeedbackSection");
    if (!host) return;
    if (!isClaireOnlyMode()) {
      host.innerHTML = "";
      return;
    }

    const rev = getReview(GLOBAL_FEEDBACK_VIDEO_ID);
    const activeSet = new Set(rev.quick_tags || []);
    const dirChips = GLOBAL_DIRECTION_TAGS.map((tag) => {
      const label = state.lang === "ar" ? tag.ar : tag.fr;
      const selected = activeSet.has(tag.id);
      return `<button type="button" class="fb-chip fb-chip--dir${
        selected ? " is-selected" : ""
      }" data-action="tag" data-id="${escapeHtml(GLOBAL_FEEDBACK_VIDEO_ID)}" data-tag="${escapeHtml(
        tag.id
      )}" aria-pressed="${selected ? "true" : "false"}">${escapeHtml(tag.emoji)} ${escapeHtml(label)}</button>`;
    }).join("");

    host.innerHTML = `
      <article class="global-card video-card" data-video-id="${escapeHtml(GLOBAL_FEEDBACK_VIDEO_ID)}">
        <div class="global-card-head">
          <h2 id="globalFeedbackTitle" class="global-card-title">${escapeHtml(t("globalTitle"))}</h2>
          <p class="global-card-sub">${escapeHtml(t("globalSub"))}</p>
        </div>
        ${renderMoodStarsHtml(GLOBAL_FEEDBACK_VIDEO_ID, rev)}
        <div class="feedback-block">
          <span class="studio-group-label">${escapeHtml(t("globalDirLabel"))}</span>
          <div class="chip-cloud">${dirChips}</div>
        </div>
        ${renderNoteBoxHtml(GLOBAL_FEEDBACK_VIDEO_ID, rev, {
          showTimestampTool: false,
          showStarters: false,
          placeholder: t("globalPlaceholder"),
          sendLabel: t("globalSendBtn"),
        })}
      </article>`;
  }

  function renderVideos() {
    const grid = document.getElementById("videoGrid");
    if (!grid || !state.data) return;

    const ordered = sortVideosPlayableFirst(getVisibleVideos());
    const filtered = ordered.filter((v) => {
      const live = isSafeMediaUrl(v.video_url);
      if (state.readyOnly && !live) return false;
      if (state.upcomingOnly && live) return false;
      if (state.personaFilter !== "all" && v.persona_id !== state.personaFilter) return false;
      if (state.statusFilter !== "all" && getReview(v.id).status !== state.statusFilter) return false;
      return true;
    });

    if (grid.classList && typeof grid.classList.toggle === "function") {
      grid.classList.toggle("has-two-col-upcoming", false);
    }

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="empty-state">${escapeHtml(t("emptyFilter"))}</div>`;
      return;
    }

    const liveVideos = filtered.filter((v) => isSafeMediaUrl(v.video_url));
    const upcomingVideos = filtered.filter((v) => !isSafeMediaUrl(v.video_url));
    const claireOnly = isClaireOnlyMode();

    if (claireOnly && liveVideos.length > 0 && upcomingVideos.length > 0) {
      if (grid.classList && typeof grid.classList.toggle === "function") {
        grid.classList.toggle("has-two-col-upcoming", true);
      }
      const dividerHtml = `
        <div class="section-divider">
          <h2 class="section-divider-title">${escapeHtml(t("upcomingClaireTitle"))} (${upcomingVideos.length})</h2>
          <p class="section-divider-sub">${escapeHtml(t("upcomingClaireSub"))}</p>
        </div>`;
      grid.innerHTML =
        liveVideos.map((v) => renderSingleVideoCard(v, true)).join("") +
        dividerHtml +
        upcomingVideos.map((v) => renderSingleVideoCard(v, false)).join("");
      return;
    }

    grid.innerHTML = filtered
      .map((v, idx) => renderSingleVideoCard(v, isSafeMediaUrl(v.video_url) || (claireOnly && idx === 0 && filtered.length === 1)))
      .join("");
  }

  function openStoryboard(videoId, triggerEl) {
    if (!state.data) return;
    const video = getVisibleVideos().find((v) => v.id === videoId);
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
    const visible = getVisibleVideos();
    const items = visible.map((v) => {
      const r = getReview(v.id);
      return {
        video_id: v.id,
        status: r.status,
        note: clampNote(r.note),
        rating: r.rating,
        mood: r.mood,
        quick_tags: r.quick_tags,
        aspect_votes: r.aspect_votes,
        timestamps: r.timestamps,
        updated_at: r.updated_at,
      };
    });

    const globalRev = getReview(GLOBAL_FEEDBACK_VIDEO_ID);
    if (isClaireOnlyMode() && hasAnyFeedback(globalRev)) {
      items.push({
        video_id: GLOBAL_FEEDBACK_VIDEO_ID,
        status: globalRev.status,
        note: clampNote(globalRev.note),
        rating: globalRev.rating,
        mood: globalRev.mood,
        quick_tags: globalRev.quick_tags,
        aspect_votes: globalRev.aspect_votes,
        timestamps: globalRev.timestamps,
        updated_at: globalRev.updated_at,
      });
    }

    const videoItems = items.filter((i) => i.video_id !== GLOBAL_FEEDBACK_VIDEO_ID);
    const approved = videoItems.filter((i) => i.status === "approved").length;
    const revision = videoItems.filter((i) => i.status === "revision_requested").length;
    const pending = videoItems.filter((i) => i.status === "pending").length;
    const notesCount = videoItems.filter((i) => i.note.length > 0).length;

    return {
      schema_version: "1.1.0",
      studio: "station-tcf-canada",
      batch_id: state.data.batch_id,
      exported_at: new Date().toISOString(),
      reviewer: state.config.reviewer_label || "tcf-canada.net owner",
      summary: {
        total: videoItems.length,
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
      isClaireOnlyMode()
        ? `Retour Revue Claire — ${state.data.batch_id}`
        : `Retour Revue TCF Canada — ${state.data.batch_id}`,
      `Validées: ${payload.summary.approved}/${payload.summary.total} | À ajuster: ${payload.summary.revision_requested} | Notes: ${payload.summary.notes_count}`,
      "",
    ];
    payload.items.forEach((item) => {
      if (
        item.status === "pending" &&
        !item.note &&
        !item.rating &&
        !item.mood &&
        (!item.quick_tags || item.quick_tags.length === 0)
      ) {
        return;
      }
      const mark = item.status === "approved" ? "OK" : item.status === "revision_requested" ? "AJUSTER" : "AVIS";
      const stars = item.rating ? ` ${item.rating}/5★` : "";
      const tags = item.quick_tags && item.quick_tags.length > 0 ? ` [${item.quick_tags.join(", ")}]` : "";
      lines.push(`- ${item.video_id} [${mark}]${stars}${tags}${item.note ? `: ${item.note}` : ""}`);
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

  function updateMoodAndStarsUi(card, rev) {
    if (!card || typeof card.querySelectorAll !== "function") return;
    card.querySelectorAll('.star-btn[data-action="star"]').forEach((btn) => {
      const val = Number(btn.getAttribute("data-rating"));
      const filled = rev.rating !== null && val <= rev.rating;
      btn.classList.toggle("is-active", filled);
      btn.setAttribute("aria-pressed", rev.rating === val ? "true" : "false");
    });
    card.querySelectorAll('.mood-pill[data-action="mood"]').forEach((btn) => {
      const selected = btn.getAttribute("data-mood") === rev.mood;
      btn.classList.toggle("is-selected", selected);
      btn.setAttribute("aria-pressed", selected ? "true" : "false");
    });
  }

  function updateCharCounter(card, videoId, val) {
    const counter = (card && card.querySelector(".char-counter")) || document.getElementById(`chars-${videoId}`);
    if (!counter) return;
    const len = Math.min(NOTE_MAX_LEN, String(val || "").length);
    counter.textContent = `${len}/${NOTE_MAX_LEN}`;
    if (counter.classList && typeof counter.classList.toggle === "function") {
      counter.classList.toggle("is-near-limit", len >= 1800);
    }
  }

  function syncNoteTextareaValue(card, videoId, nextText) {
    const ta = card ? card.querySelector(".note-input") : null;
    if (ta) {
      ta.value = nextText;
      updateCharCounter(card, videoId, nextText);
      if (typeof ta.focus === "function") {
        ta.focus();
      }
    }
  }

  function toggleVoiceDictation(videoId, card, btn) {
    if (!supportsSpeechRecognition()) {
      showToast(t("micError"));
      return;
    }
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;

    // Stop if already listening on this card
    if (state.activeRecognition && state.activeMicVideoId === videoId) {
      try {
        state.activeRecognition.stop();
      } catch (_err) {
        // Ignore stop errors
      }
      return;
    }

    // Stop any other active mic
    if (state.activeRecognition) {
      try {
        state.activeRecognition.stop();
      } catch (_err) {
        // Ignore
      }
    }

    const setMicUi = (listening) => {
      if (!btn) return;
      btn.classList.toggle("is-listening", listening);
      btn.setAttribute("aria-pressed", listening ? "true" : "false");
      const lbl = btn.querySelector(".mic-btn-label");
      if (lbl) lbl.textContent = listening ? t("micListening") : t("micStart");
    };

    try {
      const rec = new SpeechRec();
      rec.lang = state.lang === "ar" ? "ar-MA" : "fr-FR";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      state.activeRecognition = rec;
      state.activeMicVideoId = videoId;
      setMicUi(true);

      rec.onresult = (event) => {
        const transcript =
          event &&
          event.results &&
          event.results[0] &&
          event.results[0][0] &&
          event.results[0][0].transcript
            ? String(event.results[0][0].transcript).trim()
            : "";
        if (!transcript) return;
        const ta = card ? card.querySelector(".note-input") : null;
        const current = ta ? String(ta.value || "") : getReview(videoId).note;
        const sep = current.trim().length > 0 ? " " : "";
        const nextNote = `${current.trimEnd()}${sep}${transcript}`.slice(0, NOTE_MAX_LEN);
        setReview(videoId, { note: nextNote });
        syncNoteTextareaValue(card, videoId, nextNote);
        updateCardDeliveryUi(videoId, card);
        sendFeedbackEvent(videoId, { cardEl: card, toast: true });
      };

      rec.onerror = () => {
        showToast(t("micError"));
      };

      rec.onend = () => {
        if (state.activeRecognition === rec) {
          state.activeRecognition = null;
          state.activeMicVideoId = null;
        }
        setMicUi(false);
      };

      rec.start();
    } catch (_err) {
      state.activeRecognition = null;
      state.activeMicVideoId = null;
      setMicUi(false);
      showToast(t("micError"));
    }
  }

  function handleCardAction(e) {
    const target = e.target.closest("[data-action]");
    if (!target || !state.data) return;
    const action = target.getAttribute("data-action");
    const id = target.getAttribute("data-id");
    if (!id) return;

    const isGlobal = id === GLOBAL_FEEDBACK_VIDEO_ID;
    const video = isGlobal ? null : getVisibleVideos().find((v) => v.id === id);
    if (!isGlobal && !video) return;

    const card = target.closest(".video-card");

    if (action === "storyboard" && video) {
      openStoryboard(id, target);
    } else if (action === "tab" && video) {
      const plat = target.getAttribute("data-platform") || "instagram_reels";
      state.platformByVideo[id] = plat;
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
    } else if (action === "copy-caption" && video) {
      const plat = state.platformByVideo[id] || "instagram_reels";
      const full = `${(video.captions && video.captions[plat]) || ""}\n\n${(video.hashtags || []).join(" ")}`;
      copyText(full);
    } else if (action === "copy-reply" && video) {
      const rk = target.getAttribute("data-reply");
      copyText((video.hq10_voss_replies && video.hq10_voss_replies[rk]) || "");
    } else if (action === "verdict") {
      const chosen = target.getAttribute("data-verdict");
      const current = getReview(id).status;
      const nextStatus = current === chosen ? "pending" : chosen;
      const ta = card ? card.querySelector(".note-input") : null;
      const patch = { status: nextStatus };
      if (ta && typeof ta.value === "string") {
        patch.note = ta.value;
      }
      clearNoteTimer(id);
      clearChipTimer(id);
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
    } else if (action === "mood") {
      const moodId = target.getAttribute("data-mood");
      const moodObj = MOOD_BY_ID[moodId];
      if (!moodObj) return;
      const prev = getReview(id);
      const nextMood = prev.mood === moodId ? null : moodId;
      const nextRating = nextMood ? moodObj.rating : null;
      const nextRev = setReview(id, { mood: nextMood, rating: nextRating });
      updateMoodAndStarsUi(card, nextRev);
      updateCardDeliveryUi(id, card);
      scheduleBatchedSend(id, card);
    } else if (action === "star") {
      const val = sanitizeRating(target.getAttribute("data-rating"));
      if (val === null) return;
      const prev = getReview(id);
      const nextRating = prev.rating === val ? null : val;
      const nextMood = nextRating ? moodForRating(nextRating) : null;
      const nextRev = setReview(id, { rating: nextRating, mood: nextMood });
      updateMoodAndStarsUi(card, nextRev);
      updateCardDeliveryUi(id, card);
      scheduleBatchedSend(id, card);
    } else if (action === "aspect") {
      const aspectKey = target.getAttribute("data-aspect");
      const vote = target.getAttribute("data-vote");
      if (!ASPECT_KEYS.includes(aspectKey) || (vote !== "up" && vote !== "down")) return;
      const prev = getReview(id);
      const nextVotes = { ...prev.aspect_votes };
      nextVotes[aspectKey] = nextVotes[aspectKey] === vote ? null : vote;
      setReview(id, { aspect_votes: nextVotes });
      if (card) {
        card.querySelectorAll(`.thumb-btn[data-aspect="${aspectKey}"]`).forEach((btn) => {
          const active = btn.getAttribute("data-vote") === nextVotes[aspectKey];
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-pressed", active ? "true" : "false");
        });
      }
      updateCardDeliveryUi(id, card);
      scheduleBatchedSend(id, card);
    } else if (action === "tag") {
      const tagId = target.getAttribute("data-tag");
      if (!tagId || !SAFE_TAG_RE.test(tagId)) return;
      const prev = getReview(id);
      const set = new Set(prev.quick_tags || []);
      const isSelected = !set.has(tagId);
      if (isSelected) set.add(tagId);
      else set.delete(tagId);
      setReview(id, { quick_tags: Array.from(set) });
      target.classList.toggle("is-selected", isSelected);
      target.setAttribute("aria-pressed", isSelected ? "true" : "false");
      updateCardDeliveryUi(id, card);
      scheduleBatchedSend(id, card);
    } else if (action === "mark-ts" && video) {
      const videoEl = card ? card.querySelector("video.stage-video") : null;
      const sec = videoEl && Number.isFinite(Number(videoEl.currentTime)) ? Math.floor(Number(videoEl.currentTime)) : 0;
      if (videoEl && typeof videoEl.pause === "function") {
        try {
          videoEl.pause();
        } catch (_err) {
          // Ignore pause errors
        }
      }
      const label = formatTimestampLabel(sec);
      const prev = getReview(id);
      const nextTimestamps = sanitizeTimestamps(prev.timestamps.concat([{ sec, label }]));
      const ta = card ? card.querySelector(".note-input") : null;
      const currentNote = ta ? String(ta.value || "") : prev.note;
      const token = `[${label}]`;
      const nextNote = currentNote.includes(token)
        ? currentNote
        : `${currentNote.trimEnd()}${currentNote.trim().length > 0 ? " " : ""}${token} `.slice(0, NOTE_MAX_LEN);
      setReview(id, { timestamps: nextTimestamps, note: nextNote });
      const strip = (card && card.querySelector(".ts-chip-list")) || document.getElementById(`ts-${id}`);
      if (strip) {
        strip.innerHTML = renderTimestampChipsHtml(id, nextTimestamps);
      }
      syncNoteTextareaValue(card, id, nextNote);
      updateCardDeliveryUi(id, card);
      showToast(`${t("tsAddedToast")} · ${label}`);
      scheduleBatchedSend(id, card);
    } else if (action === "remove-ts" && video) {
      const sec = Number(target.getAttribute("data-sec"));
      const prev = getReview(id);
      const nextTimestamps = prev.timestamps.filter((item) => item.sec !== sec);
      setReview(id, { timestamps: nextTimestamps });
      const strip = (card && card.querySelector(".ts-chip-list")) || document.getElementById(`ts-${id}`);
      if (strip) {
        strip.innerHTML = renderTimestampChipsHtml(id, nextTimestamps);
      }
      updateCardDeliveryUi(id, card);
      scheduleBatchedSend(id, card);
    } else if (action === "starter") {
      const starterText = target.getAttribute("data-starter") || "";
      if (!starterText) return;
      const ta = card ? card.querySelector(".note-input") : null;
      const current = ta ? String(ta.value || "") : getReview(id).note;
      const nextNote = current.includes(starterText)
        ? current
        : `${current.trimEnd()}${current.trim().length > 0 ? " — " : ""}${starterText}`.slice(0, NOTE_MAX_LEN);
      setReview(id, { note: nextNote });
      syncNoteTextareaValue(card, id, nextNote);
      updateCardDeliveryUi(id, card);
      scheduleBatchedSend(id, card);
    } else if (action === "mic") {
      toggleVoiceDictation(id, card, target);
    } else if (action === "save-note") {
      const ta = card ? card.querySelector(".note-input") : null;
      if (ta) {
        clearNoteTimer(id);
        clearChipTimer(id);
        setReview(id, { note: ta.value });
        updateCharCounter(card, id, ta.value);
        updateCardDeliveryUi(id, card);
        sendFeedbackEvent(id, { cardEl: card, toast: true });
      }
    }
  }

  function handleNoteInput(e) {
    const ta = e.target.closest(".note-input");
    if (!ta) return;
    const id = ta.getAttribute("data-id");
    if (!id) return;
    const card = ta.closest(".video-card");
    setReview(id, { note: ta.value });
    updateCharCounter(card, id, ta.value);
    updateCardDeliveryUi(id, card);
    clearNoteTimer(id);
    noteDebounceTimers[id] = window.setTimeout(() => {
      flushNoteIfDirty(id, card);
    }, AUTO_SEND_DEBOUNCE_MS);
  }

  function handleNoteFocusOut(e) {
    const ta = e.target.closest(".note-input");
    if (!ta) return;
    const id = ta.getAttribute("data-id");
    if (!id) return;
    const card = ta.closest(".video-card");
    setReview(id, { note: ta.value });
    flushNoteIfDirty(id, card);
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
        if (state.activeRecognition) {
          try {
            state.activeRecognition.stop();
          } catch (_err) {
            // Ignore stop error during language switch
          }
          state.activeRecognition = null;
          state.activeMicVideoId = null;
        }
        state.lang = btn.getAttribute("data-lang") || "fr";
        applyStaticI18n();
        updateRenderNotice();
        renderFacts();
        renderFilters();
        renderVideos();
        renderGlobalFeedbackCard();
      });
    });

    document.getElementById("personaFilters").addEventListener("click", (e) => {
      const quickBtn = e.target.closest("[data-quick]");
      if (quickBtn) {
        const mode = quickBtn.getAttribute("data-quick");
        if (mode === "ready") {
          state.readyOnly = true;
          state.upcomingOnly = false;
          state.personaFilter = "all";
          state.statusFilter = "all";
          renderFilters();
          renderVideos();
          return;
        }
        if (mode === "upcoming") {
          state.readyOnly = false;
          state.upcomingOnly = true;
          state.personaFilter = "all";
          state.statusFilter = "all";
          renderFilters();
          renderVideos();
          return;
        }
      }
      const btn = e.target.closest("[data-persona]");
      if (!btn) return;
      state.readyOnly = false;
      state.upcomingOnly = false;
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
      state.upcomingOnly = false;
      state.statusFilter = btn.getAttribute("data-status") || "all";
      renderFilters();
      renderVideos();
    });

    const grid = document.getElementById("videoGrid");
    grid.addEventListener("click", (e) => {
      handleCardAction(e);
    });

    grid.addEventListener("input", handleNoteInput);
    grid.addEventListener("focusout", handleNoteFocusOut);

    // Live-sync timestamp marker label from <video> timeupdate (capture phase since timeupdate doesn't bubble)
    grid.addEventListener(
      "timeupdate",
      (e) => {
        const videoEl = e.target;
        if (!videoEl || videoEl.tagName !== "VIDEO") return;
        const card = videoEl.closest ? videoEl.closest(".video-card") : null;
        if (!card) return;
        const labelEl = card.querySelector(".ts-btn-label");
        if (labelEl) {
          labelEl.textContent = `${t("markTsPrefix")} ${formatTimestampLabel(videoEl.currentTime)}`;
        }
      },
      true
    );

    const globalSection = document.getElementById("globalFeedbackSection");
    if (globalSection) {
      globalSection.addEventListener("click", handleCardAction);
      globalSection.addEventListener("input", handleNoteInput);
      globalSection.addEventListener("focusout", handleNoteFocusOut);
    }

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
      renderGlobalFeedbackCard();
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
      GLOBAL_FEEDBACK_VIDEO_ID,
      FEEDBACK_QUICK_TAGS,
      GLOBAL_DIRECTION_TAGS,
      MOOD_OPTIONS,
      ASPECT_PILLARS,
      NOTE_STARTERS,
      filterVisibleVideos,
      sortVideosPlayableFirst,
      buildFeedbackEventPayload,
      formatTimestampLabel,
      supportsSpeechRecognition,
      enqueueOutboxEvent,
      flushOutboxEvents,
      isSafeMediaUrl,
      isSafeWebhookUrl,
      buildWhatsappUrl,
    };
  }
})();
