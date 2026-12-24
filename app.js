(() => {
  "use strict";

  const STORAGE_KEY = "tcf_studio_portal_review_v1";

  const I18N = {
    fr: {
      brandTitle: "Atelier TCF Canada",
      brandSub: "Espace privé de validation · tcf-canada.net",
      batchPill: "Lot #01 · 9 vidéos",
      installStudio: "Installer le Studio",
      heroTitle: "Salle de revue du Lot #01",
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
      sendWhatsapp: "Envoyer sur WhatsApp",
      allPersonas: "Toutes",
      statusAll: "Tous statuts",
      statusApproved: "Approuvées",
      statusRevision: "À réviser",
      statusPending: "En attente",
      awaitingRender: "Script prêt · Flow 4A requis",
      renderedReady: "MP4 1080p prêt",
      openStoryboard: "Voir le Storyboard [A→B→C]",
      downloadMp4: "Télécharger 1080p MP4",
      copyCaption: "Copier la légende",
      copied: "Copié",
      repliesTitle: "Réponses Commentaires & WhatsApp (HQ10)",
      replyPrice: "Réponse Prix",
      replyLink: "Réponse Lien",
      replySkeptic: "Réponse Sceptique",
      replyWa: "Ouverture WhatsApp",
      copyBtn: "Copier",
      approveBtn: "Approuver",
      reviseBtn: "Demander une révision",
      notePlaceholder: "Votre note pour le montage, le script ou le ton…",
      saveBtn: "Enregistrer",
      savedPrefix: "Enregistré",
      notSaved: "Sauvegarde locale automatique",
      emptyFilter: "Aucune vidéo ne correspond à ce filtre.",
      clipA: "Clip A · Accroche 3s",
      clipB: "Clip B · Preuve / Piège",
      clipC: "Clip C · Appel à l'action",
      subtitleLabel: "Sous-titre à l'écran",
      motionLabel: "Mouvement frame 1",
      freeFact: "3 séries CO/CE gratuites · 0 inscription",
      loadError: "Impossible de charger les données du studio. Vérifiez studio_data.json.",
      exportedOk: "JSON exporté (prêt pour sync studio)",
      webhookSent: "Bilan envoyé au webhook et exporté",
      webhookFailed: "Webhook injoignable — JSON téléchargé localement",
    },
    ar: {
      brandTitle: "أستوديو TCF Canada",
      brandSub: "فضاء خاص للمراجعة · tcf-canada.net",
      batchPill: "الدفعة #01 · 9 فيديوهات",
      installStudio: "تحميل السيستيم",
      heroTitle: "قاعة مراجعة الدفعة #01",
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
      exportJson: "تصدير JSON",
      sendWhatsapp: "إرسال عبر واتساب",
      allPersonas: "الكل",
      statusAll: "جميع الحالات",
      statusApproved: "موافق عليها",
      statusRevision: "تحتاج تعديل",
      statusPending: "في الانتظار",
      awaitingRender: "سكريبت واجد · انتظار Flow 4A",
      renderedReady: "MP4 1080p واجد",
      openStoryboard: "شوف الستوريبورد [A→B→C]",
      downloadMp4: "تحميل 1080p MP4",
      copyCaption: "نسخ الكابشن",
      copied: "تم النسخ",
      repliesTitle: "ردود التعليقات وواتساب (HQ10)",
      replyPrice: "رد الثمن",
      replyLink: "رد الرابط",
      replySkeptic: "رد المشكك",
      replyWa: "افتتاحية واتساب",
      copyBtn: "نسخ",
      approveBtn: "موافق",
      reviseBtn: "طلب تعديل",
      notePlaceholder: "كتب ملاحظتك على المونتاج أو السكريبت أو الأسلوب…",
      saveBtn: "حفظ",
      savedPrefix: "تم الحفظ",
      notSaved: "حفظ تلقائي محلي",
      emptyFilter: "ما كاين حتى فيديو بهاد الفلتر.",
      clipA: "المقطع A · خطاف 3 ثوانٍ",
      clipB: "المقطع B · الشرح / الفخ",
      clipC: "المقطع C · الدعوة للعمل",
      subtitleLabel: "الترجمة على الشاشة",
      motionLabel: "حركة بداية اللقطة",
      freeFact: "3 سلاسل CO/CE فابور · بلا تسجيل",
      loadError: "تعذر تحميل بيانات الأستوديو. تأكد من studio_data.json.",
      exportedOk: "تم تصدير JSON بنجاح",
      webhookSent: "تم الإرسال للـ webhook وتنزيل JSON",
      webhookFailed: "الـ webhook غير متاح — تم تنزيل JSON محلياً",
    },
  };

  const state = {
    lang: "fr",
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
    lastTriggerEl: null,
  };

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.fr[key] || key;
  }

  function loadReviews() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          state.reviews = parsed;
        }
      }
    } catch (_err) {
      state.reviews = {};
    }
  }

  function persistReviews() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.reviews));
    } catch (_err) {
      // Ignore storage quota errors cleanly.
    }
  }

  function getReview(videoId) {
    return state.reviews[videoId] || { status: "pending", note: "", updated_at: null };
  }

  function setReview(videoId, patch) {
    const prev = getReview(videoId);
    state.reviews[videoId] = {
      status: patch.status !== undefined ? patch.status : prev.status,
      note: patch.note !== undefined ? patch.note : prev.note,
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

  function buildWhatsappUrl(rawNumber, message) {
    const digits = String(rawNumber || "").replace(/[^\d]/g, "");
    const encoded = encodeURIComponent(message);
    return digits ? `https://wa.me/${digits}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
  }

  function updateRenderNotice() {
    const notice = document.getElementById("renderNotice");
    const noticeText = document.getElementById("renderNoticeText");
    if (!notice || !noticeText) return;
    const videos = (state.data && Array.isArray(state.data.videos) ? state.data.videos : []);
    const totalCount = videos.length;
    const renderedCount = videos.filter((v) => isSafeMediaUrl(v.video_url)).length;
    if (totalCount > 0 && renderedCount === totalCount) {
      notice.hidden = true;
      return;
    }
    notice.hidden = false;
    if (renderedCount > 0) {
      noticeText.textContent =
        state.lang === "ar"
          ? `${renderedCount}/${totalCount} فيديوهات 1080p واجدة — باقي الرندرات قيد الإعداد.`
          : `${renderedCount}/${totalCount} vidéos 1080p prêtes — les rendus restants sont en cours.`;
    } else {
      noticeText.textContent = t("renderNotice");
    }
  }

  function formatTime(iso) {
    if (!iso) return t("notSaved");
    try {
      const d = new Date(iso);
      return `${t("savedPrefix")} · ${d.toLocaleTimeString(state.lang === "ar" ? "ar-MA" : "fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      })}`;
    } catch (_err) {
      return t("savedPrefix");
    }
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
    const videos = state.data.videos;

    const activePersonas = state.data.personas.filter((p) => p.status === "ACTIVE_BATCH_01");
    const personaButtons = [
      { id: "all", label: `${t("allPersonas")} (${videos.length})` },
      ...activePersonas.map((p) => ({
        id: p.id,
        label: `${p.name} (${videos.filter((v) => v.persona_id === p.id).length})`,
      })),
    ];

    personaHost.innerHTML = personaButtons
      .map(
        (b) =>
          `<button type="button" class="filter-pill${state.personaFilter === b.id ? " is-active" : ""}" data-persona="${escapeHtml(
            b.id
          )}">${escapeHtml(b.label)}</button>`
      )
      .join("");

    const statusButtons = [
      { id: "all", label: t("statusAll") },
      { id: "approved", label: t("statusApproved") },
      { id: "revision_requested", label: t("statusRevision") },
      { id: "pending", label: t("statusPending") },
    ];

    statusHost.innerHTML = statusButtons
      .map(
        (b) =>
          `<button type="button" class="filter-pill${state.statusFilter === b.id ? " is-active" : ""}" data-status="${escapeHtml(
            b.id
          )}">${escapeHtml(b.label)}</button>`
      )
      .join("");
  }

  function updateCounters() {
    if (!state.data) return;
    let approved = 0;
    let revision = 0;
    let notes = 0;
    state.data.videos.forEach((v) => {
      const r = getReview(v.id);
      if (r.status === "approved") approved += 1;
      if (r.status === "revision_requested") revision += 1;
      if (r.note && r.note.trim().length > 0) notes += 1;
    });
    document.getElementById("countApproved").textContent = String(approved);
    document.getElementById("countRevision").textContent = String(revision);
    document.getElementById("countNotes").textContent = String(notes);
  }

  function renderVideos() {
    const grid = document.getElementById("videoGrid");
    if (!grid || !state.data) return;

    const filtered = state.data.videos.filter((v) => {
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
        const caption = v.captions[plat] || "";
        const hashtags = (v.hashtags || []).join(" ");
        const title = state.lang === "ar" ? v.title_ar : v.title_fr;
        const angle = state.lang === "ar" ? v.angle_label_ar : v.angle_label_fr;
        const safeVideoUrl = isSafeMediaUrl(v.video_url) ? v.video_url.trim() : null;
        const safeDownloadUrl = isSafeMediaUrl(v.download_url) ? v.download_url.trim() : null;
        const safePosterUrl = isSafeMediaUrl(v.portal_ref_image) ? v.portal_ref_image.trim() : "";
        const isLive = Boolean(safeVideoUrl);

        const stageMedia = isLive
          ? `<video class="stage-video" controls playsinline preload="metadata" poster="${escapeHtml(
              safePosterUrl
            )}" src="${escapeHtml(safeVideoUrl)}"></video>`
          : `<img class="stage-portrait" src="${escapeHtml(safePosterUrl)}" alt="${escapeHtml(
              v.persona_name
            )}" loading="lazy">`;

        const cardStateClass =
          rev.status === "approved"
            ? " is-approved"
            : rev.status === "revision_requested"
            ? " is-revision"
            : "";

        return `
        <article class="video-card${cardStateClass}" data-video-id="${escapeHtml(v.id)}">
          <div class="stage-wrap">
            ${stageMedia}
            <div class="stage-scrim"></div>
            <div class="stage-top">
              <span class="status-badge${isLive ? " status-badge--live" : ""}">${escapeHtml(
                isLive ? t("renderedReady") : t("awaitingRender")
              )}</span>
              <span class="duration-badge" dir="ltr">00:${String(v.target_duration_s).padStart(2, "0")}</span>
            </div>
            <div class="stage-bottom">
              <div class="stage-meta">
                <span class="persona-tag">${escapeHtml(v.persona_name)}</span>
                <span class="angle-tag"><bdi dir="auto">${escapeHtml(angle)}</bdi></span>
              </div>
              <h2 class="card-title"><bdi dir="auto">${escapeHtml(title)}</bdi></h2>
              <div class="stage-actions">
                <button type="button" class="btn btn-primary-stage" data-action="storyboard" data-id="${escapeHtml(
                  v.id
                )}">${escapeHtml(t("openStoryboard"))}</button>
                ${
                  isLive && safeDownloadUrl
                    ? `<a class="btn" href="${escapeHtml(safeDownloadUrl)}" download>${escapeHtml(
                        t("downloadMp4")
                      )}</a>`
                    : ""
                }
              </div>
            </div>
          </div>

          <div class="card-body">
            <p class="offer-line"><bdi dir="auto">${escapeHtml(v.offer_focus)}</bdi></p>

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

            <details class="hq10-drawer">
              <summary>${escapeHtml(t("repliesTitle"))}</summary>
              <div class="reply-list">
                ${renderReplyRow(v.id, "comment_price_reply", t("replyPrice"), v.hq10_voss_replies.comment_price_reply)}
                ${renderReplyRow(v.id, "comment_link_reply", t("replyLink"), v.hq10_voss_replies.comment_link_reply)}
                ${renderReplyRow(v.id, "comment_skeptic_reply", t("replySkeptic"), v.hq10_voss_replies.comment_skeptic_reply)}
                ${renderReplyRow(v.id, "whatsapp_opener", t("replyWa"), v.hq10_voss_replies.whatsapp_opener)}
              </div>
            </details>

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
              <textarea class="note-input" data-action="note" data-id="${escapeHtml(
                v.id
              )}" placeholder="${escapeHtml(t("notePlaceholder"))}">${escapeHtml(rev.note || "")}</textarea>
              <div class="note-footer">
                <span class="saved-hint" id="saved-${escapeHtml(v.id)}">${escapeHtml(formatTime(rev.updated_at))}</span>
                <button type="button" class="btn-mini" data-action="save-note" data-id="${escapeHtml(
                  v.id
                )}">${escapeHtml(t("saveBtn"))}</button>
              </div>
            </div>
          </div>
        </article>`;
      })
      .join("");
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

  function openStoryboard(videoId, triggerEl) {
    if (!state.data) return;
    const video = state.data.videos.find((v) => v.id === videoId);
    if (!video) return;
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
    const items = state.data.videos.map((v) => {
      const r = getReview(v.id);
      return {
        video_id: v.id,
        status: r.status,
        note: (r.note || "").trim(),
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

    let webhookOk = false;
    if (state.config.webhook_url) {
      try {
        const resp = await fetch(state.config.webhook_url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: jsonText,
        });
        webhookOk = resp.ok;
      } catch (_err) {
        webhookOk = false;
      }
    }

    const blob = new Blob([jsonText], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tcf_portal_feedback_${state.data.batch_id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    if (state.config.webhook_url) {
      showToast(webhookOk ? t("webhookSent") : t("webhookFailed"));
    } else {
      showToast(t("exportedOk"));
    }
  }

  function bindEvents() {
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
      const btn = e.target.closest("[data-persona]");
      if (!btn) return;
      state.personaFilter = btn.getAttribute("data-persona") || "all";
      renderFilters();
      renderVideos();
    });

    document.getElementById("reviewFilters").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-status]");
      if (!btn) return;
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
      const video = state.data.videos.find((v) => v.id === id);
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
        const full = `${video.captions[plat]}\n\n${(video.hashtags || []).join(" ")}`;
        copyText(full);
      } else if (action === "copy-reply") {
        const rk = target.getAttribute("data-reply");
        copyText(video.hq10_voss_replies[rk] || "");
      } else if (action === "verdict") {
        const chosen = target.getAttribute("data-verdict");
        const current = getReview(id).status;
        const nextStatus = current === chosen ? "pending" : chosen;
        setReview(id, { status: nextStatus });
        const card = target.closest(".video-card");
        if (card) {
          card.classList.toggle("is-approved", nextStatus === "approved");
          card.classList.toggle("is-revision", nextStatus === "revision_requested");
          card.querySelectorAll('.verdict-btn[data-action="verdict"]').forEach((btn) => {
            const isSelected = btn.getAttribute("data-verdict") === nextStatus;
            btn.classList.toggle("is-selected", isSelected);
            btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
          });
          const hint = card.querySelector(".saved-hint");
          if (hint) hint.textContent = formatTime(getReview(id).updated_at);
        }
      } else if (action === "save-note") {
        const card = target.closest(".video-card");
        const ta = card ? card.querySelector(".note-input") : null;
        if (ta) {
          setReview(id, { note: ta.value });
          const hint = card.querySelector(".saved-hint");
          if (hint) hint.textContent = formatTime(getReview(id).updated_at);
          showToast(t("savedPrefix"));
        }
      }
    });

    grid.addEventListener("input", (e) => {
      const ta = e.target.closest(".note-input");
      if (!ta) return;
      const id = ta.getAttribute("data-id");
      if (!id) return;
      setReview(id, { note: ta.value });
      const card = ta.closest(".video-card");
      const hint = card ? card.querySelector(".saved-hint") : null;
      if (hint) hint.textContent = formatTime(getReview(id).updated_at);
    });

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
})();
