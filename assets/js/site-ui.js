// ======================================
// SITE UI MODULE (Shared DOM, Theme, Mobile Menu, Scroll & Error UI)
// ======================================

const html = document.documentElement;

// --------------------------------------
// Safe DOM Getter
// --------------------------------------
function getElement(id) {
    return document.getElementById(id);
}

// --------------------------------------
// Shared Site UI DOM References
// --------------------------------------
const menuBtn     = getElement("menuBtn");
const closeMenu   = getElement("closeMenu");
const mobileMenu  = getElement("mobileMenu");
const menuOverlay = getElement("menuOverlay");

const themeBtn  = getElement("themeBtn");
const themeIcon = getElement("themeIcon");

const jobList             = getElement("jobList");
const paginationContainer = getElement("paginationContainer");
const emptyState          = getElement("emptyState");
const scrollProgress      = getElement("scrollProgress");

let scrollRafId = null;

// ======================================
// 12. THEME MANAGEMENT (F-25, F-26, F-27, F-28 HARDENED)
// ======================================
// Architecture Note (F-04 / Phase 9):
// Theme state is an independent UI state persisted under `THEME_STORAGE_KEY`
// ("theme") and intentionally decoupled from `AppState`.
const THEME_STORAGE_KEY = "theme";
const ALLOWED_THEMES = Object.freeze(["dark", "light"]);

function getStoredTheme() {
    try {
        const raw = localStorage.getItem(THEME_STORAGE_KEY);
        if (typeof raw === "string" && ALLOWED_THEMES.includes(raw)) {
            return raw;
        }
        if (raw !== null) {
            localStorage.removeItem(THEME_STORAGE_KEY);
        }
        return null;
    } catch (err) {
        console.warn("[Learn2Exam] Theme Storage Read Failed:", err);
        return null;
    }
}

function persistTheme(theme) {
    if (!ALLOWED_THEMES.includes(theme)) return;
    try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (err) {
        console.warn("[Learn2Exam] Theme Storage Write Failed:", err);
    }
}

function updateThemeIcon() {
    if (!themeIcon) return;

    if (html.classList.contains("dark")) {
        themeIcon.className = "fa-solid fa-sun";
    } else {
        themeIcon.className = "fa-solid fa-moon";
    }
}

function applyTheme(theme, { persist = true } = {}) {
    const safeTheme = ALLOWED_THEMES.includes(theme) ? theme : "light";

    if (safeTheme === "dark") {
        html.classList.add("dark");
    } else {
        html.classList.remove("dark");
    }

    if (persist) {
        persistTheme(safeTheme);
    }

    updateThemeIcon();
}

function loadTheme() {
    const savedTheme = getStoredTheme();
    if (savedTheme) {
        applyTheme(savedTheme, { persist: false });
        return;
    }

    const prefersDark =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;

    applyTheme(prefersDark ? "dark" : "light", { persist: false });
}

// F-28 — Immediate Theme Initialization (prevents FOUC before DOMContentLoaded)
loadTheme();

// ======================================
// 13. MOBILE MENU
// ======================================

function openMenu() {

    if (!mobileMenu || !menuOverlay) return;

    mobileMenu.classList.remove("-translate-x-full");
    mobileMenu.classList.add("translate-x-0");

    menuOverlay.classList.remove("hidden");

    setTimeout(() => {
        if (!menuOverlay) return;

        menuOverlay.classList.remove("opacity-0");
        menuOverlay.classList.add("opacity-100");
    }, 10);

    document.body.classList.add("overflow-hidden");
}

function closeMobileMenu() {

    if (!mobileMenu || !menuOverlay) return;

    mobileMenu.classList.remove("translate-x-0");
    mobileMenu.classList.add("-translate-x-full");

    menuOverlay.classList.remove("opacity-100");
    menuOverlay.classList.add("opacity-0");

    setTimeout(() => {
        if (!menuOverlay) return;

        menuOverlay.classList.add("hidden");
    }, 300);

    document.body.classList.remove("overflow-hidden");
}

