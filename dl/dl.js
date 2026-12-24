(() => {
  "use strict";

  const I18N = {
    fr: {
      brandTitle: "tcf-canada.net",
      brandSub: "Installation automatique · Claire",
      backToPortal: "Revue Claire",
      kicker: "Installation guidée par Antigravity",
      title: "Installer le Studio en 1 clic",
      subtitle:
        "Copiez cet unique prompt, collez-le dans Antigravity, et laissez-le tout télécharger et installer automatiquement.",
      copyPrompt: "Copier le prompt d'installation",
      copiedCta: "✓ Prompt copié ! Collez-le dans Antigravity",
      copiedToast: "Prompt copié ! Collez-le dans Antigravity",
      loadingManifest: "Préparation du prompt d'installation…",
      manifestReady: "Prêt à coller dans Antigravity — aucune manipulation manuelle requise.",
      manifestError: "Impossible de charger le prompt d'installation.",
      step1Title: "Copiez le prompt",
      step1Desc: "Cliquez sur le bouton vert ci-dessus.",
      step2Title: "Collez dans Antigravity",
      step2Desc: "Il télécharge le pack, vérifie tout et installe votre studio automatiquement.",
      previewPromptSummary: "Aperçu du prompt copié",
      copyPromptSecondary: "Copier le prompt",
      directPackSummary: "Lien direct du pack (.zip) — optionnel",
      downloadCta: "Télécharger station-tcf-canada-kit.zip",
      filesWord: "fichiers",
      complianceFooter:
        "Plateforme indépendante de préparation au TCF Canada — non affiliée à France Éducation international (FEI) ni à Immigration, Réfugiés et Citoyenneté Canada (IRCC). Aucun score, visa ou statut de résidence permanente n'est garanti.",
    },
    ar: {
      brandTitle: "tcf-canada.net",
      brandSub: "تثبيت تلقائي · كلير",
      backToPortal: "مراجعة كلير",
      kicker: "تثبيت موجه عبر Antigravity",
      title: "ثبّت الأستوديو فـ ضغطة وحدة",
      subtitle:
        "نسخ هاد البرومبت الوحيد، لصّقو فـ Antigravity، وخليه يتيليشارجي ويثبّت كلشي أوتوماتيكياً.",
      copyPrompt: "نسخ برومبت التثبيت",
      copiedCta: "✓ تم نسخ البرومبت! لصقو فـ Antigravity",
      copiedToast: "تم نسخ البرومبت! لصقو فـ Antigravity",
      loadingManifest: "جاري تحضير برومبت التثبيت…",
      manifestReady: "جاهز باش تلصقو فـ Antigravity — بلا حتى خطوة يدوية.",
      manifestError: "تعذر تحميل برومبت التثبيت.",
      step1Title: "نسخ البرومبت",
      step1Desc: "ضغط على الزر الأخضر الفوق.",
      step2Title: "لصقو فـ Antigravity",
      step2Desc: "غادي يحمّل الباك، يتأكد من كلشي ويثبّت الأستوديو أوتوماتيكيا.",
      previewPromptSummary: "معاينة البرومبت المنسوخ",
      copyPromptSecondary: "نسخ البرومبت",
      directPackSummary: "الرابط المباشر للباك (.zip) — اختياري",
      downloadCta: "تحميل station-tcf-canada-kit.zip",
      filesWord: "ملف",
      complianceFooter:
        "منصة مستقلة للتحضير لامتحان TCF Canada — غير تابعة لـ France Éducation international (FEI) ولا لـ IRCC. لا توجد أي ضمانة لنقطة أو فيزا أو إقامة دائمة.",
    },
  };

  const state = {
    lang: "fr",
    manifest: null,
    loadFailed: false,
  };

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.fr[key] || key;
  }

  let toastTimer = null;
  let ctaResetTimer = null;

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      el.hidden = true;
    }, 2600);
  }

  function showCopiedCtaState() {
    const btn = document.getElementById("copyPromptBtn");
    const label = document.getElementById("copyPromptBtnLabel");
    if (!btn || !label) return;
    btn.classList.add("is-copied");
    label.textContent = t("copiedCta");
    window.clearTimeout(ctaResetTimer);
    ctaResetTimer = window.setTimeout(() => {
      btn.classList.remove("is-copied");
      label.textContent = t("copyPrompt");
    }, 3600);
  }

  async function copyText(text) {
    if (!text) return false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        showToast(t("copiedToast"));
        return true;
      } catch (_err) {
        // Fall back to textarea copy.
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
      const ok = document.execCommand("copy");
      if (ok) {
        showToast(t("copiedToast"));
      }
      return Boolean(ok);
    } catch (_err) {
      return false;
    } finally {
      document.body.removeChild(ta);
    }
  }

  function isSafeZipHref(href) {
    return typeof href === "string" && /^[A-Za-z0-9._-]+\.zip$/.test(href.trim());
  }

  function getActivePrompt() {
    if (!state.manifest) return "";
    if (state.lang === "ar") {
      return String(state.manifest.autopilot_prompt_ar || state.manifest.boot_prompt_ar || "");
    }
    return String(state.manifest.autopilot_prompt_fr || state.manifest.boot_prompt_fr || "");
  }

  function renderManifest() {
    const statusEl = document.getElementById("manifestStatus");
    const dlBtn = document.getElementById("downloadZipBtn");
    const verEl = document.getElementById("kitVersion");
    const sizeEl = document.getElementById("kitSize");
    const filesEl = document.getElementById("kitFiles");
    const promptEl = document.getElementById("bootPromptText");
    const copyBtn = document.getElementById("copyPromptBtn");
    const copySecBtn = document.getElementById("copyPromptSecondaryBtn");

    if (state.loadFailed || !state.manifest) {
      if (statusEl) statusEl.textContent = state.loadFailed ? t("manifestError") : t("loadingManifest");
      if (dlBtn) dlBtn.setAttribute("aria-disabled", "true");
      if (copyBtn) copyBtn.disabled = true;
      if (copySecBtn) copySecBtn.disabled = true;
      return;
    }

    const m = state.manifest;
    const prompt = getActivePrompt();
    if (verEl) verEl.textContent = `v${m.version || "1.1.0"}`;
    if (sizeEl) sizeEl.textContent = `${m.size_mb ?? "—"} MB`;
    if (filesEl) filesEl.textContent = String(m.file_count ?? "—");
    if (dlBtn) {
      if (isSafeZipHref(m.download_href)) {
        dlBtn.setAttribute("href", m.download_href.trim());
        dlBtn.removeAttribute("aria-disabled");
      } else {
        dlBtn.setAttribute("aria-disabled", "true");
      }
    }
    if (promptEl) promptEl.textContent = prompt;
    if (copyBtn) copyBtn.disabled = !prompt;
    if (copySecBtn) copySecBtn.disabled = !prompt;
    if (statusEl) statusEl.textContent = t("manifestReady");
  }

  function applyStaticI18n() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    });
    const copyBtn = document.getElementById("copyPromptBtn");
    if (copyBtn) copyBtn.classList.remove("is-copied");
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      const active = btn.getAttribute("data-lang") === state.lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  async function handleCopyPrompt() {
    const prompt = getActivePrompt();
    if (!prompt) return;
    const ok = await copyText(prompt);
    if (ok) {
      showCopiedCtaState();
    }
  }

  function bindEvents() {
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.lang = btn.getAttribute("data-lang") === "ar" ? "ar" : "fr";
        applyStaticI18n();
        renderManifest();
      });
    });

    const copyBtn = document.getElementById("copyPromptBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", handleCopyPrompt);
    }

    const copySecBtn = document.getElementById("copyPromptSecondaryBtn");
    if (copySecBtn) {
      copySecBtn.addEventListener("click", handleCopyPrompt);
    }
  }

  async function init() {
    applyStaticI18n();
    bindEvents();
    try {
      const resp = await fetch("../data/kit_manifest.json", { cache: "no-store" });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      if (!data || typeof data !== "object") throw new Error("Invalid manifest");
      state.manifest = data;
      state.loadFailed = false;
    } catch (_err) {
      state.loadFailed = true;
    }
    renderManifest();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
