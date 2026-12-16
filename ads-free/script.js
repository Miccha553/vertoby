(() => {
  "use strict";

  const root = document.documentElement;
  const base = root.dataset.base || "./";
  const page = document.body?.dataset?.page || "home";
  const portfolioRegions = ["belarus", "russia", "europe", "usa"];
  let portfolioRegion = new URLSearchParams(location.search).get("region") || "belarus";
  if (!portfolioRegions.includes(portfolioRegion)) portfolioRegion = "belarus";

  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isFileProtocol = location.protocol === "file:";
  const isMobileViewport = window.matchMedia && window.matchMedia("(max-width: 767px)").matches;

  const fbqSafe = (...args) => {
    try {
      if (typeof window.fbq === "function") window.fbq(...args);
    } catch (_) {}
  };

  const bindPixelTracking = () => {
    if (document.documentElement.dataset.pixelBound) return;
    document.documentElement.dataset.pixelBound = "1";

    document.addEventListener("click", (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;

      const a = t.closest("a");
      if (!a) return;
      const href = String(a.getAttribute("href") || "");
      const isBtn = a.classList.contains("btn");

      // Phone / Telegram clicks
      if (href.startsWith("tel:")) {
        if (isBtn) fbqSafe("track", "Lead", { source: "cta", method: "phone" });
        else fbqSafe("track", "Contact", { method: "phone" });
        return;
      }
      if (href.includes("t.me/")) {
        if (isBtn) fbqSafe("track", "Lead", { source: "cta", method: "telegram" });
        else fbqSafe("track", "Contact", { method: "telegram" });
        return;
      }

      // CTA clicks (exclude portfolio navigation)
      if (!isBtn) return;
      const id = a.getAttribute("id") || "";
      if (id === "heroSecondary" || id === "portfolioMore") return;

      fbqSafe("track", "Lead", { source: "cta" });
    });
  };

  const STORAGE_KEY = "verto_ads_free_lang";
  let savedLang = null;
  try {
    savedLang = localStorage.getItem(STORAGE_KEY);
  } catch (_) {
    savedLang = null;
  }

  const browserLang = String(navigator.language || "ru").toLowerCase();
  const urlLangRaw = (() => {
    try {
      return new URLSearchParams(location.search || "").get("lang");
    } catch (_) {
      return null;
    }
  })();
  const urlLang = String(urlLangRaw || "").toLowerCase();
  const forcedLang = urlLang === "en" ? "en" : (urlLang === "ru" ? "ru" : "");
  // Default language: RU (unless URL forces / user saved preference)
  let lang = forcedLang || (savedLang === "ru" || savedLang === "en" ? savedLang : "ru");

  if (forcedLang) {
    try {
      localStorage.setItem(STORAGE_KEY, forcedLang);
    } catch (_) {}
  }

  const t0 = performance.now();

  const $id = (id) => document.getElementById(id);
  const $$ = (sel, parent = document) => Array.from(parent.querySelectorAll(sel));

  const escapeHtml = (value) => String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

  const setText = (id, text) => {
    const el = $id(id);
    if (el) el.textContent = String(text ?? "");
  };

  const setHref = (id, href) => {
    const el = $id(id);
    if (el && href) el.setAttribute("href", String(href));
  };

  const setAttr = (id, name, value) => {
    const el = $id(id);
    if (!el) return;
    if (value === null || value === undefined) return;
    el.setAttribute(String(name), String(value));
  };

  const formatPhone375 = (value) => {
    const digits = String(value || "").replace(/\D/g, "");
    const local = (digits.startsWith("375") ? digits.slice(3) : digits).slice(0, 9);
    const p1 = local.slice(0, 2);
    const p2 = local.slice(2, 5);
    const p3 = local.slice(5, 7);
    const p4 = local.slice(7, 9);
    let out = "+375";
    if (p1) out += ` ${p1}`;
    if (p2) out += ` ${p2}`;
    if (p3) out += ` ${p3}`;
    if (p4) out += ` ${p4}`;
    return out;
  };

  const normalizePhone375 = (value) => {
    const digits = String(value || "").replace(/\D/g, "");
    const full = digits.startsWith("375") ? digits : (`375${digits}`);
    if (!/^375[1-9]\d{8}$/.test(full)) return "";
    return formatPhone375(full);
  };

  const isValidPhone375 = (value) => /^\+375\s[1-9]\d\s\d{3}\s\d{2}\s\d{2}$/.test(String(value || "").trim());

  const sanitizeLeadName = (value) => String(value || "").normalize("NFC").replace(/[^\p{L}\p{M} ]/gu, "");
  const isValidLeadName = (value) => value === "" || (
    Array.from(value).length >= 2 && Array.from(value).length <= 80 && /^\p{L}[\p{L}\p{M}]*(?: +\p{L}[\p{L}\p{M}]*)*$/u.test(value)
  );

  function setupLeadForm(content) {
    const ui = content?.ui?.[lang];
    const contacts = content?.contacts || {};
    if (!ui) return;

    const phonePretty = ui?.phonePretty || contacts.phone || "";

    setText("formNameLabel", ui?.form?.name || (lang === "ru" ? "Имя" : "Name"));
    setText("formPhoneLabel", ui?.form?.phone || (lang === "ru" ? "Телефон" : "Phone"));
    setText("formMessageLabel", ui?.form?.message || (lang === "ru" ? "Задача" : "Task"));
    setText("formContactMethodLabel", ui?.form?.contactMethod || (lang === "ru" ? "Как лучше с вами связаться?" : "Best way to contact you?"));
    setText("formMethodCall", ui?.form?.methods?.call || (lang === "ru" ? "Позвонить" : "Call"));
    setText("formMethodTelegram", ui?.form?.methods?.telegram || "Telegram");
    setText("formMethodViber", ui?.form?.methods?.viber || "Viber");
    setText("formMethodWhatsApp", ui?.form?.methods?.whatsapp || "WhatsApp");
    setText("formSubmitText", ui?.form?.submit || (lang === "ru" ? "Отправить" : "Send"));
    setText("formFineprint", ui?.form?.fineprint || "");

    setAttr("leadName", "placeholder", ui?.form?.placeholders?.name || "");
    setAttr("leadPhone", "placeholder", ui?.form?.placeholders?.phone || "");
    setAttr("leadMessage", "placeholder", ui?.form?.placeholders?.message || "");
    setAttr("leadPhone", "maxlength", "17");
    setAttr("leadPhone", "inputmode", "numeric");
    setAttr("leadPhone", "autocomplete", "tel-national");
    setAttr("leadPhone", "pattern", "\\+375\\s\\d{2}\\s\\d{3}\\s\\d{2}\\s\\d{2}");

    setText("quickPhoneLabel", ui?.contacts?.phoneLabel || (lang === "ru" ? "Телефон" : "Phone"));
    setText("quickPhoneText", phonePretty);
    setHref("quickPhone", contacts.phone ? `tel:${contacts.phone}` : "");
    setText("quickTgText", ui?.contacts?.telegramValue || "@Verto_digital");
    setHref("quickTg", contacts.telegram || "");

    const nameInput = $id("leadName");
    if (nameInput) {
      nameInput.title = lang === "ru" ? "Только буквы и пробелы" : "Letters and spaces only";
      if (!nameInput.dataset.nameBound) {
        nameInput.dataset.nameBound = "1";
        const cleanName = () => {
          const original = nameInput.value;
          const clean = sanitizeLeadName(original);
          if (original === clean) return;
          const cursor = nameInput.selectionStart;
          nameInput.value = clean;
          if (cursor !== null) {
            const nextCursor = sanitizeLeadName(original.slice(0, cursor)).length;
            nameInput.setSelectionRange(nextCursor, nextCursor);
          }
        };
        nameInput.addEventListener("input", (event) => {
          if (!event.isComposing) cleanName();
        });
        nameInput.addEventListener("compositionend", cleanName);
      }
    }

    const phoneInput = $id("leadPhone");
    if (phoneInput && !phoneInput.dataset.maskBound) {
      phoneInput.dataset.maskBound = "1";
      phoneInput.value = String(phoneInput.value || "").trim() ? formatPhone375(phoneInput.value) : "+375 ";

      phoneInput.addEventListener("focus", () => {
        if (!String(phoneInput.value || "").trim()) phoneInput.value = "+375 ";
      });

      phoneInput.addEventListener("input", () => {
        phoneInput.value = formatPhone375(phoneInput.value);
      });

      phoneInput.addEventListener("beforeinput", (e) => {
        if (!(e instanceof InputEvent)) return;
        if (!e.data) return;
        if (!/^\d+$/.test(e.data)) e.preventDefault();
      });

      phoneInput.addEventListener("keydown", (e) => {
        const allow = ["Backspace", "Delete", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Tab", "Home", "End", "Enter"];
        if (allow.includes(e.key) || e.ctrlKey || e.metaKey) return;
        if (!/^\d$/.test(e.key)) e.preventDefault();
      });

      phoneInput.addEventListener("paste", (e) => {
        e.preventDefault();
        const text = e.clipboardData?.getData("text") || "";
        phoneInput.value = formatPhone375(text);
      });
    }

    const form = $id("leadForm");
    if (form && !form.dataset.bound) {
      form.dataset.bound = "1";
      let submitting = false;
      let requestId = '';
      let signature = '';
      const submit = $id("leadSubmit");
      const attributionKey = 'verto_ads_free_attribution';
      let attribution = {};
      try { attribution = JSON.parse(sessionStorage.getItem(attributionKey) || '{}'); } catch (_) {}
      const search = new URLSearchParams(location.search);
      ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id','fbclid','gclid','yclid'].forEach(key => {
        const value = search.get(key);
        if (value) attribution[key] = value.slice(0, ['fbclid','gclid','yclid'].includes(key) ? 512 : 120).replace(/[\x00-\x1f\x7f]/g, '');
      });
      try { sessionStorage.setItem(attributionKey, JSON.stringify(attribution)); } catch (_) {}
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (submitting) return;
        const msg = $id("leadMsg");
        const name = String(nameInput?.value || "").trim();
        if (!isValidLeadName(name)) {
          if (msg) {
            msg.className = "form__msg err";
            msg.textContent = lang === "ru"
              ? "В имени можно использовать только буквы и пробелы (до 80 символов)."
              : "Use only letters and spaces in your name (up to 80 characters).";
          }
          nameInput?.focus();
          return;
        }
        const phone = normalizePhone375(String($id("leadPhone")?.value || "").trim());
        if (!isValidPhone375(phone)) {
          if (msg) {
            msg.className = "form__msg err";
            msg.textContent = lang === "ru"
              ? "Введите телефон в формате +375 XX XXX XX XX"
              : "Enter phone in format +375 XX XXX XX XX";
          }
          if (phoneInput) {
            phoneInput.value = phone;
            phoneInput.focus();
          }
          return;
        }
        if (msg) {
          msg.className = "form__msg";
          msg.textContent = ui?.form?.sending || (lang === "ru" ? "Отправка..." : "Sending...");
        }
        const payload = {
          name,
          phone,
          message: String($id("leadMessage")?.value || "").trim(),
          contact_method: String($id("leadContactMethod")?.value || "").trim(),
          website: String($id("leadWebsite")?.value || "").trim(),
          lang,
          page: location.pathname,
          source: "ads-free",
          consent: true,
          interest: "Сайт без предоплаты — рекламный раздел ads-free",
          attribution,
          tts: Math.round((performance.now() - t0) / 1000)
        };

        const nextSignature = JSON.stringify({...payload,tts:0});
        if (!requestId || signature !== nextSignature) {
          requestId = Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
          signature = nextSignature;
        }
        payload.request_id = requestId;
        submitting = true;
        if (submit) submit.disabled = true;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);
        try {
          const res = await fetch(`${base}../lead.php`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
            signal: controller.signal
          });
          const data = await res.json();
          if (!res.ok || !data.ok) {
            if (msg) {
              msg.classList.add("err");
              msg.textContent = data.error || (lang === "ru" ? "Ошибка отправки" : "Send failed");
            }
            return;
          }
          if (msg) {
            msg.classList.add("ok");
            msg.textContent = ui?.form?.sent || (lang === "ru"
              ? "Заявка отправлена. Мы свяжемся с вами в ближайшее время."
              : "Sent. We'll contact you shortly.");
          }
          if (data.accepted !== false) {
            fbqSafe("track", "Lead", { source: "form" });
            try { if (typeof window.ym === 'function') window.ym(114134032, 'reachGoal', 'lead_form'); } catch (_) {}
          }
          requestId = '';
          form.reset();
          if (phoneInput) phoneInput.value = "+375 ";
        } catch (_) {
          if (msg) {
            msg.classList.add("err");
            msg.textContent = (lang === "ru" ? "Не удалось отправить заявку. Данные остались в форме — попробуйте ещё раз или свяжитесь с нами напрямую." : "Unable to send. Your details remain in the form. Please try again or contact us directly.");
          }
        } finally {
          clearTimeout(timeout);
          submitting = false;
          if (submit) submit.disabled = false;
        }
      });
    }
  }

  function setupContactPopup(content) {
    const popup = $id("contactPopup");
    if (!popup) return;

    const ui = content?.ui?.[lang] || {};
    const contacts = content?.contacts || {};
    const ru = lang === "ru";
    const digits = String(contacts.phone || "").replace(/\D/g, "");
    const viber = digits ? `viber://chat?number=%2B${digits}` : "#";

    setText("contactPopupTitle", ru ? "Выберите удобный способ связи" : "Choose a convenient way to contact");
    setText("contactPopupText", ru ? "Можете оставить заявку на сайте или связаться напрямую." : "You can leave a request on the website or contact us directly.");
    setText("contactPopupRequestText", ru ? "Оставить заявку на сайте" : "Leave a request on the website");
    setText("contactPopupCallText", ui?.form?.methods?.call || (ru ? "Позвонить" : "Call"));
    setText("contactPopupTgText", ui?.form?.methods?.telegram || "Telegram");
    setText("contactPopupViberText", ui?.form?.methods?.viber || "Viber");
    setText("contactPopupCloseText", ru ? "Закрыть" : "Close");

    setHref("contactPopupCall", contacts.phone ? `tel:${contacts.phone}` : "#");
    setHref("contactPopupTg", contacts.telegram || "#");
    setHref("contactPopupViber", viber);
    setHref("contactPopupRequest", "#lead");

    const open = () => {
      popup.classList.add("is-open");
      popup.setAttribute("aria-hidden", "false");
      document.body.classList.add("no-scroll");
    };

    const close = () => {
      popup.classList.remove("is-open");
      popup.setAttribute("aria-hidden", "true");
      document.body.classList.remove("no-scroll");
    };

    if (!popup.dataset.bound) {
      popup.dataset.bound = "1";

      document.addEventListener("click", (e) => {
        const t = e.target;
        if (!(t instanceof Element)) return;
        const trigger = t.closest("[data-open-contact-popup]");
        if (trigger) {
          e.preventDefault();
          open();
          return;
        }
        if (!popup.classList.contains("is-open")) return;
        if (t.matches("[data-contact-close]") || t === popup) {
          e.preventDefault();
          close();
          return;
        }
        const req = t.closest("#contactPopupRequest");
        if (req) {
          e.preventDefault();
          close();
          const lead = document.querySelector("#lead");
          if (lead) {
            lead.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && popup.classList.contains("is-open")) {
          close();
        }
      });
    }
  }

  const hideEl = (id) => {
    const el = $id(id);
    if (!el) return;
    el.style.display = "none";
    el.setAttribute("aria-hidden", "true");
    el.removeAttribute("href");
  };

  async function fetchJson(url, timeoutMs = 9000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { cache: "no-store", signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  function getEmbeddedContent() {
    const c = globalThis.__VERTO_CONTENT__;
    if (c && typeof c === "object" && c.ui) return c;
    return null;
  }

  async function ensureEmbeddedContentLoaded() {
    const already = getEmbeddedContent();
    if (already) return already;
    return await new Promise((resolve) => {
      const s = document.createElement("script");
      s.src = `${base}data/content.js`;
      s.async = true;
      s.onload = () => resolve(getEmbeddedContent());
      s.onerror = () => resolve(null);
      document.head.appendChild(s);
    });
  }

  async function loadContent() {
    return getEmbeddedContent() || await ensureEmbeddedContentLoaded();
  }

  function fixFileProtocolLinks() {
    if (!isFileProtocol) return;
    const schemeRe = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;
    $$('a[href]').forEach((a) => {
      const raw = a.getAttribute('href');
      if (!raw) return;
      if (raw.startsWith('#')) return;
      if (raw.startsWith('//')) return;
      if (schemeRe.test(raw)) return;
      if (raw.includes('mainpanel')) return;

      const idx = raw.indexOf('#');
      const pathPart = idx >= 0 ? raw.slice(0, idx) : raw;
      const hashPart = idx >= 0 ? raw.slice(idx) : '';
      if (!pathPart) return;
      if (pathPart.endsWith('/') && !pathPart.endsWith('/index.html')) {
        a.setAttribute('href', pathPart + 'index.html' + hashPart);
      }
    });

    ['adminLink', 'drawerNavAdmin', 'footerAdmin'].forEach((id) => {
      const el = $id(id);
      if (el) el.style.display = 'none';
    });
  }

  function setMeta(meta) {
    if (!meta) return;

    function setMetaByName(name, content) {
      if (!content) return;
      let el = document.querySelector(`meta[name="${name}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("name", name);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    }

    function setMetaByProperty(prop, content) {
      if (!content) return;
      let el = document.querySelector(`meta[property="${prop}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("property", prop);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    }

    function setLinkRel(rel, href) {
      if (!href) return;
      let el = document.querySelector(`link[rel="${rel}"]`);
      if (!el) {
        el = document.createElement("link");
        el.setAttribute("rel", rel);
        document.head.appendChild(el);
      }
      el.setAttribute("href", href);
    }

    const title = meta.title || "";
    const description = meta.description || "";
    const keywords = meta.keywords || "";

    if (title) document.title = title;
    setMetaByName("description", description);
    setMetaByName("keywords", keywords);

    // Open Graph / Twitter
    setMetaByProperty("og:title", title);
    setMetaByProperty("og:description", description);
    setMetaByName("twitter:title", title);
    setMetaByName("twitter:description", description);

    setMetaByName("twitter:card", "summary_large_image");

    // Canonical + og:url only make sense on http(s)
    if (location.protocol === "http:" || location.protocol === "https:") {
      try {
        const u = new URL(location.href);
        u.hash = "";
        u.search = lang === "en" ? "?lang=en" : "";
        // Prefer trailing slash for directory-style URLs.
        if (u.pathname.endsWith("/index.html")) {
          u.pathname = u.pathname.slice(0, -"index.html".length);
        }
        if (!u.pathname.endsWith("/")) {
          u.pathname += "/";
        }
        const canon = u.toString();
        setLinkRel("canonical", canon);
        setMetaByProperty("og:url", canon);
      } catch (_) {}
    }

    // Social image
    try {
      const base = document.documentElement.getAttribute("data-base") || "./";
      const raw = String(meta.image || "").trim();
      const rel = raw.startsWith("/") ? raw.slice(1) : raw;
      const src = raw && /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(raw)
        ? raw
        : (rel ? (base + rel) : (base + "assets/verto-social.png"));
      const img = new URL(src, location.href).toString();
      setMetaByProperty("og:image", img);
      setMetaByName("twitter:image", img);
      if (raw) {
        setMetaByProperty("og:image:width", "1200");
        setMetaByProperty("og:image:height", "630");
      }
    } catch (_) {}
  }

  function setLangUi(content) {
    root.setAttribute("lang", lang);
    const ui = content?.ui?.[lang];
    const toggle = $id("langToggle");
    if (toggle) toggle.textContent = ui?.lang?.label || (lang === "ru" ? "EN" : "RU");
  }

  function renderHeader(content) {
    const ui = content?.ui?.[lang];
    if (!ui) return;

    setText("brandText", content?.settings?.brand?.name || "Verto Agency");
    setText("footerBrandText", content?.settings?.brand?.name || "Verto Agency");
    setText("footerSeo", ui?.footerSeo || "");

    setText("navHome", ui?.nav?.home || "");
    setText("navProcess", ui?.nav?.process || "");
    setText("navPortfolio", ui?.nav?.portfolio || "");
    setText("navFaq", ui?.nav?.faq || "");
    setText("navBenefits", ui?.nav?.benefits || "");
    setText("navLead", ui?.nav?.lead || "");

    setText("drawerNavHome", ui?.nav?.home || "");
    setText("drawerNavProcess", ui?.nav?.process || "");
    setText("drawerNavPortfolio", ui?.nav?.portfolio || "");
    setText("drawerNavFaq", ui?.nav?.faq || "");
    setText("drawerNavBenefits", ui?.nav?.benefits || "");
    setText("drawerNavLead", ui?.nav?.lead || "");
    hideEl("drawerNavAdmin");

    setText("footerHome", ui?.nav?.home || "");
    setText("footerPortfolio", ui?.nav?.portfolio || "");
    setText("footerPolicy", lang === "ru" ? "Политика конфиденциальности" : "Privacy Policy");
    hideEl("footerAdmin");
    hideEl("adminLink");
  }

  function renderHome(content) {
    const home = content?.home?.[lang];
    const ui = content?.ui?.[lang];
    if (!home || !ui) return;

    setMeta(home.meta);

    setText("heroH1", home.hero?.h1 || "");
    setText("heroLead", home.hero?.lead || "");
    setText("heroPrimaryText", home.hero?.primaryCta || "");
    setText("heroSecondaryText", home.hero?.secondaryCta || "");

    const heroChips = Array.isArray(home.hero?.chips) ? home.hero.chips : [];
    const heroChipsEl = $id("heroChips");
    if (heroChipsEl) {
      heroChipsEl.innerHTML = heroChips.map((t) => `<span class="chip">${escapeHtml(t)}</span>`).join("");
      heroChipsEl.style.display = heroChips.length ? "flex" : "none";
    }

    const contacts = content?.contacts || {};
    const phonePretty = ui?.phonePretty || contacts.phone || "";
    setText("phoneLabel", ui?.contacts?.phoneLabel || "Телефон");
    setText("phoneValue", phonePretty);
    setHref("phoneLink", contacts.phone ? `tel:${contacts.phone}` : "");

    setText("tgLabel", ui?.contacts?.telegramLabel || "Telegram");
    setText("tgValue", ui?.contacts?.telegramValue || "@Verto_digital");
    setHref("tgLink", contacts.telegram || "");

    setText("viberValue", contacts.viber || "");

    setText("scrollHintText", home.hero?.scrollHint || ui?.scrollHint || "");

    setText("benefitsEyebrow", home.offer?.eyebrow || "");
    setText("benefitsTitle", home.offer?.h2 || "");
    setText("benefitsText", home.offer?.text || "");

    const benefits = Array.isArray(home.offer?.points) ? home.offer.points : [];
    const benefitsCards = $id("benefitsCards");
    if (benefitsCards) {
      benefitsCards.innerHTML = benefits
        .map((p) => {
          const title = escapeHtml(p.title || p);
          const text = escapeHtml(p.text || "");
          const kicker = escapeHtml(ui?.kickers?.benefit || "");
          return `
            <article class="card reveal">
              <div class="card__inner">
                <p class="card__k">${kicker}</p>
                <h3 class="card__title">${title}</h3>
                ${text ? `<p class="card__text">${text}</p>` : ""}
              </div>
            </article>
          `;
        })
        .join("");
    }

    setText("howEyebrow", home.process?.eyebrow || "");
    setText("howTitle", home.process?.h2 || "");
    setText("howText", home.process?.text || "");
    const steps = Array.isArray(home.process?.steps) ? home.process.steps : [];
    const howSteps = $id("howSteps");
    if (howSteps) {
      howSteps.innerHTML = steps
        .map((s, i) => {
          const idx = String(i + 1).padStart(2, "0");
          const st = escapeHtml(s.title || "");
          const tx = escapeHtml(s.text || "");
          return `
            <li class="tstep reveal">
              <div class="tstep__inner">
                <div class="tstep__idx">Step ${idx}</div>
                <h3 class="tstep__title">${st}</h3>
                <p class="tstep__text">${tx}</p>
              </div>
            </li>
          `;
        })
        .join("");
    }

    setText("fitEyebrow", home.fit?.eyebrow || "");
    setText("fitTitle", home.fit?.h2 || "");
    setText("fitText", home.fit?.text || "");
    const fitItems = Array.isArray(home.fit?.items) ? home.fit.items : [];
    const fitWrap = $id("fitItems");
    if (fitWrap) {
      fitWrap.innerHTML = fitItems.map((t) => `<span class="pillitem reveal">${escapeHtml(t)}</span>`).join("");
    }

    setText("includedEyebrow", home.included?.eyebrow || "");
    setText("includedTitle", home.included?.h2 || "");
    setText("includedText", home.included?.text || "");
    const inc = Array.isArray(home.included?.items) ? home.included.items : [];
    const includedCards = $id("includedCards");
    if (includedCards) {
      const incIcon = (title = "") => {
        const v = String(title).toLowerCase();
        if (v.includes("дизайн") || v.includes("design")) return "brush";
        if (v.includes("адаптив") || v.includes("mobile")) return "device";
        if (v.includes("скорост") || v.includes("fast")) return "speed";
        if (v.includes("форма") || v.includes("form")) return "form";
        if (v.includes("seo")) return "seo";
        if (v.includes("реклам") || v.includes("ad")) return "ad";
        if (v.includes("хостинг") || v.includes("hosting")) return "host";
        if (v.includes("домен") || v.includes("domain")) return "domain";
        if (v.includes("консульт") || v.includes("consult")) return "consult";
        return "default";
      };
      includedCards.innerHTML = inc
        .map((t) => `
          <article class="card reveal">
            <div class="card__inner">
              <p class="card__k">${escapeHtml(ui?.kickers?.included || "")}</p>
              <h3 class="card__title"><span class="inc-icon ${incIcon((typeof t === "string") ? t : (t?.title || ""))}"></span><span class="inc__label">${escapeHtml((typeof t === "string") ? t : (t?.title || ""))}</span></h3>
              <p class="card__text">${escapeHtml((typeof t === "object" && t?.text) ? t.text : (ui?.includedHint || ""))}</p>
            </div>
          </article>
        `)
        .join("");
    }

    // Sites/Formats
    setText("sitesEyebrow", home.sites?.eyebrow || "");
    setText("sitesTitle", home.sites?.h2 || "");
    setText("sitesText", home.sites?.text || "");
    const formats = Array.isArray(home.sites?.items) ? home.sites.items : [];
    const sitesCards = $id("sitesCards");
    if (sitesCards) {
      const siteIcon = (title = "") => {
        const v = String(title).toLowerCase();
        if (v.includes("лендинг") || v.includes("landing")) return "site-landing";
        if (v.includes("компан") || v.includes("company")) return "site-company";
        if (v.includes("каталог") || v.includes("catalog")) return "site-catalog";
        if (v.includes("портф") || v.includes("portfolio")) return "site-portfolio";
        return "site-custom";
      };
      sitesCards.innerHTML = formats
        .map((item) => {
          const title = escapeHtml(item.title || "");
          const desc = escapeHtml(item.text || "");
          return `
            <article class="card card--site reveal">
              <div class="card__inner">
                <h3 class="card__title"><span class="site-icon ${siteIcon(item.title || "")}"></span><span class="site__label">${title}</span></h3>
                <p class="card__text">${desc}</p>
              </div>
            </article>
          `;
        })
        .join("");
    }

    setText("adsEyebrow", home.ads?.eyebrow || "");
    setText("adsTitle", home.ads?.h2 || "");
    setText("adsText", home.ads?.text || "");
    const adsItems = Array.isArray(home.ads?.items) ? home.ads.items : [];
    const adsCards = $id("adsCards");
    if (adsCards) {
      const iconClass = (title = "") => {
        const v = String(title).toLowerCase();
        if (v.includes("seo")) return "seo";
        if (v.includes("yandex") || v.includes("яндекс")) return "yandex";
        if (v.includes("vk") || v.includes("вк") || v.includes("вконтакт")) return "vk";
        if (v.includes("insta")) return "insta";
        if (v.includes("facebook")) return "fb";
        return "ad";
      };
      const iconText = (title = "") => {
        const v = String(title).toLowerCase();
        if (v.includes("seo")) return "SEO";
        if (v.includes("yandex") || v.includes("яндекс")) return "Я";
        if (v.includes("vk") || v.includes("вк") || v.includes("вконтакт")) return "ВК";
        if (v.includes("insta")) return "IG";
        if (v.includes("facebook")) return "FB";
        return "AD";
      };
      adsCards.innerHTML = adsItems
        .map((t) => `
          <article class="card reveal">
            <div class="card__inner">
              <p class="card__k">${escapeHtml(ui?.kickers?.channel || "")}</p>
              <h3 class="card__title"><span class="ads-icon ${iconClass(t)}">${iconText(t)}</span><span class="ads__label">${escapeHtml(t)}</span></h3>
              <p class="card__text">${escapeHtml(iconClass(t) === "seo" ? ui?.seoHint || "" : ui?.adsHint || "")}</p>
            </div>
          </article>
        `)
        .join("");
    }
    const marquee = $id("adsMarquee");
    if (marquee) {
      const chips = adsItems.length ? adsItems : (ui?.adsMarquee || []);
      const row = chips
        .concat(chips)
        .map((t) => `<span class="marquee__chip"><span class="marquee__dot"></span>${escapeHtml(t)}</span>`)
        .join("");
      marquee.innerHTML = row;
    }

    setText("portfolioEyebrow", home.portfolio?.eyebrow || "");
    setText("portfolioTitle", home.portfolio?.h2 || "");
    setText("portfolioText", home.portfolio?.text || "");
    setText("portfolioMoreText", home.portfolio?.button || ui?.portfolioMore || "");
    setHref("portfolioMore", `${base}portfolio/`);

    const cases = Array.isArray(content?.portfolio?.[lang]?.cases) ? content.portfolio[lang].cases : [];
    const rail = $id("portfolioRail");
    if (rail) {
      rail.innerHTML = cases.slice(0, 6).map((c) => {
        const tag = escapeHtml(c.tag || "Case");
        const title = escapeHtml(c.project || "");
        const desc = escapeHtml(c.summary || "");
        const metric = escapeHtml(c.metric || "");
        const bullets = Array.isArray(c.done) ? c.done : [];
        const bulletBadges = bullets.slice(0, 3).map((b) => `<span class="badge">${escapeHtml(b)}</span>`).join("");
        return `
          <article class="work">
            <div class="work__top">
              <span class="work__tag">${tag}</span>
            </div>
            <div class="work__body">
              <h3 class="work__title">${title}</h3>
              ${desc ? `<p class="work__desc">${desc}</p>` : ""}
              <div class="work__meta">${bulletBadges}</div>
              ${metric ? `<p class="work__desc"><strong>${escapeHtml(ui?.resultLabel || "Результат")}</strong> ${metric}</p>` : ""}
            </div>
          </article>
        `;
      }).join("");
    }

    setText("faqEyebrow", home.faq?.eyebrow || "F.A.Q");
    setText("faqTitle", home.faq?.h2 || "F.A.Q");
    setText("faqText", home.faq?.text || "");
    const faqItems = Array.isArray(home.faq?.items) ? home.faq.items : [];
    const faqList = $id("faqList");
    if (faqList) {
      faqList.innerHTML = faqItems
        .map((it) => {
          if (!it || typeof it !== "object") return "";
          const q = escapeHtml(it.q || it.question || "");
          const a = escapeHtml(it.a || it.answer || "");
          if (!q || !a) return "";
          return `
            <details class="faqitem reveal">
              <summary class="faqitem__q">${q}</summary>
              <div class="faqitem__a"><p>${a}</p></div>
            </details>
          `;
        })
        .join("");
    }

    setText("leadEyebrow", home.lead?.eyebrow || "");
    setText("leadTitle", home.lead?.h2 || "");
    setText("leadText", home.lead?.text || "");
    setupLeadForm(content);

    setText("noprepayBadge", home.noprepay?.eyebrow || "");
    setText("noprepayTitle", home.noprepay?.h2 || "");
    setText("noprepayText", home.noprepay?.text || "");
    setText("finalCtaText", home.noprepay?.button || ui?.finalCta || "");
    setHref("finalCta", "#lead");
    setAttr("finalCta", "data-open-contact-popup", "1");

    setText("finalTitle", home.final?.h2 || "");
    setText("finalText", home.final?.text || "");
    setText("finalButtonText", home.final?.button || ui?.finalCta || "");
    setHref("finalButton", contacts.telegram || "");

    setHref("heroPrimary", "#lead");
    setAttr("heroPrimary", "data-open-contact-popup", "1");
    setHref("heroSecondary", `${base}portfolio/`);

    setHref("drawerPhone", contacts.phone ? `tel:${contacts.phone}` : "");
    setHref("drawerTg", contacts.telegram || "");
    setText("drawerTg", ui?.contacts?.telegramLabel || "Telegram");

    setHref("footerPhone", contacts.phone ? `tel:${contacts.phone}` : "");
    setHref("footerTg", contacts.telegram || "");
    setText("footerTg", ui?.contacts?.telegramLabel || "Telegram");

    // Video background
    const videoEl = $id("heroVideo");
    if (videoEl && !reducedMotion) {
      const url = home.hero?.videoUrl || "";
      const poster = home.hero?.videoPoster || "";
      const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      const saveData = Boolean(conn && conn.saveData);
      const slowNet = Boolean(conn && /(^|-)2g$/.test(String(conn.effectiveType || "")));
      const shouldLoadVideo = !isMobileViewport && !saveData && !slowNet;
      if (poster) videoEl.setAttribute("poster", poster);
      if (!shouldLoadVideo) {
        videoEl.removeAttribute("src");
      }
      if (url && shouldLoadVideo && !videoEl.dataset.loaded) {
        videoEl.dataset.loaded = "1";
        const start = () => {
          if (videoEl.src) return;
          videoEl.src = url;
          videoEl.play().catch(() => {});
        };
        if ("requestIdleCallback" in window) {
          window.requestIdleCallback(start, { timeout: 1200 });
        } else {
          setTimeout(start, 650);
        }
      }
    }

    setupContactPopup(content);
  }

  function renderPortfolio(content) {
    const data = content?.portfolio?.[lang];
    const ui = content?.ui?.[lang];
    if (!data || !ui) return;
    setMeta(data.meta);
    setText("pageTitle", data.h1 || "");
    setText("pageLead", data.lead || "");

    const allCases = Array.isArray(data.cases) ? data.cases : [];
    const regionNames = lang === "ru"
      ? { belarus: "Беларусь", russia: "Россия", europe: "Европа", usa: "США" }
      : { belarus: "Belarus", russia: "Russia", europe: "Europe", usa: "USA" };
    const cases = allCases.filter((c) => c.region === portfolioRegion);
    const filters = $id("portfolioFilters");
    if (filters) {
      filters.setAttribute("aria-label", lang === "ru" ? "Регион проектов" : "Project region");
      filters.innerHTML = portfolioRegions.map((region) => {
        const count = allCases.filter((c) => c.region === region).length;
        return `<button class="portfolio-filter" type="button" data-portfolio-region="${region}" aria-pressed="${region === portfolioRegion}" aria-controls="casesGrid"><span>${regionNames[region]}</span><span class="portfolio-filter__count">${count}</span></button>`;
      }).join("");
      if (!filters.dataset.bound) {
        filters.dataset.bound = "1";
        filters.addEventListener("click", (event) => {
          if (!(event.target instanceof Element)) return;
          const button = event.target.closest("[data-portfolio-region]");
          const region = button?.getAttribute("data-portfolio-region");
          if (!portfolioRegions.includes(region) || region === portfolioRegion) return;
          portfolioRegion = region;
          try {
            const url = new URL(location.href);
            url.searchParams.set("region", portfolioRegion);
            history.replaceState(null, "", url.toString());
          } catch (_) {}
          renderPortfolio(content);
          observeReveals();
          fixFileProtocolLinks();
          filters.querySelector(`[data-portfolio-region="${portfolioRegion}"]`)?.focus({ preventScroll: true });
        });
      }
    }
    setText("casesStatus", lang === "ru"
      ? `Проекты: ${cases.length} · ${regionNames[portfolioRegion]}`
      : `${cases.length} projects · ${regionNames[portfolioRegion]}`);

    const grid = $id("casesGrid");
    if (grid) {
      const labels = {
        business: lang === "ru" ? "Бизнес" : "Business",
        siteType: lang === "ru" ? "Тип сайта" : "Website type",
        done: lang === "ru" ? "Что сделано" : "What was built",
        openFull: lang === "ru" ? "Открыть полностью" : "Open full",
        openSite: lang === "ru" ? "Открыть сайт" : "Visit website"
      };

      $$(".reveal", grid).forEach((el) => revealObserver?.unobserve(el));
      grid.innerHTML = cases.map((c, idx) => {
        const done = Array.isArray(c.done) ? c.done : [];
        const imagePath = String(c.image || "").trim();
        const previewPath = String(c.previewImage || c.image || "").trim();
        const imageUrl = imagePath ? new URL(base + imagePath, location.href).toString() : "";
        const previewUrl = previewPath ? new URL(base + previewPath, location.href).toString() : imageUrl;
        const business = String(c.business || "").trim();
        const siteType = String(c.siteType || c.type || "").trim();
        const project = escapeHtml(c.project || "");
        const tag = escapeHtml(c.tag || (lang === "ru" ? "Проект" : "Project"));
        const summary = escapeHtml(c.summary || "");
        const siteUrl = /^https?:\/\//i.test(String(c.url || "")) ? escapeHtml(c.url) : "";

        return `
          <article class="pcase reveal" data-case-id="${escapeHtml(c.id || "")}" data-case-region="${escapeHtml(c.region || "")}">
            <div class="pcase__media">
              ${imageUrl ? `
                <button class="pcase__preview" type="button" data-full-image="${escapeHtml(imageUrl)}" data-full-alt="${project}" aria-label="${escapeHtml(labels.openFull)}">
                  <div class="pcase__viewport">
                    <img class="pcase__img" src="${escapeHtml(previewUrl)}" alt="${project}" loading="${idx === 0 ? "eager" : "lazy"}" decoding="async" fetchpriority="${idx === 0 ? "high" : "low"}" sizes="(min-width: 860px) 40vw, 94vw">
                  </div>
                </button>
              ` : ""}
            </div>

            <div class="pcase__body">
              <p class="card__k">${tag}</p>
              <h3 class="pcase__title">${project}</h3>
              ${summary ? `<p class="pcase__text">${summary}</p>` : ""}

              ${(business || siteType) ? `
                <div class="pcase__meta">
                  ${business ? `<p class="pcase__line"><strong>${escapeHtml(labels.business)}:</strong> ${escapeHtml(business)}</p>` : ""}
                  ${siteType ? `<p class="pcase__line"><strong>${escapeHtml(labels.siteType)}:</strong> ${escapeHtml(siteType)}</p>` : ""}
                </div>
              ` : ""}

              ${done.length ? `
                <p class="pcase__sub">${escapeHtml(labels.done)}</p>
                <ul class="card__list">${done.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}</ul>
              ` : ""}

              ${(imageUrl || siteUrl) ? `<p class="pcase__actions">
                ${imageUrl ? `<button class="mini pcase__expand" type="button" data-full-image="${escapeHtml(imageUrl)}" data-full-alt="${project}">${escapeHtml(labels.openFull)} →</button>` : ""}
                ${siteUrl ? `<a class="mini" href="${siteUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(labels.openSite)} ↗</a>` : ""}
              </p>` : ""}
            </div>
          </article>
        `;
      }).join("");
    }

    const lightbox = $id("imgLightbox");
    const lightboxImg = $id("imgLightboxImg");
    const lightboxCaption = $id("imgLightboxCaption");
    const lightboxClose = $id("imgLightboxClose");
    const lightboxStage = $id("imgLightboxStage");
    const zoomIn = $id("imgZoomIn");
    const zoomOut = $id("imgZoomOut");
    const zoomReset = $id("imgZoomReset");

    const t = {
      close: lang === "ru" ? "Закрыть" : "Close",
      zoomIn: lang === "ru" ? "Увеличить" : "Zoom in",
      zoomOut: lang === "ru" ? "Уменьшить" : "Zoom out",
      zoomReset: lang === "ru" ? "Сбросить масштаб" : "Reset zoom"
    };

    if (lightbox && lightboxClose) {
      lightboxClose.textContent = t.close;
      lightboxClose.setAttribute("aria-label", t.close);
    }

    if (zoomIn && zoomOut && zoomReset) {
      zoomIn.setAttribute("aria-label", t.zoomIn);
      zoomOut.setAttribute("aria-label", t.zoomOut);
      zoomReset.setAttribute("aria-label", t.zoomReset);
    }

    if (grid && lightbox && lightboxImg && lightboxCaption && lightboxStage && zoomIn && zoomOut && zoomReset && !grid.dataset.lbBound) {
      const MIN_ZOOM = 1;
      const MAX_ZOOM = 3;
      const ZOOM_STEP = 0.2;
      let zoom = 1;

      const applyZoom = (next) => {
        zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, next));
        lightboxImg.style.width = `${Math.round(zoom * 100)}%`;
        zoomReset.textContent = `${Math.round(zoom * 100)}%`;
      };

      const openLightbox = (src, alt) => {
        if (!src) return;
        lightboxImg.setAttribute("src", src);
        lightboxImg.setAttribute("alt", alt || "");
        lightboxImg.style.width = "100%";
        lightboxCaption.textContent = alt || "";
        applyZoom(1);
        lightbox.classList.add("is-open");
        lightbox.setAttribute("aria-hidden", "false");
        document.body.classList.add("no-scroll");
      };

      const closeLightbox = () => {
        lightbox.classList.remove("is-open");
        lightbox.setAttribute("aria-hidden", "true");
        lightboxImg.removeAttribute("src");
        lightboxImg.removeAttribute("alt");
        lightboxImg.style.width = "100%";
        lightboxCaption.textContent = "";
        applyZoom(1);
        lightboxStage.scrollTop = 0;
        lightboxStage.scrollLeft = 0;
        document.body.classList.remove("no-scroll");
      };

      zoomIn.addEventListener("click", () => applyZoom(zoom + ZOOM_STEP));
      zoomOut.addEventListener("click", () => applyZoom(zoom - ZOOM_STEP));
      zoomReset.addEventListener("click", () => applyZoom(1));

      grid.addEventListener("click", (e) => {
        const t = e.target;
        if (!(t instanceof Element)) return;
        const trigger = t.closest("[data-full-image]");
        if (!trigger) return;
        e.preventDefault();
        openLightbox(String(trigger.getAttribute("data-full-image") || ""), String(trigger.getAttribute("data-full-alt") || ""));
      });

      lightbox.addEventListener("click", (e) => {
        const t = e.target;
        if (!(t instanceof Element)) return;
        if (t.matches("[data-lightbox-close]") || t === lightbox) {
          closeLightbox();
        }
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && lightbox.classList.contains("is-open")) {
          closeLightbox();
        }
      });

      grid.dataset.lbBound = "1";
    }

    setText("whyEyebrow", data.why?.eyebrow || "");
    setText("whyTitle", data.why?.title || "");
    setText("whySubtitle", data.why?.subtitle || "");
    const whyItems = Array.isArray(data.why?.items) ? data.why.items : [];
    const whyGrid = $id("whyGrid");
    if (whyGrid) {
      whyGrid.innerHTML = whyItems.map((it) => {
        const title = typeof it === "string" ? it : (it.title || it.q || "");
        const text = typeof it === "object" ? (it.text || it.a || "") : (ui?.whyHint || "");
        return `
          <article class="card reveal">
            <div class="card__inner">
              <p class="card__k">${escapeHtml(ui?.kickers?.why || "")}</p>
              <h3 class="card__title">${escapeHtml(title)}</h3>
              <p class="card__text">${escapeHtml(text)}</p>
            </div>
          </article>
        `;
      }).join("");
    }

    setText("ctaTitle", data.cta?.title || "");
    setText("ctaText", data.cta?.text || "");
    setText("ctaBtnText", data.cta?.button || "");
    setHref("ctaBtn", "#lead");
    setAttr("ctaBtn", "data-open-contact-popup", "1");

    const homeLead = content?.home?.[lang]?.lead || {};
    setText("leadEyebrow", homeLead.eyebrow || (lang === "ru" ? "Старт" : "Start"));
    setText("leadTitle", homeLead.h2 || (lang === "ru" ? "Получить сайт за 24 часа" : "Get website in 24 hours"));
    setText("leadText", homeLead.text || (lang === "ru" ? "Напишите в Telegram или оставьте заявку — ответим и уточним задачу за 10–15 минут." : "Message us in Telegram or leave a request — we'll reply quickly."));

    setupLeadForm(content);
    setupContactPopup(content);
  }

  function renderPrivacy(content) {
    const ru = lang === "ru";
    setText("privacyBackText", ru ? "← На главную" : "← Home");
    setText("privacyTitle", ru ? "Политика конфиденциальности" : "Privacy Policy");
    setText("privacyLead", ru
      ? "Порядок обработки персональных данных пользователей сайта verto.by."
      : "Rules for processing personal data of verto.by users.");
    setText("footerPolicy", ru ? "Политика конфиденциальности" : "Privacy Policy");

    const ruNode = $id("policyRu");
    const enNode = $id("policyEn");
    if (ruNode) ruNode.style.display = ru ? "block" : "none";
    if (enNode) enNode.style.display = ru ? "none" : "block";

    setMeta({
      title: ru ? "Политика конфиденциальности | Verto Agency" : "Privacy Policy | Verto Agency",
      description: ru
        ? "Политика конфиденциальности сайта verto.by: порядок обработки персональных данных пользователей."
        : "Privacy Policy of verto.by: how personal data is processed.",
      image: "assets/verto-social.png"
    });
  }

  function bindMenu() {
    const burger = $id("burger");
    const drawer = $id("drawer");
    if (!burger || !drawer) return;

    const setOpen = (open) => {
      document.body.classList.toggle("drawer-open", open);
      drawer.setAttribute("aria-hidden", open ? "false" : "true");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    };

    burger.addEventListener("click", () => {
      setOpen(!document.body.classList.contains("drawer-open"));
    });
    drawer.addEventListener("click", (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      if (t.matches("[data-close-drawer]")) setOpen(false);
      if (t === drawer) setOpen(false);
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setOpen(false);
    });
  }

  function bindLang(content) {
    const toggle = $id("langToggle");
    if (!toggle) return;

    const syncUrl = () => {
      try {
        const u = new URL(location.href);
        if (lang === "en") u.searchParams.set("lang", "en");
        else u.searchParams.delete("lang");
        history.replaceState(null, "", u.toString());
      } catch (_) {}
    };

    toggle.addEventListener("click", async () => {
      lang = lang === "ru" ? "en" : "ru";
      try {
        localStorage.setItem(STORAGE_KEY, lang);
      } catch (_) {}
      syncUrl();
      setLangUi(content);
      renderHeader(content);
      if (page === "home") renderHome(content);
      if (page === "portfolio") renderPortfolio(content);
      if (page === "privacy") renderPrivacy(content);
      observeReveals();
      fixFileProtocolLinks();
    });
  }

  let revealObserver = null;
  function observeReveals() {
    if (reducedMotion) {
      $$(".reveal").forEach((el) => el.classList.add("is-visible"));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver?.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
    }
    $$(".reveal:not(.is-visible)").forEach((el) => revealObserver.observe(el));
  }

  async function init() {
    bindMenu();
    bindPixelTracking();
    const year = $id("year");
    if (year) year.textContent = String(new Date().getFullYear());

    const content = await loadContent();
    if (!content) {
      document.body.insertAdjacentHTML(
        "beforeend",
        `<div style="position:fixed;inset:auto 16px 16px 16px;z-index:200;border:1px solid var(--line);background:var(--panel);backdrop-filter:blur(12px);border-radius:16px;padding:12px 14px;max-width:820px;margin:0 auto;color:var(--text)">Контент не загрузился. Подключите <code>data/content.js</code> (для режима без сервера) или запустите сайт через PHP-сервер (Apache/Nginx) / <code>php -S</code>.</div>`
      );
      return;
    }

    setLangUi(content);
    renderHeader(content);
    bindLang(content);

    if (page === "home") renderHome(content);
    if (page === "portfolio") renderPortfolio(content);
    if (page === "privacy") renderPrivacy(content);

    fixFileProtocolLinks();
    observeReveals();
  }

  init().catch(() => {});
})();
