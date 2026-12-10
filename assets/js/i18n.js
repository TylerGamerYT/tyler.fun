(function () {
  const SETTINGS_KEY = "tyler.fun.settings";
  const DEFAULT_LOCALE = "en";
  const SUPPORTED_LOCALES = ["en", "fr", "es"];
  const PREFIXABLE_LOCALES = ["fr", "es"];

  const root = document.documentElement;
  let dictionary = {};

  function getLocaleFromPath() {
    const firstSegment = window.location.pathname.split("/").filter(Boolean)[0];
    if (!firstSegment) return null;

    const normalized = firstSegment.toLowerCase();
    return SUPPORTED_LOCALES.includes(normalized) ? normalized : null;
  }

  function resolveLocale() {
    const pathLocale = getLocaleFromPath();
    if (pathLocale) {
      return pathLocale;
    }

    let locale = root.dataset.locale;

    if (!locale) {
      try {
        const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
        locale = saved.language;
      } catch {
        locale = DEFAULT_LOCALE;
      }
    }

    return SUPPORTED_LOCALES.includes(locale) ? locale : DEFAULT_LOCALE;
  }

  const locale = resolveLocale();
  root.dataset.locale = locale;
  root.lang = locale;

  // Returns the translation for `key`, or `fallback` (the default-language
  // text) when the key is missing or empty.
  function t(key, fallback = "") {
    const value = dictionary[key];
    return typeof value === "string" && value.trim() !== "" ? value : fallback;
  }

  function localizePath(path) {
    if (!PREFIXABLE_LOCALES.includes(locale) || typeof path !== "string") {
      return path;
    }

    if (!path.startsWith("/") || path.startsWith("//")) {
      return path;
    }

    if (path === `/${locale}` || path.startsWith(`/${locale}/`)) {
      return path;
    }

    if (PREFIXABLE_LOCALES.some((loc) => path === `/${loc}` || path.startsWith(`/${loc}/`))) {
      return path;
    }

    return `/${locale}${path}`;
  }

  function rewriteLinks(scope = document) {
    if (!PREFIXABLE_LOCALES.includes(locale)) return;

    scope.querySelectorAll('a[href^="/"]').forEach((link) => {
      const href = link.getAttribute("href");
      const localized = localizePath(href);
      if (localized !== href) {
        link.setAttribute("href", localized);
      }
    });
  }

  function applyTranslations(scope = document) {
    const targets = [
      ["data-i18n", (el, text) => { el.textContent = text; }],
      ["data-i18n-placeholder", (el, text) => el.setAttribute("placeholder", text)],
      ["data-i18n-title", (el, text) => el.setAttribute("title", text)],
      ["data-i18n-alt", (el, text) => el.setAttribute("alt", text)]
    ];

    for (const [attribute, apply] of targets) {
      scope.querySelectorAll(`[${attribute}]`).forEach((element) => {
        const text = t(element.getAttribute(attribute));

        // Missing translation: keep the existing default-language text.
        if (text) apply(element, text);
      });
    }

    rewriteLinks(scope);
  }

  async function loadTranslations() {
    rewriteLinks();

    if (locale === DEFAULT_LOCALE) return;

    try {
      const response = await fetch(`/locales/${locale}.json`);

      if (!response.ok) {
        throw new Error(`Failed to load translations (${response.status})`);
      }

      dictionary = await response.json();
      applyTranslations();
    } catch (error) {
      // Fall back to the default language already in the markup.
      console.error("Translation error:", error);
    }
  }

  window.i18n = {
    locale,
    t,
    localizePath,
    apply: applyTranslations,
    ready: loadTranslations()
  };
})();