// ======================================
// SCROLL PROGRESS HANDLER (E6-3.1 GPU COMPOSITED)
// ======================================
let lastScrollScaleStr = "";

function handleGlobalScroll() {
    if (!scrollProgress || scrollRafId !== null) return;

    scrollRafId = window.requestAnimationFrame(() => {
        const totalHeight =
            document.documentElement.scrollHeight - window.innerHeight;
        const rawRatio =
            totalHeight > 0 ? window.scrollY / totalHeight : 0;
        const clampedScaleStr = Math.min(1, Math.max(0, rawRatio)).toFixed(3);

        if (clampedScaleStr !== lastScrollScaleStr) {
            scrollProgress.style.transform = `scaleX(${clampedScaleStr})`;
            lastScrollScaleStr = clampedScaleStr;
        }

        scrollRafId = null;
    });
}

// ======================================
// 23. GLOBAL UNEXPECTED-ERROR BOUNDARY (F-31 HARDENED)
// ======================================
function showUserFacingErrorUI({
    title = "Something Went Wrong",
    message = "An unexpected error occurred while running the page. Please reload to continue."
} = {}) {
    if (jobList) {
        jobList.innerHTML = "";
    }

    if (paginationContainer) {
        paginationContainer.classList.add("hidden");
    }

    if (emptyState) {
        emptyState.classList.remove("hidden");
        emptyState.innerHTML = "";

        const wrapper = document.createElement("div");
        wrapper.className = "text-center py-10";
        wrapper.setAttribute("role", "alert");

        const icon = document.createElement("i");
        icon.className = "fa-solid fa-triangle-exclamation text-4xl text-red-500 mb-4";

        const heading = document.createElement("h2");
        heading.className = "text-xl font-bold text-slate-800 dark:text-white";
        heading.textContent = String(title);

        const desc = document.createElement("p");
        desc.className = "mt-2 text-slate-500 dark:text-slate-400";
        desc.textContent = String(message);

        const reloadBtn = document.createElement("button");
        reloadBtn.type = "button";
        reloadBtn.className = "mt-5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition";
        reloadBtn.textContent = "Reload Page";
        reloadBtn.addEventListener("click", () => window.location.reload());

        wrapper.append(icon, heading, desc, reloadBtn);
        emptyState.appendChild(wrapper);
    }
}

// ======================================
// SHARED SITE UI EVENT BINDINGS
// ======================================
let siteUIEventsInitialized = false;

