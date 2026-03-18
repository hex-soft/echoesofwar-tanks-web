const sidebar = document.getElementById("sidebar");
const burger = document.getElementById("burger");
const icon = document.getElementById("burgerIcon");
const navLinks = Array.from(document.querySelectorAll(".nav-link"));
const languageNav = document.querySelector(".language-nav");
const languageMenuButton = document.getElementById("languageMenuButton");
const currentLanguageLabel = document.getElementById("currentLanguageLabel");
const languageOptions = Array.from(document.querySelectorAll(".language-option"));
const translations = window.TRANSLATIONS || {};

const localeMap = {
    en: "en",
    uk: "uk",
    pl: "pl",
    zh: "zh-CN",
    de: "de"
};

function setSidebarState(open) {
    if (!sidebar || !burger || !icon) {
        return;
    }

    sidebar.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    icon.textContent = open ? "close" : "menu";
}

if (burger) {
    burger.addEventListener("click", () => {
        const nextState = !sidebar.classList.contains("open");
        setSidebarState(nextState);
    });
}

function normalizePath(pathname) {
    const fileName = pathname.split("/").pop();
    return fileName && fileName.length > 0 ? fileName : "index.html";
}

function updateActiveNav() {
    const path = normalizePath(window.location.pathname);

    navLinks.forEach((link) => {
        const targetPath = link.getAttribute("data-href");
        const isActive = path === targetPath;

        link.classList.toggle("active", isActive);
        if (isActive) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}

function maybeCloseSidebar() {
    if (window.innerWidth <= 860) {
        setSidebarState(false);
    }
}

function setLanguageMenuState(open) {
    if (!languageNav || !languageMenuButton) {
        return;
    }

    languageNav.classList.toggle("open", open);
    languageMenuButton.setAttribute("aria-expanded", String(open));
}

function closeLanguageMenu() {
    setLanguageMenuState(false);
}

function getLanguageButton(language) {
    return languageOptions.find((option) => option.dataset.language === language);
}

function syncLanguageUI(language) {
    const activeButton = getLanguageButton(language);

    languageOptions.forEach((option) => {
        const isActive = option.dataset.language === language;
        option.classList.toggle("active", isActive);
        option.setAttribute("aria-checked", String(isActive));
    });

    if (activeButton && currentLanguageLabel) {
        currentLanguageLabel.textContent = activeButton.textContent.trim();
    }
}

function isInternalPageLink(link) {
    const href = link.getAttribute("href");

    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return false;
    }

    return !link.target || link.target === "_self";
}

function handlePageTransitions() {
    document.querySelectorAll("a").forEach((link) => {
        if (!isInternalPageLink(link)) {
            return;
        }

        link.addEventListener("click", (event) => {
            if (
                event.defaultPrevented ||
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
            ) {
                return;
            }

            const url = new URL(link.href, window.location.href);

            if (url.origin !== window.location.origin) {
                return;
            }

            event.preventDefault();
            document.body.classList.add("page-leave");
            maybeCloseSidebar();

            window.setTimeout(() => {
                window.location.href = url.href;
            }, 320);
        });
    });
}

function getStoredLanguage() {
    try {
        return window.localStorage.getItem("site-language");
    } catch {
        return null;
    }
}

function storeLanguage(language) {
    try {
        window.localStorage.setItem("site-language", language);
    } catch {
        // Ignore storage failures for locked browsers or file previews.
    }
}

function detectBrowserLanguage() {
    const browserLanguage = (navigator.language || "en").toLowerCase();

    if (browserLanguage.startsWith("uk")) {
        return "uk";
    }
    if (browserLanguage.startsWith("pl")) {
        return "pl";
    }
    if (browserLanguage.startsWith("zh")) {
        return "zh";
    }
    if (browserLanguage.startsWith("de")) {
        return "de";
    }

    return "en";
}

function getInitialLanguage() {
    const storedLanguage = getStoredLanguage();
    if (storedLanguage && translations[storedLanguage]) {
        return storedLanguage;
    }

    return detectBrowserLanguage();
}

function applyTranslations(language) {
    const dictionary = translations[language] || translations.en || {};
    const fallback = translations.en || {};

    document.querySelectorAll("[data-i18n]").forEach((element) => {
        const key = element.dataset.i18n;
        const value = dictionary[key] || fallback[key];

        if (!value) {
            return;
        }

        const attribute = element.dataset.i18nAttr;
        if (attribute) {
            element.setAttribute(attribute, value);
        } else {
            element.textContent = value;
        }
    });

    document.documentElement.lang = localeMap[language] || "en";
    syncLanguageUI(language);
    storeLanguage(language);
}

const initialLanguage = getInitialLanguage();

if (languageMenuButton) {
    languageMenuButton.addEventListener("click", () => {
        const nextState = !languageNav.classList.contains("open");
        setLanguageMenuState(nextState);
    });
}

languageOptions.forEach((option) => {
    option.addEventListener("click", () => {
        applyTranslations(option.dataset.language);
        closeLanguageMenu();
    });
});

document.addEventListener("click", (event) => {
    if (!languageNav || languageNav.contains(event.target)) {
        return;
    }

    closeLanguageMenu();
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeLanguageMenu();
    }
});

updateActiveNav();
applyTranslations(initialLanguage);
handlePageTransitions();
document.body.classList.add("page-enter");

window.addEventListener("load", () => {
    window.requestAnimationFrame(() => {
        document.body.classList.add("page-enter-active");
    });
});

window.addEventListener("pageshow", () => {
    document.body.classList.remove("page-leave");
});
