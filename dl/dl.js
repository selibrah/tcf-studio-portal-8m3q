(() => {
  "use strict";

  const I18N = {
    fr: {
      brandTitle: "Atelier TCF Canada",
      brandSub: "Kit autonome · Antigravity & FFmpeg gratuit",
      backToPortal: "Revue Lot #01",
      kicker: "Installation clé en main · $0.00",
      title: "Installer TCF Canada Organic Studio",
      lead:
        "Téléchargez l'archive autonome et propre du studio (scripts Lot #01, moteur FFmpeg Law B gratuit, garde-fou Google Flow isolé port 19944 et tests automatisés) prête à ouvrir dans Antigravity sur macOS ou Windows.",
      passwordNotice:
        "Archive chiffrée — mot de passe transmis sur WhatsApp. Aucun mot de passe ni donnée privée n'est stocké sur ce portail public.",
      cardTitle: "Kit Client Complet",
      downloadCta: "Télécharger station-tcf-canada-kit.zip",
      sizeLabel: "Taille",
      filesLabel: "Fichiers",
      copyBtn: "Copier",
      copied: "Copié",
      loadingManifest: "Chargement des informations de l'archive…",
      manifestReady: "Vérifié sans fuite · archive ZIP standard Mac/Windows",
      manifestError: "Impossible de charger kit_manifest.json.",
      stepsHeading: "Mise en route en 4 étapes",
      step1Title: "Décompresser avec le mot de passe WhatsApp",
      step1Desc:
        "Ouvrez l'archive téléchargée avec Utilitaire d'archive (macOS) ou l'Explorateur Windows, puis saisissez le mot de passe envoyé en privé sur WhatsApp.",
      step2Title: "Lancer le script de vérification",
      step2Desc:
        "Vérifie Python 3.10+, Node.js, FFmpeg, Chrome, puis exécute le linter et les tests isolés du studio.",
      step3Title: "Ouvrir dans Antigravity & coller le Boot Prompt",
      step3Desc:
        "Ouvrez le dossier extrait dans Antigravity et collez le prompt ci-dessous pour charger instantanément l'état réel du Lot #01.",
      step4Title: "Connecter votre Google Flow isolé (port 19944)",
      step4Desc:
        "Lancez le profil Chrome dédié et connectez votre propre compte Google Flow pour débloquer les rendus MP4 1080p.",
      promptHeading: "Boot Prompt Antigravity (1 clic)",
      copyPrompt: "Copier le Boot Prompt",
      modulesHeading: "Contenu vérifié du kit",
      complianceFooter:
        "Plateforme indépendante de préparation au TCF Canada — non affiliée à France Éducation international (FEI) ni à Immigration, Réfugiés et Citoyenneté Canada (IRCC). Aucun score, visa ou statut de résidence permanente n'est garanti.",
    },
    ar: {
      brandTitle: "أستوديو TCF Canada",
      brandSub: "نسخة مستقلة · Antigravity و FFmpeg مجاني",
      backToPortal: "مراجعة الدفعة #01",
      kicker: "تثبيت جاهز · $0.00",
      title: "تحميل TCF Canada Organic Studio",
      lead:
        "حمّل الأرشيف النظيف والمستقل ديال الأستوديو (سكريبتات الدفعة #01، محرك FFmpeg المجاني، حماية Google Flow المعزول فـ port 19944 والاختبارات الأوتوماتيكية) جاهز يتفتح فـ Antigravity على Mac أو Windows.",
      passwordNotice:
        "الأرشيف محمي بكلمة مرور — كتوصلك عبر واتساب. ما كاين حتى باسورد ولا معطيات خاصة فهاد الموقع العمومي.",
      cardTitle: "الباك الكامل للعميل",
      downloadCta: "تحميل station-tcf-canada-kit.zip",
      sizeLabel: "الحجم",
      filesLabel: "عدد الملفات",
      copyBtn: "نسخ",
      copied: "تم النسخ",
      loadingManifest: "جاري تحميل معلومات الأرشيف…",
      manifestReady: "مفحوص بلا تسريبات · أرشيف ZIP عادي لـ Mac و Windows",
      manifestError: "تعذر تحميل ملف kit_manifest.json.",
      stepsHeading: "التشغيل فـ 4 خطوات",
      step1Title: "فك الضغط بكلمة مرور واتساب",
      step1Desc:
        "فتح الأرشيف بـ Archive Utility (Mac) أو Windows Explorer ودخل كلمة المرور اللي توصّلت بيها فواتساب.",
      step2Title: "شغّل سكريبت التحقق",
      step2Desc:
        "كيتأكد من Python 3.10+ و Node.js و FFmpeg و Chrome وكيدوز الفحص والاختبارات المعزولة.",
      step3Title: "فتح المجلد فـ Antigravity ولصق Boot Prompt",
      step3Desc:
        "فتح المجلد داخل Antigravity ولصق البرومبت لتحت باش يقرا الحالة الحقيقية ديال الدفعة #01.",
      step4Title: "ربط حساب Google Flow المعزول (port 19944)",
      step4Desc:
        "شغّل بروفايل Chrome المعزول ودخل بحساب Google ديالك الخاص بـ TCF Canada باش تبدا الرندرات 1080p.",
      promptHeading: "Boot Prompt ديال Antigravity (ضغطة وحدة)",
      copyPrompt: "نسخ Boot Prompt",
      modulesHeading: "محتوى الباك المفحوص",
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
    if (!text) return false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        showToast(t("copied"));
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
      document.execCommand("copy");
      showToast(t("copied"));
      return true;
    } catch (_err) {
      return false;
    } finally {
      document.body.removeChild(ta);
    }
  }

  function isSafeZipHref(href) {
    return typeof href === "string" && /^[A-Za-z0-9._-]+\.zip$/.test(href.trim());
  }

  function renderManifest() {
    const statusEl = document.getElementById("manifestStatus");
    const dlBtn = document.getElementById("downloadZipBtn");
    const verEl = document.getElementById("kitVersion");
    const sizeEl = document.getElementById("kitSize");
    const filesEl = document.getElementById("kitFiles");
    const shaEl = document.getElementById("kitSha");
    const shaBtn = document.getElementById("copyShaBtn");
    const promptEl = document.getElementById("bootPromptText");
    const modulesEl = document.getElementById("modulesList");

    if (state.loadFailed || !state.manifest) {
      if (statusEl) statusEl.textContent = state.loadFailed ? t("manifestError") : t("loadingManifest");
      if (dlBtn) dlBtn.setAttribute("aria-disabled", "true");
      if (shaBtn) shaBtn.disabled = true;
      return;
    }

    const m = state.manifest;
    if (verEl) verEl.textContent = `v${m.version || "1.0.0"}`;
    if (sizeEl) sizeEl.textContent = `${m.size_mb ?? "—"} MB`;
    if (filesEl) filesEl.textContent = String(m.file_count ?? "—");
    if (shaEl) shaEl.textContent = String(m.sha256 || "—");
    if (shaBtn) shaBtn.disabled = !m.sha256;
    if (dlBtn) {
      if (isSafeZipHref(m.download_href)) {
        dlBtn.setAttribute("href", m.download_href.trim());
        dlBtn.removeAttribute("aria-disabled");
      } else {
        dlBtn.setAttribute("aria-disabled", "true");
      }
    }
    if (promptEl) {
      promptEl.textContent = state.lang === "ar" ? (m.boot_prompt_ar || "") : (m.boot_prompt_fr || "");
    }
    if (modulesEl) {
      modulesEl.textContent = "";
      const mods = Array.isArray(m.modules) ? m.modules : [];
      mods.forEach((mod) => {
        const li = document.createElement("li");
        li.className = "module-item";
        const dot = document.createElement("span");
        dot.className = "module-dot";
        dot.setAttribute("aria-hidden", "true");
        const span = document.createElement("span");
        span.textContent = state.lang === "ar" ? (mod.label_ar || mod.label_fr || "") : (mod.label_fr || "");
        li.appendChild(dot);
        li.appendChild(span);
        modulesEl.appendChild(li);
      });
    }
    if (statusEl) statusEl.textContent = t("manifestReady");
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

  function bindEvents() {
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.lang = btn.getAttribute("data-lang") === "ar" ? "ar" : "fr";
        applyStaticI18n();
        renderManifest();
      });
    });

    const copyShaBtn = document.getElementById("copyShaBtn");
    if (copyShaBtn) {
      copyShaBtn.addEventListener("click", () => {
        if (state.manifest && state.manifest.sha256) {
          copyText(String(state.manifest.sha256));
        }
      });
    }

    const copyPromptBtn = document.getElementById("copyPromptBtn");
    if (copyPromptBtn) {
      copyPromptBtn.addEventListener("click", () => {
        if (!state.manifest) return;
        const prompt = state.lang === "ar" ? state.manifest.boot_prompt_ar : state.manifest.boot_prompt_fr;
        copyText(String(prompt || ""));
      });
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