function initSharedSiteUIEvents() {
    if (siteUIEventsInitialized) return;
    siteUIEventsInitialized = true;

    // 1. Scroll Progress Bar
    if (scrollProgress) {
        window.addEventListener("scroll", handleGlobalScroll, { passive: true });
    }

    // 2. Dark Mode Toggle
    if (themeBtn) {
        themeBtn.addEventListener("click", () => {
            if (html.classList.contains("dark")) {
                applyTheme("light");
            } else {
                applyTheme("dark");
            }
        });
    }

    // 3. Mobile Menu Controls
    if (menuBtn) menuBtn.addEventListener("click", openMenu);
    if (closeMenu) closeMenu.addEventListener("click", closeMobileMenu);
    if (menuOverlay) menuOverlay.addEventListener("click", closeMobileMenu);

    // 4. System Theme Change Listener
    if (typeof window.matchMedia === "function") {
        const systemDarkQuery = window.matchMedia("(prefers-color-scheme: dark)");
        const handleSystemThemeChange = (e) => {
            if (getStoredTheme() === null) {
                applyTheme(e.matches ? "dark" : "light", { persist: false });
            }
        };
        if (typeof systemDarkQuery.addEventListener === "function") {
            systemDarkQuery.addEventListener("change", handleSystemThemeChange);
        }
    }
        // 5. Static Page Header Search (Open/Close + Redirect to latest-job.html)
    if (!getElement("jobList")) {
        const headerSearchWrapper = getElement("headerSearchWrapper");
        const headerSearch        = getElement("headerSearch");
        const headerSearchBtn     = getElement("headerSearchBtn");
        const headerSearchClose   = getElement("headerSearchClose");

        const isMobileSearch = () => window.innerWidth < 768;

        const openHeaderSearch = () => {
            if (!isMobileSearch() || !headerSearchWrapper || !headerSearchBtn || !headerSearchClose || !headerSearch) return;
            headerSearchWrapper.classList.remove("hidden");
            headerSearchWrapper.classList.add("block");
            headerSearchBtn.classList.add("hidden");
            headerSearchClose.classList.remove("hidden");
            setTimeout(() => headerSearch.focus(), 150);
        };

        const hideHeaderSearchUI = () => {
            if (!isMobileSearch() || !headerSearchWrapper || !headerSearchBtn || !headerSearchClose) return;
            headerSearchWrapper.classList.add("hidden");
            headerSearchWrapper.classList.remove("block");
            headerSearchBtn.classList.remove("hidden");
            headerSearchClose.classList.add("hidden");
        };

        const redirectToSearch = () => {
            const query = headerSearch ? headerSearch.value.trim() : "";
            if (!query) return;
            window.location.href = `latest-job.html?q=${encodeURIComponent(query)}`;
        };

        // Initial viewport sync
        if (isMobileSearch()) {
            if (headerSearchWrapper) headerSearchWrapper.classList.add("hidden");
            if (headerSearchClose) headerSearchClose.classList.add("hidden");
        } else if (headerSearchWrapper) {
            headerSearchWrapper.classList.remove("hidden");
            headerSearchWrapper.classList.add("md:flex");
        }

        if (headerSearchBtn) {
            headerSearchBtn.addEventListener("click", (e) => {
                if (isMobileSearch()) {
                    e.stopPropagation();
                    openHeaderSearch();
                    return;
                }
                if (headerSearch) {
                    if (headerSearch.value.trim()) {
                        redirectToSearch();
                    } else {
                        headerSearch.focus();
                    }
                }
            });
        }

        if (headerSearchClose) {
            headerSearchClose.addEventListener("click", (e) => {
                e.stopPropagation();
                hideHeaderSearchUI();
                if (headerSearch) headerSearch.value = "";
            });
        }

        if (headerSearch) {
            headerSearch.addEventListener("keydown", (e) => {
                if (e.key === "Enter") {
                    e.preventDefault();
                    redirectToSearch();
                } else if (e.key === "Escape" && isMobileSearch()) {
                    hideHeaderSearchUI();
                }
            });
        }

        document.addEventListener("click", (e) => {
            if (isMobileSearch() && headerSearchWrapper && !headerSearchWrapper.classList.contains("hidden")) {
                const insideSearch = headerSearchWrapper.contains(e.target);
                const clickBtn = headerSearchBtn && headerSearchBtn.contains(e.target);
                if (!insideSearch && !clickBtn) {
                    hideHeaderSearchUI();
                }
            }
        });

        let lastWidth = window.innerWidth;
        window.addEventListener("resize", () => {
            const currentWidth = window.innerWidth;
            if (currentWidth === lastWidth) return;
            lastWidth = currentWidth;
            if (currentWidth >= 768) {
                if (headerSearchWrapper) {
                    headerSearchWrapper.classList.remove("hidden");
                    headerSearchWrapper.classList.add("md:flex");
                }
                if (headerSearchBtn) headerSearchBtn.classList.remove("hidden");
                if (headerSearchClose) headerSearchClose.classList.add("hidden");
            } else {
                hideHeaderSearchUI();
            }
        }, { passive: true });
    }

}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSharedSiteUIEvents, { once: true });
} else {
    initSharedSiteUIEvents();
}
   
