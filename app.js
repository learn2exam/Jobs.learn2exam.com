

  
  
  // ======================================
// E2-1 — GLOBAL DOM & DEPENDENCY SAFETY
// ======================================

const html = document.documentElement;

// --------------------------------------
// Safe DOM Getter
// --------------------------------------
function getElement(id) {
    return document.getElementById(id);
}

// --------------------------------------
// Hero Search
// --------------------------------------
const jobSearch     = getElement("jobSearch");
const heroCategory  = getElement("heroCategory");
const heroState     = getElement("heroState");
const heroSearchBtn = getElement("heroSearchBtn");

// --------------------------------------
// Header Search
// --------------------------------------
const headerSearch        = getElement("headerSearch");
const headerSearchBtn     = getElement("headerSearchBtn");
const headerSearchWrapper = getElement("headerSearchWrapper");
const headerSearchClose   = getElement("headerSearchClose");

// --------------------------------------
// Desktop Filters
// --------------------------------------
const filterCategory       = getElement("filterCategory");
const filterDepartment     = getElement("filterDepartment");
const filterQualification  = getElement("filterQualification");
const filterState          = getElement("filterState");
const filterJobType        = getElement("filterJobType");
const filterSalary         = getElement("filterSalary");
const filterLastDate       = getElement("filterLastDate");

const applyFilters         = getElement("applyFilters");
const resetFilters         = getElement("resetFilters");
const activeFilterCount    = getElement("activeFilterCount");

// --------------------------------------
// Mobile Filters
// --------------------------------------
const mobileFilterCategory      = getElement("mobileFilterCategory");
const mobileFilterDepartment    = getElement("mobileFilterDepartment");
const mobileFilterQualification = getElement("mobileFilterQualification");
const mobileFilterState         = getElement("mobileFilterState");
const mobileFilterJobType       = getElement("mobileFilterJobType");
const mobileFilterSalary        = getElement("mobileFilterSalary");
const mobileFilterLastDate      = getElement("mobileFilterLastDate");

const mobileApplyFilters        = getElement("mobileApplyFilters");
const mobileResetFilters        = getElement("mobileResetFilters");

// --------------------------------------
// Mobile Menu
// --------------------------------------
const menuBtn     = getElement("menuBtn");
const closeMenu   = getElement("closeMenu");
const mobileMenu  = getElement("mobileMenu");
const menuOverlay = getElement("menuOverlay");

// --------------------------------------
// Theme
// --------------------------------------
const themeBtn  = getElement("themeBtn");
const themeIcon = getElement("themeIcon");

// --------------------------------------
// Filter Drawer
// --------------------------------------
const openFilterDrawer  = getElement("openFilterDrawer");
const closeFilterDrawer = getElement("closeFilterDrawer");
const filterDrawer      = getElement("filterDrawer");
const filterOverlay     = getElement("filterOverlay");

// --------------------------------------
// Pagination & Sorting
// --------------------------------------
const prevPageBtn   = getElement("prevPage");
const nextPageBtn   = getElement("nextPage");
const emptyResetBtn = getElement("emptyResetBtn");
const sortJobs      = getElement("sortJobs");

// --------------------------------------
// Share Menu
// --------------------------------------
const shareMenu        = getElement("shareMenu");
const shareMenuClose   = getElement("shareMenuClose");
const shareMenuOverlay = getElement("shareMenuOverlay");

const shareWhatsapp = getElement("shareWhatsapp");
const shareTelegram = getElement("shareTelegram");
const shareTwitter  = getElement("shareTwitter");
const shareCopy     = getElement("shareCopy");

// --------------------------------------
// Job List & Results UI
// --------------------------------------
const jobList              = getElement("jobList");
const pageNumbersContainer = getElement("pageNumbers");
const paginationContainer  = getElement("paginationContainer");
const emptyState           = getElement("emptyState");
const jobCount             = getElement("jobCount");
const scrollProgress       = getElement("scrollProgress");
  
  
  // ======================================
// 2. CORE APPLICATION VARIABLES
// ======================================

// --------------------------------------
// Job Data & Pagination
// --------------------------------------
let allJobs = [];
let debounceTimer;
const CARDS_PER_PAGE = 10;

// ======================================
// App Initialization
// ======================================
function initializeApp() {
    restoreAppState();
    syncStateToInputs();

    loadBookmarks();
    
    updateBookmarkIcons();

    applySearchFilters();
}



// ======================================
// F-07 — INDIVIDUAL JOB FIELD VALIDATION
// ======================================
function validateAndNormalizeJobs(rawList) {
    const validCategories = ["Latest Jobs", "Admit Card", "Results", "Syllabus"];

    return rawList
        .filter(item => item && typeof item === "object" && !Array.isArray(item))
        .filter(item => {
            const hasValidId =
                (typeof item.id === "string" || typeof item.id === "number") &&
                String(item.id).trim() !== "";
            const hasValidTitle =
                typeof item.title === "string" && item.title.trim() !== "";
            return hasValidId && hasValidTitle;
        })
        .map(item => {
            const rawPosts = Number(item.posts);
            const safePosts =
                Number.isFinite(rawPosts) && rawPosts >= 0
                    ? Math.floor(rawPosts)
                    : 0;

            const rawSalary = Number(item.salary);
            const safeSalary =
                Number.isFinite(rawSalary) && rawSalary >= 0
                    ? Math.floor(rawSalary)
                    : 0;

            const rawCategory = String(item.category || "").trim();
            const safeCategory = validCategories.includes(rawCategory)
                ? rawCategory
                : "Latest Jobs";

            const rawLastDate = String(item.lastdate || "").trim();
            const isValidLastDate =
                rawLastDate.toLowerCase() === "today" ||
                parseJobDate(rawLastDate) !== null;

            return {
                ...item,
                id: String(item.id).trim(),
                title: item.title.trim(),
                department: String(item.department || "General").trim() || "General",
                qualification: String(item.qualification || "Not Specified").trim() || "Not Specified",
                category: safeCategory,
                state: String(item.state || "All India").trim() || "All India",
                jobtype: String(item.jobtype || "Permanent").trim() || "Permanent",
                status: String(item.status || "Active").trim() || "Active",
                posts: safePosts,
                salary: safeSalary,
                lastdate: isValidLastDate ? rawLastDate : ""
            };
        });
}



// ======================================
// FIX-01 — INITIALIZATION / FETCH SAFETY
// ======================================

fetch("assets/data/jobs.json")
    
.then(response => {

        if (!response.ok) {
            throw new Error(
                `HTTP error! Status: ${response.status}`
            );
        }

        return response.json();
    })
        .then(data => {
        // F-06 — Root Data Shape Validation
        if (!Array.isArray(data)) {
            throw new Error("Invalid jobs data format");
        }

        // F-07 — Individual Job-Field Validation
        const validJobs = validateAndNormalizeJobs(data);

                if (validJobs.length === 0) {
            throw new Error("No valid job records available in jobs.json");
        }


        allJobs = validJobs;
        initializeApp();
    })
       .catch(error => {
        console.error("[Learn2Exam] Job Data Fetch Failed:", error);
        showUserFacingErrorUI({
            title: "Unable to Load Jobs",
            message: "We couldn't load the latest job data. Please refresh the page and try again."
        });
    });








    
    
    
// ======================================
// 8A. BOOKMARK FEATURE STATE (DECOUPLED ARCHITECTURE)
// ======================================
// Architecture Note (F-04 / Phase 8):
// `bookmarkedJobs` is an independent feature state persisted under
// `BOOKMARKS_STORAGE_KEY` ("bookmarks") so saved jobs remain shared
// across index.html and bookmarks.html without polluting `AppState`.
const BOOKMARKS_STORAGE_KEY = "bookmarks";
let bookmarkedJobs = [];

 
 
 // ======================================
// 3. STATE ARCHITECTURE BOUNDARIES (F-04)
// ======================================
// 1. AppState       : Main application state (search, filters, sort, pagination, results)
// 2. bookmarkedJobs : Independent Bookmark feature state (persisted in localStorage "bookmarks")
// 3. Theme State    : Independent UI theme state (persisted in localStorage "theme")
// Note: These three states are intentionally decoupled and must NOT be merged into AppState.

 
 
 
// ======================================
// 3. APPLICATION STATE
// ======================================
const AppState = {
    currentPage: 1,
    filteredJobs: [],
    searchKeyword: "",
    sortBy: "latest",
    filters: {
        heroCategory: "",
        heroState: "",
        category: "",
        department: "",
        qualification: "",
        state: "",
        jobType: "",
        salary: "",
        lastDate: ""
    }
};  

// ======================================
// F-10 — ALLOWED FILTER VALUES CONTRACT
// ======================================
// ======================================
// F-10 — ALLOWED FILTER VALUES CONTRACT
// ======================================
const ALLOWED_FILTER_VALUES = Object.freeze({
    heroCategory: Object.freeze(["", "Latest Jobs", "Admit Card", "Results", "Syllabus"]),
    heroState: Object.freeze([
        "", "All India", "Andhra Pradesh", "Assam", "Bihar", "Chandigarh",
        "Chhattisgarh", "Delhi", "Gujarat", "Haryana", "Himachal Pradesh",
        "Jharkhand", "Kerala", "Madhya Pradesh", "Maharashtra", "Odisha",
        "Punjab", "Rajasthan", "Tamil Nadu", "Telangana", "Uttar Pradesh",
        "Uttarakhand", "West Bengal"
    ]),
    category: Object.freeze(["", "Latest Jobs", "Admit Card", "Results", "Syllabus"]),
    department: Object.freeze([
        "", "SSC", "UPSC", "Railway", "Banking", "Defence", "Police",
        "Teaching", "Insurance", "Power", "Oil & Gas", "Healthcare", "State PSC"
    ]),
    qualification: Object.freeze(["", "10th Pass", "12th Pass", "Diploma", "ITI", "Graduate", "Post Graduate"]),
    state: Object.freeze([
        "", "All India", "Andhra Pradesh", "Assam", "Bihar", "Chandigarh",
        "Chhattisgarh", "Delhi", "Gujarat", "Haryana", "Himachal Pradesh",
        "Jharkhand", "Kerala", "Madhya Pradesh", "Maharashtra", "Odisha",
        "Punjab", "Rajasthan", "Tamil Nadu", "Telangana", "Uttar Pradesh",
        "Uttarakhand", "West Bengal"
    ]),
    jobType: Object.freeze(["", "Permanent", "Contract", "Online Form", "Offline Form", "Admit Card", "Result"]),
    salary: Object.freeze(["", "₹20,000+", "₹30,000+", "₹50,000+", "₹80,000+", "₹1,00,000+"]),
    lastDate: Object.freeze(["", "Today", "This Week", "This Month"])
});

function normalizeFilterValue(key, value) {
    const allowed = ALLOWED_FILTER_VALUES[key];
    if (!Array.isArray(allowed)) return "";
    return typeof value === "string" && allowed.includes(value) ? value : "";
}

// ======================================
// F-13 — ALLOWED SORT VALUES CONTRACT
// ======================================
const ALLOWED_SORT_VALUES = Object.freeze([
    "latest",
    "oldest",
    "salary",
    "salaryLow",
    "posts",
    "az",
    "za",
    "lastdate"
]);

function normalizeSortValue(value) {
    return typeof value === "string" && ALLOWED_SORT_VALUES.includes(value)
        ? value
        : "latest";
}

    
// ======================================
// LOCAL STORAGE MANAGER
// ======================================

const StorageManager = {

    save(key, value) {
    try {
        localStorage.setItem(
            key,
            JSON.stringify(value)
        );
        return true; // Explicit Success Signal
    } catch (err) {
        console.warn("[Learn2Exam] Storage Save Failed", err);
        return false; // Explicit Failure Signal
    }
}
,

    load(key, defaultValue = null) {
        try {
            const value = localStorage.getItem(key);

            return value
                ? JSON.parse(value)
                : defaultValue;

        } catch (err) {
            console.warn("[Learn2Exam] Storage Load Failed", err);
            return defaultValue;
        }
    },

    remove(key) {
        try {
            localStorage.removeItem(key);
        } catch (err) {
            console.warn("[Learn2Exam] Storage Remove Failed", err);
        }
    }

};

// --------------------------------------
// Share State
// --------------------------------------
let currentShareData = null;

  
  
  
// ======================================
// 11. APPLICATION STATE PERSISTENCE
// E4-3 — LOCALSTORAGE WRITE OPTIMIZATION (FINAL & ACCURATE)
// ======================================

const APP_STATE_STORAGE_KEY = "learn2exam_app_state";
const APP_STATE_SCHEMA_VERSION = 1;

function serializeAppState() {
    return {
        schemaVersion: APP_STATE_SCHEMA_VERSION,
        currentPage: AppState.currentPage,
        searchKeyword: AppState.searchKeyword,
        sortBy: AppState.sortBy,
        filters: {
            ...AppState.filters
        }
    };
}



let appStateSaveTimer = null;
let appStatePersistencePending = false;
let isRestoringAppState = false; // Restoration Protection Lock


// --------------------------------------
// SAVE APP STATE
// Controlled Debounced Persistence
// --------------------------------------

function saveAppState() {

    // Guard: Prevent saving while restoration is in progress
    if (isRestoringAppState) return;

    appStatePersistencePending = true;

    clearTimeout(appStateSaveTimer);

    appStateSaveTimer = setTimeout(() => {

        try {

                        const isSaved = StorageManager.save(
                APP_STATE_STORAGE_KEY,
                serializeAppState()
            );



            // Clear pending flag ONLY if save explicitly succeeded
            if (isSaved === true) {
                appStatePersistencePending = false;
            }

        } catch (err) {

            console.warn(
                "[Learn2Exam] AppState Save Failed",
                err
            );

            // Keep appStatePersistencePending = true for retry

        }

        appStateSaveTimer = null;

    }, 1000);
}


// --------------------------------------
// FLUSH APP STATE
// Immediate Persistence Engine
// --------------------------------------

function flushAppState() {

    clearTimeout(appStateSaveTimer);
    appStateSaveTimer = null;

    if (!appStatePersistencePending || isRestoringAppState) {
        return;
    }

    try {

                    const isSaved = StorageManager.save(
                APP_STATE_STORAGE_KEY,
                serializeAppState()
            );


        if (isSaved === true) {
            appStatePersistencePending = false;
        }

    } catch (err) {

        console.warn(
            "[Learn2Exam] AppState Flush Failed",
            err
        );

    }
}


// --------------------------------------
// RESTORE APP STATE
// Defensive State Validation
// --------------------------------------

function restoreAppState() {

    isRestoringAppState = true; // Lock auto-saves during hydration

    let savedState = null;

        try {
        savedState = StorageManager.load(APP_STATE_STORAGE_KEY);
    } catch (err) {
        console.warn("[Learn2Exam] AppState Restore Failed", err);
        isRestoringAppState = false;
        return;
    }

    // ----------------------------------
    // Validate Root State & Schema Version (F-19)
    // ----------------------------------
    if (
        !savedState ||
        typeof savedState !== "object" ||
        Array.isArray(savedState) ||
        savedState.schemaVersion !== APP_STATE_SCHEMA_VERSION
    ) {
        if (savedState && savedState.schemaVersion !== APP_STATE_SCHEMA_VERSION) {
            StorageManager.remove(APP_STATE_STORAGE_KEY);
        }
        isRestoringAppState = false;
        return;
    }


    // ----------------------------------
    // Restore Primitive State
    // ----------------------------------
    if (
        Number.isInteger(savedState.currentPage) &&
        savedState.currentPage >= 1
    ) {
        AppState.currentPage = savedState.currentPage;
    }

    if (typeof savedState.searchKeyword === "string") {
        AppState.searchKeyword = savedState.searchKeyword;
    }

        AppState.sortBy = normalizeSortValue(savedState.sortBy);


    

    // ----------------------------------
    // F-10 — Restore Filters Safely (Allowed-Value Validation)
    // ----------------------------------
    if (
        savedState.filters &&
        typeof savedState.filters === "object" &&
        !Array.isArray(savedState.filters)
    ) {
        Object.keys(ALLOWED_FILTER_VALUES).forEach(key => {
            const val = savedState.filters[key];
            if (typeof val === "string" && ALLOWED_FILTER_VALUES[key].includes(val)) {
                AppState.filters[key] = val;
            }
        });
    }

    // ----------------------------------
    // Restore Filtered Jobs Safely
    // Do not trust persisted derived data
    // ----------------------------------
    AppState.filteredJobs = [];

    // ----------------------------------
    // Restored State is Already Persisted
    // ----------------------------------
    appStatePersistencePending = false;

    clearTimeout(appStateSaveTimer);
    appStateSaveTimer = null;

    // Release Restoration Lock
    isRestoringAppState = false;
}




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
// 14. FILTER DRAWER
// ======================================

function showFilterDrawer() {

    if (!filterDrawer || !filterOverlay) return;

    filterDrawer.classList.remove("-translate-x-full");
    filterDrawer.classList.add("translate-x-0");

    filterOverlay.classList.remove("hidden");

    document.body.classList.add("overflow-hidden");
}

function hideFilterDrawer() {

    if (!filterDrawer || !filterOverlay) return;

    filterDrawer.classList.remove("translate-x-0");
    filterDrawer.classList.add("-translate-x-full");

    filterOverlay.classList.add("hidden");

    document.body.classList.remove("overflow-hidden");
}



  
  // ======================================
// E2-2D — JOB CARD RENDERER
// ======================================

function renderJobCard(job) {
    const card = document.createElement("article");

    card.className =
        "job-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 sm:p-5 lg:p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden";

    card.dataset.id = job.id;

    card.innerHTML = `
        <div class="flex flex-col md:flex-row md:items-start md:justify-between gap-5">
            <div class="flex gap-4">
                <div class="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-blue-100 dark:bg-slate-800 flex items-center justify-center text-blue-600 text-2xl">
                    <i class="fa-solid fa-building-columns"></i>
                </div>

                <div>
                    <div class="flex flex-wrap gap-2 mb-2">
                        <span class="px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold">
                            ${job.status}
                        </span>

                        <span class="px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-semibold">
                            Last Date Soon
                        </span>
                    </div>

                    <h3 class="text-lg sm:text-xl font-bold text-slate-800 dark:text-white">
                        ${job.title}
                    </h3>

                    <p class="mt-1 text-slate-500 dark:text-slate-400">
                        ${job.department}
                    </p>
                </div>
            </div>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">

            <div>
                <p class="text-xs text-slate-500">Qualification</p>
                <h4 class="mt-1 font-semibold">
                    ${job.qualification}
                </h4>
            </div>

            <div>
                <p class="text-xs text-slate-500">Total Posts</p>
                <h4 class="mt-1 font-semibold">
                    ${job.posts}
                </h4>
            </div>

            <div>
                <p class="text-xs text-slate-500">Location</p>
                <h4 class="mt-1 font-semibold">
                    ${job.state}
                </h4>
            </div>

            <div>
                <p class="text-xs text-slate-500">Last Date</p>
                <h4 class="mt-1 font-semibold text-red-600">
                    ${job.lastdate}
                </h4>
            </div>

        </div>

        <div class="mt-6 pt-5 border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">

            <div class="flex flex-wrap gap-2">
                <span class="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-sm">
                    ${job.department}
                </span>

                <span class="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-sm">
                    ${job.qualification}
                </span>

                <span class="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-sm">
                    Government Job
                </span>
            </div>

            <span class="text-sm text-slate-500">
                Posted: Today
            </span>

        </div>

        <div class="job-actions mt-6 flex flex-col sm:flex-row gap-3">

            <a href="job-details.html?id=${job.id}"
               class="w-full sm:flex-1 h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center justify-center transition">

                <i class="fa-solid fa-eye mr-2"></i>
                View Details

            </a>

            <a href="#"
               class="w-full sm:flex-1 h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center justify-center transition">

                <i class="fa-solid fa-paper-plane mr-2"></i>
                Apply Now

            </a>

            <button
    data-job-id="${job.id}"
    class="bookmarkBtn w-full sm:w-11 h-11 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-yellow-100 dark:hover:bg-slate-800 transition">

                <i class="fa-regular fa-bookmark"></i>

            </button>

            <button
    data-job-id="${job.id}"
    class="shareBtn w-full sm:w-11 h-11 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-blue-100 dark:hover:bg-slate-800 transition"
    title="Share Job"
    aria-label="Share Job">

                <i class="fa-solid fa-share-nodes"></i>

            </button>

        </div>
    `;

    return card;
}
  
  
// ======================================
// SEARCH MODULE
// Production-Level Search Architecture
// ======================================

// --------------------------------------
// Mobile Search Detection
// --------------------------------------
function isMobileSearch() {
    return window.innerWidth < 768;
}


// --------------------------------------
// Open Header Search
// UI Responsibility Only
// --------------------------------------
function openHeaderSearch() {

    if (!isMobileSearch()) return;

    if (
        !headerSearchWrapper ||
        !headerSearchBtn ||
        !headerSearchClose ||
        !headerSearch
    ) {
        return;
    }

    headerSearchWrapper.classList.remove("hidden");
    headerSearchWrapper.classList.add("block");

    headerSearchBtn.classList.add("hidden");
    headerSearchClose.classList.remove("hidden");

    setTimeout(() => {

        if (headerSearch) {
            headerSearch.focus();
        }

    }, 150);
}


// --------------------------------------
// Hide Header Search UI
// UI Responsibility ONLY
//
// IMPORTANT:
// AppState.searchKeyword को touch नहीं करता.
// Search inputs को clear नहीं करता.
// Search results को reset नहीं करता.
// --------------------------------------
function hideHeaderSearchUI() {

    if (!isMobileSearch()) return;

    if (
        !headerSearchWrapper ||
        !headerSearchBtn ||
        !headerSearchClose
    ) {
        return;
    }

    headerSearchWrapper.classList.add("hidden");
    headerSearchWrapper.classList.remove("block");

    headerSearchBtn.classList.remove("hidden");
    headerSearchClose.classList.add("hidden");
}


// --------------------------------------
// Clear Search
// State Responsibility
//
// X Button इसी function को use करेगा.
// --------------------------------------
function clearSearch() {

    AppState.searchKeyword = "";
    AppState.currentPage = 1;

    // Persist Central State
    saveAppState();

    // AppState → DOM
    syncStateToInputs();

    // Apply Central State
    applySearchFilters();
}

    // ======================================
// E2-2A-5B — STATE → DOM SYNCHRONIZATION
// Production-Level Input Sync
// ======================================

function syncStateToInputs() {

    // ==================================
    // 1. SEARCH INPUTS
    // ==================================

    const searchValue =
        AppState.searchKeyword || "";

    if (jobSearch) {
        jobSearch.value = searchValue;
    }

    if (headerSearch) {
        headerSearch.value = searchValue;
    }


    // ==================================
    // 2. HERO FILTERS
    // ==================================

    if (heroCategory) {
        heroCategory.value =
            AppState.filters.heroCategory || "";
    }

    if (heroState) {
        heroState.value =
            AppState.filters.heroState || "";
    }


    // ==================================
    // 3. DESKTOP FILTERS
    // ==================================

    if (filterCategory) {
        filterCategory.value =
            AppState.filters.category || "";
    }

    if (filterDepartment) {
        filterDepartment.value =
            AppState.filters.department || "";
    }

    if (filterQualification) {
        filterQualification.value =
            AppState.filters.qualification || "";
    }

    if (filterState) {
        filterState.value =
            AppState.filters.state || "";
    }

    if (filterJobType) {
        filterJobType.value =
            AppState.filters.jobType || "";
    }

    if (filterSalary) {
        filterSalary.value =
            AppState.filters.salary || "";
    }

    if (filterLastDate) {
        filterLastDate.value =
            AppState.filters.lastDate || "";
    }


    // ==================================
    // 4. MOBILE FILTERS
    // ==================================

    if (mobileFilterCategory) {
        mobileFilterCategory.value =
            AppState.filters.category || "";
    }

    if (mobileFilterDepartment) {
        mobileFilterDepartment.value =
            AppState.filters.department || "";
    }

    if (mobileFilterQualification) {
        mobileFilterQualification.value =
            AppState.filters.qualification || "";
    }

    if (mobileFilterState) {
        mobileFilterState.value =
            AppState.filters.state || "";
    }

    if (mobileFilterJobType) {
        mobileFilterJobType.value =
            AppState.filters.jobType || "";
    }

    if (mobileFilterSalary) {
        mobileFilterSalary.value =
            AppState.filters.salary || "";
    }

    if (mobileFilterLastDate) {
        mobileFilterLastDate.value =
            AppState.filters.lastDate || "";
    }


    // ==================================
    // 5. SORT
    // ==================================

    if (sortJobs) {
        sortJobs.value =
            AppState.sortBy || "latest";
    }


    // ==================================
    // 6. UI STATE
    // ==================================

    updateFilterCount();




} 
  
  
  
    // ======================================
// CENTRAL SEARCH STATE
// DOM → AppState → DOM
// ======================================
// ======================================
// Immediate Raw Sync + Debounced Processing
// ======================================

// ======================================
// E4-1 — SEARCH PERFORMANCE HARDENING
// Immediate State Sync + Debounced Processing
// ======================================


// 1. handleSearchInput — Space-safe DOM Sync
function handleSearchInput(source) {
    const input = source === "header" ? headerSearch : jobSearch;
    if (!input) return;

        // DOM → AppState (Space-preserving authoritative state)
    AppState.searchKeyword = input.value;
    AppState.currentPage = 1;

    // AppState → Search DOM (Strict one-way sync)
    if (jobSearch && jobSearch !== input) {
        jobSearch.value = AppState.searchKeyword;
    }
    if (headerSearch && headerSearch !== input) {
        headerSearch.value = AppState.searchKeyword;
    }


    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
        try {
            saveAppState();
            applySearchFilters();
        } catch (err) {
            console.warn("[Learn2Exam] Search Processing Failed", err);
        } finally {
            debounceTimer = null;
        }
    }, 250);
}


    
    
    
    
    function updateFilterCount() {

    let count = 0;

    const filters = AppState.filters;

    [
        filters.category,
        filters.department,
        filters.qualification,
        filters.state,
        filters.jobType,
        filters.salary,
        filters.lastDate
    ].forEach(value => {

        if (value !== "") {
            count++;
        }

    });

    if (activeFilterCount) {
        activeFilterCount.textContent = count + " Active";
    }
}
  
  
  
// ======================================
// SALARY PARSER
// ======================================
// ======================================
// F-12 — DEFENSIVE SALARY PARSER
// ======================================
function parseSalary(value) {
    if (typeof value === "number") {
        return Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;
    }
    if (typeof value !== "string") return 0;

    const cleaned = value.trim().toLowerCase();
    if (!cleaned) return 0;

    // Range होने पर न्यूनतम (पहला) मान लें, जैसे "₹25,000 - ₹50,000" -> "₹25,000"
    const primarySegment = cleaned.split(/\s*(?:-|to|–|—)\s*/)[0];

    // दशमलव से पहले का हिस्सा निकालें (जैसे "25,500.00" -> "25500", "6.5 lpa" -> 6.5)
    const numericMatch = primarySegment.replace(/,/g, "").match(/(\d+(?:\.\d+)?)/);
    if (!numericMatch) return 0;

    let amount = Number(numericMatch[1]);
    if (!Number.isFinite(amount) || amount < 0) return 0;

    // Short unit multipliers (k / lakh / lpa)
    if (/\blpa\b|\blakh\b/.test(primarySegment)) {
        amount = amount * 100000;
    } else if (/\d\s*k\b/.test(primarySegment)) {
        amount = amount * 1000;
    }

    return Math.floor(amount);
}


// ======================================
// F-11 — DEFENSIVE DATE PARSER
// ======================================
function parseJobDate(rawDate) {
    if (typeof rawDate !== "string") return null;
    const cleaned = rawDate.trim();
    if (!cleaned) return null;

    // 1. ISO Format: YYYY-MM-DD
    const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(cleaned);
    if (isoMatch) {
        const y = Number(isoMatch[1]);
        const m = Number(isoMatch[2]) - 1;
        const d = Number(isoMatch[3]);
        const dt = new Date(y, m, d);
        if (dt.getFullYear() === y && dt.getMonth() === m && dt.getDate() === d) {
            dt.setHours(0, 0, 0, 0);
            return dt;
        }
        return null;
    }

    // 2. Indian Format: DD-MM-YYYY or DD/MM/YYYY
    const dmyMatch = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(cleaned);
    if (dmyMatch) {
        const d = Number(dmyMatch[1]);
        const m = Number(dmyMatch[2]) - 1;
        const y = Number(dmyMatch[3]);
        const dt = new Date(y, m, d);
        if (dt.getFullYear() === y && dt.getMonth() === m && dt.getDate() === d) {
            dt.setHours(0, 0, 0, 0);
            return dt;
        }
        return null;
    }

        // 3. Strict Mode: Reject ambiguous or partial strings
    return null;
}


// ======================================
// 16. JOB FILTER ENGINE
// ======================================
function filterJobs(jobs, keyword, filters) {
    if (!Array.isArray(jobs) || jobs.length === 0) return [];
    const safeFilters =
        filters && typeof filters === "object" ? filters : {};

    const {

        heroCatVal,
        heroStateVal,
        catVal,
        deptVal,
        qualVal,
        stateVal,
        typeVal,
        salVal,
        dateVal
    } = safeFilters;

    return jobs.filter((job) => {

        if (keyword) {
            const matchesTitle =
                job.title.toLowerCase().includes(keyword);

            const matchesDept =
                job.department.toLowerCase().includes(keyword);

            const matchesQual =
                job.qualification.toLowerCase().includes(keyword);

            if (!matchesTitle && !matchesDept && !matchesQual) {
                return false;
            }
        }

        if (heroCatVal && job.category !== heroCatVal) return false;
        if (heroStateVal && job.state !== heroStateVal) return false;

        if (catVal && job.category !== catVal) return false;
                // F-10 — Semantic Department Matching
        if (deptVal) {
            const deptLower = job.department.toLowerCase();
            const departmentGroups = {
                Banking: /^(banking|sbi|ibps|rbi|nabard|idbi|finance|ifsca)$/,
                Teaching: /^(teaching|education|cbse)$/,
                "State PSC": /(psc|upsssc|bssc|hssc|osssc|uksssc|gsssb|jssc)/
            };

            if (departmentGroups[deptVal]) {
                if (!departmentGroups[deptVal].test(deptLower)) return false;
            } else if (job.department !== deptVal) {
                return false;
            }
        }

        // F-10 — Composite Qualification Matching
        if (qualVal) {
            const qualLower = job.qualification.toLowerCase();
            const qualificationPatterns = {
                "10th Pass": /10th/,
                "12th Pass": /12th/,
                "Diploma": /diploma/,
                "ITI": /\biti\b/,
                "Graduate": /(graduate|b\.tech|b\.e\.|b\.sc|b\.com|bca|mbbs|ll\.b|b\.ed|degree)/,
                "Post Graduate": /(post graduate|\bpg\b|master|\bmd\b|\bca\b)/
            };

            const pattern = qualificationPatterns[qualVal];
            if (pattern) {
                if (!pattern.test(qualLower)) return false;
            } else if (job.qualification !== qualVal) {
                return false;
            }
        }

        if (stateVal && job.state !== stateVal) return false;
        if (typeVal && job.jobtype !== typeVal) return false;

        // F-12 — Defensive Salary Check
        if (salVal) {
            const minSalary = parseSalary(salVal);
            const jobSalary = parseSalary(job.salary);
            if (minSalary > 0 && jobSalary < minSalary) return false;
        }

        // F-11 — Defensive Date Check
        if (dateVal) {
            const rawDate = String(job.lastdate || "").trim();
            if (!rawDate) return false;

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const jobDate = parseJobDate(rawDate);

            if (!jobDate) {
                if (dateVal === "Today" && rawDate.toLowerCase() === "today") {
                    return true;
                }
                return false;
            }

            const diffDays = Math.round((jobDate - today) / (1000 * 60 * 60 * 24));

            if (dateVal === "Today" && diffDays !== 0) return false;
            if (dateVal === "This Week" && (diffDays < 0 || diffDays > 7)) return false;
            if (dateVal === "This Month" && (diffDays < 0 || diffDays > 30)) return false;
        }

        return true;
    });
}

// ======================================
// ======================================
// F-14 — DEFENSIVE NUMERIC PARSER FOR SORTING
// ======================================
function parseSafeNumber(value) {
    if (typeof value === "number") {
        return Number.isFinite(value) ? value : 0;
    }
    if (typeof value !== "string") return 0;

    const digitsOnly = value.replace(/[^0-9.-]/g, "");
    if (!digitsOnly) return 0;

    const parsed = Number(digitsOnly);
    return Number.isFinite(parsed) ? parsed : 0;
}

// ======================================
// 17. JOB SORTING (F-13, F-14, F-15 HARDENED)
// ======================================
function sortJobsList(jobs, sortVal) {
    if (!Array.isArray(jobs)) return [];

    const safeSortVal = normalizeSortValue(sortVal);
    const sortedJobs = [...jobs];

    // Helper: Predictable fallback tie-breaker by latest ID
    const compareByLatestId = (a, b) =>
        parseSafeNumber(b?.id) - parseSafeNumber(a?.id);

    if (safeSortVal === "salary") {
        sortedJobs.sort((a, b) => {
            const diff = parseSalary(b?.salary) - parseSalary(a?.salary);
            return diff !== 0 ? diff : compareByLatestId(a, b);
        });

    } else if (safeSortVal === "salaryLow") {
        sortedJobs.sort((a, b) => {
            const salA = parseSalary(a?.salary);
            const salB = parseSalary(b?.salary);
            // Missing/0 salary को सबसे नीचे रखें ताकि असली कम सैलरी ऊपर दिखे
            if (salA === 0 && salB > 0) return 1;
            if (salB === 0 && salA > 0) return -1;
            const diff = salA - salB;
            return diff !== 0 ? diff : compareByLatestId(a, b);
        });

    } else if (safeSortVal === "posts") {
        sortedJobs.sort((a, b) => {
            const diff = parseSafeNumber(b?.posts) - parseSafeNumber(a?.posts);
            return diff !== 0 ? diff : compareByLatestId(a, b);
        });

    } else if (safeSortVal === "az") {
        sortedJobs.sort((a, b) => {
            const titleA = String(a?.title || "").trim();
            const titleB = String(b?.title || "").trim();
            const diff = titleA.localeCompare(titleB, "hi");
            return diff !== 0 ? diff : compareByLatestId(a, b);
        });

    } else if (safeSortVal === "za") {
        sortedJobs.sort((a, b) => {
            const titleA = String(a?.title || "").trim();
            const titleB = String(b?.title || "").trim();
            const diff = titleB.localeCompare(titleA, "hi");
            return diff !== 0 ? diff : compareByLatestId(a, b);
        });

    } else if (safeSortVal === "lastdate") {
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayMs = todayStart.getTime();

        const getSortableTimestamp = (rawDate) => {
            if (typeof rawDate !== "string") return Number.POSITIVE_INFINITY;
            const cleaned = rawDate.trim();
            if (!cleaned) return Number.POSITIVE_INFINITY;
            if (cleaned.toLowerCase() === "today") return todayMs;

            const parsedDate = parseJobDate(cleaned);
            return parsedDate ? parsedDate.getTime() : Number.POSITIVE_INFINITY;
        };

        sortedJobs.sort((a, b) => {
            const timeA = getSortableTimestamp(a?.lastdate);
            const timeB = getSortableTimestamp(b?.lastdate);
            if (timeA === timeB) return compareByLatestId(a, b);
            return timeA - timeB;
        });

    } else if (safeSortVal === "oldest") {
        sortedJobs.sort(
            (a, b) => parseSafeNumber(a?.id) - parseSafeNumber(b?.id)
        );

    } else {
        // Default: "latest"
        sortedJobs.sort(compareByLatestId);
    }

    return sortedJobs;
}

    
// ======================================
// 18. RESULTS UI
// ======================================
 
 
 function updateResultsUI() {

    if (!jobList) return;

    const jobs = AppState.filteredJobs || [];

    if (jobs.length === 0) {

        if (emptyState) {
            emptyState.classList.remove("hidden");
        }

        if (jobCount) {
            jobCount.textContent = "0";
        }

        if (paginationContainer) {
            paginationContainer.classList.add("hidden");
        }

        jobList.innerHTML = "";

    } else {

        if (emptyState) {
            emptyState.classList.add("hidden");
        }

        if (jobCount) {
            jobCount.textContent = jobs.length;
        }

        displayPaginatedJobs();
    }
}  
    
  
    

function updateAppStateFromFilters(source = "desktop") {

    // ----------------------------------
    // Hero Filters → AppState (F-02 Validated Boundary)
    // ----------------------------------
    AppState.filters.heroCategory =
        normalizeFilterValue("heroCategory", heroCategory?.value);

    AppState.filters.heroState =
        normalizeFilterValue("heroState", heroState?.value);


    // ----------------------------------
    // Select DOM input source
    // Desktop DOM OR Mobile DOM
    // ----------------------------------
    const isMobile = source === "mobile";

    const categoryInput =
        isMobile
            ? mobileFilterCategory
            : filterCategory;

    const departmentInput =
        isMobile
            ? mobileFilterDepartment
            : filterDepartment;

    const qualificationInput =
        isMobile
            ? mobileFilterQualification
            : filterQualification;

    const stateInput =
        isMobile
            ? mobileFilterState
            : filterState;

    const jobTypeInput =
        isMobile
            ? mobileFilterJobType
            : filterJobType;

    const salaryInput =
        isMobile
            ? mobileFilterSalary
            : filterSalary;

    const lastDateInput =
        isMobile
            ? mobileFilterLastDate
            : filterLastDate;


    // ----------------------------------
    // Selected DOM Input → AppState (F-02 Validated Boundary)
    // ----------------------------------
    AppState.filters.category =
        normalizeFilterValue("category", categoryInput?.value);

    AppState.filters.department =
        normalizeFilterValue("department", departmentInput?.value);

    AppState.filters.qualification =
        normalizeFilterValue("qualification", qualificationInput?.value);

    AppState.filters.state =
        normalizeFilterValue("state", stateInput?.value);

    AppState.filters.jobType =
        normalizeFilterValue("jobType", jobTypeInput?.value);

    AppState.filters.salary =
        normalizeFilterValue("salary", salaryInput?.value);

    AppState.filters.lastDate =
        normalizeFilterValue("lastDate", lastDateInput?.value);


    AppState.sortBy = normalizeSortValue(sortJobs?.value);
    AppState.currentPage = 1;


    // ----------------------------------
    // Save Central State
    // ----------------------------------
    saveAppState();
}
 
 
 
 
   // ======================================
// E2-2A — CENTRAL STATE FILTER PIPELINE
// ======================================

function applySearchFilters() {
 
    updateFilterCount();


    // ----------------------------------
    // 3. Build Filter Object
    //    From Central State ONLY
    // ----------------------------------
    const filters = {

        heroCatVal:
            AppState.filters.heroCategory,

        heroStateVal:
            AppState.filters.heroState,

        catVal:
            AppState.filters.category,

        deptVal:
            AppState.filters.department,

        qualVal:
            AppState.filters.qualification,

        stateVal:
            AppState.filters.state,

        typeVal:
            AppState.filters.jobType,

        salVal:
            AppState.filters.salary,

        dateVal:
            AppState.filters.lastDate
    };


    // ----------------------------------
    // 4. Filter Jobs
    // ----------------------------------
        AppState.filteredJobs =
    filterJobs(
        allJobs,
        AppState.searchKeyword.trim().toLowerCase(),
        filters
    );


    


    // ----------------------------------
    // 5. Sorting
    // ----------------------------------

    AppState.filteredJobs =
    sortJobsList(
        AppState.filteredJobs,
        AppState.sortBy
    );




    // ----------------------------------
    // 6. Update Results UI
    // ----------------------------------
    updateResultsUI();

}
    
    
  
  
   
     
// ======================================
// 20. RESET SIDEBAR FILTERS
// Production-Level Reset System
// ======================================

function resetAllFilters(mode = "all") {

    // ----------------------------------
    // 1. Reset Sidebar Filters → AppState
    // ----------------------------------
    AppState.filters.heroCategory = "";
    AppState.filters.heroState = "";
  
    AppState.filters.category = "";
    AppState.filters.department = "";
    AppState.filters.qualification = "";
    AppState.filters.state = "";
    AppState.filters.jobType = "";
    AppState.filters.salary = "";
    AppState.filters.lastDate = "";

   // Reset Search & Sort
    AppState.searchKeyword = "";
    AppState.sortBy = "latest";

  
  
    // ----------------------------------
    // 2. Reset Current Page
    // ----------------------------------

    AppState.currentPage = 1;


    // ----------------------------------
    // 3. Save Central State
    // ----------------------------------

    saveAppState();


    // ----------------------------------
    // 4. AppState → DOM
    // ----------------------------------

    syncStateToInputs();


    // ----------------------------------
    // 5. Central Filter Pipeline
    // ----------------------------------

    applySearchFilters();


    // ----------------------------------
    // 6. Close Mobile Drawer
    // ----------------------------------

    if (mode === "mobile") {

        if (typeof hideFilterDrawer === "function") {
            hideFilterDrawer();
        }

    }

}
     
     
     
// ======================================
// 21. PAGINATION ENGINE
// ======================================
    
function getPaginatedItems(items, page, perPage) {
    if (!Array.isArray(items) || items.length === 0) return [];

    const safePerPage =
        Number.isInteger(perPage) && perPage >= 1 ? perPage : CARDS_PER_PAGE;

    const totalPages = Math.max(1, Math.ceil(items.length / safePerPage));

    const safePage = Number.isInteger(page)
        ? Math.min(Math.max(1, page), totalPages)
        : 1;

    const start = (safePage - 1) * safePerPage;
    const end = start + safePerPage;

    return items.slice(start, end);
}

    
  
function displayPaginatedJobs() {
    if (!jobList) return;

    const jobs = AppState.filteredJobs || [];

    const totalPages = Math.max(
        1,
        Math.ceil(jobs.length / CARDS_PER_PAGE)
    );

       const rawPage = AppState.currentPage;
    const clampedPage = Number.isInteger(rawPage)
        ? Math.min(Math.max(1, rawPage), totalPages)
        : 1;

    if (clampedPage !== rawPage) {
        AppState.currentPage = clampedPage;
        saveAppState();
    }


    jobList.innerHTML = "";

    const paginatedItems = getPaginatedItems(
        jobs,
        AppState.currentPage,
        CARDS_PER_PAGE
    );

        try {
        const fragment = document.createDocumentFragment();
        let renderedCount = 0;

        paginatedItems.forEach(job => {
            try {
                const cardElement = renderJobCard(job);
                if (cardElement instanceof HTMLElement) {
                    fragment.appendChild(cardElement);
                    renderedCount++;
                }
            } catch (cardErr) {
                console.warn("[Learn2Exam] Skipped malformed job card:", job?.id, cardErr);
            }
        });

        if (paginatedItems.length > 0 && renderedCount === 0) {
            throw new Error("All job cards on current page failed to render");
        }

        jobList.appendChild(fragment);

        // 🔖 Bookmark Buttons
        updateBookmarkIcons();

        // Pagination Update
        renderPagination(jobs.length);
    } catch (renderErr) {
        console.error("[Learn2Exam] Job List Render Failure:", renderErr);
        showUserFacingErrorUI({
            title: "Unable to Display Jobs",
            message: "Something went wrong while displaying the job listings. Please reload the page."
        });
    }


}
     
     
function renderPagination(totalItems) {
    

    const totalPages = Math.max(
    1,
    Math.ceil(totalItems / CARDS_PER_PAGE)
);

    if (totalPages <= 1) {
        if(paginationContainer) paginationContainer.classList.add("hidden");
        return;
    } else {
        if(paginationContainer) paginationContainer.classList.remove("hidden");
    }

    if(prevPageBtn) prevPageBtn.disabled = (AppState.currentPage === 1);
    if (nextPageBtn) {
    nextPageBtn.disabled =
        (AppState.currentPage >= totalPages);
}

        if (pageNumbersContainer) {
        pageNumbersContainer.innerHTML = "";

        const current = AppState.currentPage;
        const delta = 1; // Current page के दोनों तरफ 1-1 पड़ोसी पेज दिखाएँ
        const pagesToRender = [];

        for (let i = 1; i <= totalPages; i++) {
            if (
                i === 1 ||
                i === totalPages ||
                (i >= current - delta && i <= current + delta)
            ) {
                pagesToRender.push(i);
            }
        }

        const fragment = document.createDocumentFragment();
        let previousPage = null;

        pagesToRender.forEach(pageNum => {
            if (previousPage !== null && pageNum - previousPage > 1) {
                const ellipsis = document.createElement("span");
                ellipsis.textContent = "...";
                ellipsis.className = "px-2 text-slate-400 select-none";
                fragment.appendChild(ellipsis);
            }

            const pageBtn = document.createElement("button");
            pageBtn.type = "button";
            pageBtn.textContent = pageNum;
            pageBtn.className = `h-10 w-10 rounded-xl border text-sm font-medium transition ${
                pageNum === current
                    ? "bg-blue-600 border-blue-600 text-white"
                    : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
            }`;

            pageBtn.addEventListener("click", () => {
                if (AppState.currentPage === pageNum) return;
                AppState.currentPage = pageNum;
                saveAppState();
                displayPaginatedJobs();
                window.scrollTo({ top: 0, behavior: "smooth" });
            });

            fragment.appendChild(pageBtn);
            previousPage = pageNum;
        });

        pageNumbersContainer.appendChild(fragment);
    }

}
  
  
function goToPreviousPage() {
    if (AppState.currentPage <= 1) return;

    AppState.currentPage--;
saveAppState();
    displayPaginatedJobs();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}
  
function goToNextPage() {
    const totalPages = Math.max(
        1,
        Math.ceil(
            (AppState.filteredJobs || []).length /
            CARDS_PER_PAGE
        )
    );

    if (AppState.currentPage >= totalPages) return;

    AppState.currentPage++;
    saveAppState();
    displayPaginatedJobs();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
} 
  
  
  
    //8. 🔖 Bookmark
function saveBookmarks() {
    return StorageManager.save(BOOKMARKS_STORAGE_KEY, bookmarkedJobs);
}

function loadBookmarks() {
    const parsed = StorageManager.load(BOOKMARKS_STORAGE_KEY, []);

    // F-23 — Array Shape & Element Type Validation
    if (!Array.isArray(parsed)) {
        bookmarkedJobs = [];
        saveBookmarks();
        return;
    }

    const normalizedIds = Array.from(
        new Set(
            parsed
                .filter(id => typeof id === "string" || typeof id === "number")
                .map(id => String(id).trim())
                .filter(Boolean)
        )
    );

    // F-24 — Prune Stale Bookmark IDs Against Active `allJobs`
    if (Array.isArray(allJobs) && allJobs.length > 0) {
        const validJobIds = new Set(allJobs.map(job => String(job.id)));
        const activeBookmarks = normalizedIds.filter(id => validJobIds.has(id));

        bookmarkedJobs = activeBookmarks;

        if (activeBookmarks.length !== parsed.length) {
            saveBookmarks();
        }
    } else {
        bookmarkedJobs = normalizedIds;
    }
}

function toggleBookmark(jobId) {
    if (jobId === undefined || jobId === null) return;
    const normalizedId = String(jobId).trim();
    if (!normalizedId) return;

    // Ensure `bookmarkedJobs` is always a valid array before mutation
    if (!Array.isArray(bookmarkedJobs)) {
        bookmarkedJobs = [];
    }

    const index = bookmarkedJobs.indexOf(normalizedId);
    if (index === -1) {
        bookmarkedJobs.push(normalizedId);
    } else {
        bookmarkedJobs.splice(index, 1);
    }

    // F-22 — Safe Storage Persistence via StorageManager
    saveBookmarks();

    // UI Updates
    updateBookmarkIcons();
}

  
function updateBookmarkIcons() {
    const bookmarkButtons = document.querySelectorAll(".bookmarkBtn");

    bookmarkButtons.forEach((button) => {
        const jobId = String(button.dataset.jobId || "").trim();
        if (!jobId) return;
   

        const icon = button.querySelector("i");
        if (!icon) return;

        if (bookmarkedJobs.includes(jobId)) {
            icon.classList.remove("fa-regular");
            icon.classList.add("fa-solid");
            button.classList.add("text-yellow-500");
        } else {
            icon.classList.remove("fa-solid");
            icon.classList.add("fa-regular");
            button.classList.remove("text-yellow-500");
        }
    });
}

  
    
  
    
  
  
 

     
function generateShareData(jobId) {

    const job = allJobs.find(item => String(item.id) === String(jobId));

    if (!job) return null;

    const jobUrl =
        `${window.location.origin}/job-details.html?id=${job.id}`;

    const shareText =
`📢 ${job.title}

🏢 Department: ${job.department}
🎓 Qualification: ${job.qualification}
📅 Last Date: ${job.lastdate}

🔗 Apply Now:
${jobUrl}`;

    return {
        id: job.id,
        title: job.title,
        department: job.department,
        qualification: job.qualification,
        lastdate: job.lastdate,
        shareText,
        jobUrl
    };
}
   
    
  
// ======================================
// 22. CENTRALIZED EVENT & LIFECYCLE ARCHITECTURE (F-29, F-30 HARDENED)
// ======================================
// Architecture Ownership:
// 1. Every global event (window / document) has a single, explicit owner.
// 2. `appEventController` provides deterministic cleanup (`destroyAppEvents()`).
// 3. `eventsInitialized` guard prevents duplicate listener registration.

let appEventController = null;
let eventsInitialized = false;
let lastViewportWidth = window.innerWidth;
let scrollRafId = null;

function syncInitialHeaderSearchUI() {
    if (isMobileSearch()) {
        if (headerSearchWrapper) headerSearchWrapper.classList.add("hidden");
        if (headerSearchClose) headerSearchClose.classList.add("hidden");
    } else {
        if (headerSearchWrapper) {
            headerSearchWrapper.classList.remove("hidden");
            headerSearchWrapper.classList.add("md:block");
        }
    }
}

// --------------------------------------
// Unified Global Handlers (Single Ownership)
// --------------------------------------
function handleGlobalKeydown(e) {
    if (e.key !== "Escape") return;

    closeMobileMenu();
    hideFilterDrawer();

    if (shareMenu && !shareMenu.classList.contains("hidden")) {
        shareMenu.classList.add("hidden");
    }

    if (
        isMobileSearch() &&
        headerSearchWrapper &&
        !headerSearchWrapper.classList.contains("hidden")
    ) {
        hideHeaderSearchUI();
    }
}

function handleGlobalClick(e) {
    // 1. Mobile Header Search Outside-Click Guard
    if (
        isMobileSearch() &&
        headerSearchWrapper &&
        !headerSearchWrapper.classList.contains("hidden")
    ) {
        const insideSearch = headerSearchWrapper.contains(e.target);
        const clickSearchBtn = headerSearchBtn && headerSearchBtn.contains(e.target);
        if (!insideSearch && !clickSearchBtn) {
            hideHeaderSearchUI();
        }
    }

    // 2. Share Menu Outside-Click Guard
    if (
        shareMenu &&
        !shareMenu.classList.contains("hidden") &&
        !shareMenu.contains(e.target) &&
        !e.target.closest(".shareBtn")
    ) {
        shareMenu.classList.add("hidden");
    }
}

function handleGlobalResize() {
    const currentWidth = window.innerWidth;

    // Ignore height-only resize (e.g., mobile virtual keyboard open/close)
    if (currentWidth === lastViewportWidth) return;
    lastViewportWidth = currentWidth;

    if (currentWidth >= 1024) {
        closeMobileMenu();
        hideFilterDrawer();
    }

    if (currentWidth >= 768) {
        if (headerSearchWrapper) {
            headerSearchWrapper.classList.remove("hidden");
            headerSearchWrapper.classList.add("md:flex");
        }
        if (headerSearchBtn) headerSearchBtn.classList.remove("hidden");
        if (headerSearchClose) headerSearchClose.classList.add("hidden");
    } else {
        if (headerSearchWrapper) {
            headerSearchWrapper.classList.add("hidden");
            headerSearchWrapper.classList.remove("md:flex");
        }
        if (headerSearchBtn) headerSearchBtn.classList.remove("hidden");
        if (headerSearchClose) headerSearchClose.classList.add("hidden");
    }
}
function handleGlobalScroll() {
    if (!scrollProgress || scrollRafId !== null) return;

    scrollRafId = window.requestAnimationFrame(() => {
        const totalHeight =
            document.documentElement.scrollHeight - window.innerHeight;
        const progress =
            totalHeight > 0 ? (window.scrollY / totalHeight) * 100 : 0;

        scrollProgress.style.width = progress + "%";
        scrollRafId = null;
    });
}

// --------------------------------------
// Lifecycle Cleanup & Safe Binding
// --------------------------------------
function destroyAppEvents() {
    if (scrollRafId !== null) {
        window.cancelAnimationFrame(scrollRafId);
        scrollRafId = null;
    }
    if (appEventController) {
        appEventController.abort();
        appEventController = null;
    }
    eventsInitialized = false;
}



function setupAppEvents() {
    if (eventsInitialized) return;
    eventsInitialized = true;

    appEventController = new AbortController();
    const { signal } = appEventController;

    // 1. Global Document & Window Listeners (Single Ownership)
    document.addEventListener("keydown", handleGlobalKeydown, { signal });
    document.addEventListener("click", handleGlobalClick, { signal });
    window.addEventListener("resize", handleGlobalResize, { passive: true, signal });
    window.addEventListener("scroll", handleGlobalScroll, { passive: true, signal });

    // 2. Theme Toggle
    if (themeBtn) {
        themeBtn.addEventListener("click", () => {
            if (html.classList.contains("dark")) {
                applyTheme("light");
            } else {
                applyTheme("dark");
            }
        }, { signal });
    }

    // 3. Mobile Menu & Filter Drawer Controls
    if (menuBtn) menuBtn.addEventListener("click", openMenu, { signal });
    if (closeMenu) closeMenu.addEventListener("click", closeMobileMenu, { signal });
    if (menuOverlay) menuOverlay.addEventListener("click", closeMobileMenu, { signal });

    if (openFilterDrawer) openFilterDrawer.addEventListener("click", showFilterDrawer, { signal });
    if (closeFilterDrawer) closeFilterDrawer.addEventListener("click", hideFilterDrawer, { signal });
    if (filterOverlay) filterOverlay.addEventListener("click", hideFilterDrawer, { signal });

    // 4. Search Inputs & Actions
    if (jobSearch) {
        jobSearch.addEventListener("input", () => handleSearchInput("job"), { signal });
    }

    const executeImmediateHeaderSearch = () => {
        handleSearchInput("header");
        clearTimeout(debounceTimer);
        debounceTimer = null;
        applySearchFilters();
        saveAppState();
    };

    if (headerSearch) {
        headerSearch.addEventListener("input", () => handleSearchInput("header"), { signal });
        headerSearch.addEventListener("keydown", (e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            executeImmediateHeaderSearch();
        }, { signal });
    }

    if (headerSearchBtn) {
        headerSearchBtn.addEventListener("click", (e) => {
            if (isMobileSearch()) {
                e.stopPropagation();
                openHeaderSearch();
                return;
            }
            if (headerSearch) headerSearch.focus();
            executeImmediateHeaderSearch();
        }, { signal });
    }

    if (headerSearchClose) {
        headerSearchClose.addEventListener("click", (e) => {
            e.stopPropagation();
            hideHeaderSearchUI();
            clearSearch();
        }, { signal });
    }

    if (heroSearchBtn) {
        heroSearchBtn.addEventListener("click", (e) => {
            e.preventDefault();
                        AppState.filters.heroCategory = normalizeFilterValue("heroCategory", heroCategory?.value);
            AppState.filters.heroState = normalizeFilterValue("heroState", heroState?.value);

            AppState.currentPage = 1;
            saveAppState();
            syncStateToInputs();
            applySearchFilters();
        }, { signal });
    }

    // 5. Desktop, Mobile & Empty-State Filters
    if (applyFilters) {
        applyFilters.addEventListener("click", (e) => {
            e.preventDefault();
            updateAppStateFromFilters("desktop");
            syncStateToInputs();
            applySearchFilters();
        }, { signal });
    }

    if (mobileApplyFilters) {
        mobileApplyFilters.addEventListener("click", (e) => {
            e.preventDefault();
            updateAppStateFromFilters("mobile");
            syncStateToInputs();
            applySearchFilters();
            hideFilterDrawer();
        }, { signal });
    }

    if (resetFilters) {
        resetFilters.addEventListener("click", () => resetAllFilters("desktop"), { signal });
    }

    if (mobileResetFilters) {
        mobileResetFilters.addEventListener("click", () => resetAllFilters("mobile"), { signal });
    }

    if (emptyResetBtn) {
        emptyResetBtn.addEventListener("click", () => resetAllFilters("all"), { signal });
    }

    // 6. Sort & Pagination
    if (sortJobs) {
        sortJobs.addEventListener("change", () => {
            AppState.sortBy = normalizeSortValue(sortJobs.value);
            AppState.currentPage = 1;
            saveAppState();
            applySearchFilters();
        }, { signal });
    }

    if (prevPageBtn) prevPageBtn.addEventListener("click", goToPreviousPage, { signal });
    if (nextPageBtn) nextPageBtn.addEventListener("click", goToNextPage, { signal });

    // 7. Share Menu Controls
    if (shareWhatsapp) {
        shareWhatsapp.addEventListener("click", () => {
            if (!currentShareData) return;
            window.open("https://wa.me/?text=" + encodeURIComponent(currentShareData.shareText), "_blank", "noopener,noreferrer");
        }, { signal });
    }

    if (shareTelegram) {
        shareTelegram.addEventListener("click", () => {
            if (!currentShareData) return;
            const telegramUrl =
                "https://t.me/share/url?url=" +
                encodeURIComponent(currentShareData.jobUrl) +
                "&text=" +
                encodeURIComponent(currentShareData.shareText);
            window.open(telegramUrl, "_blank", "noopener,noreferrer");
        }, { signal });
    }

    if (shareTwitter) {
        shareTwitter.addEventListener("click", () => {
            if (!currentShareData) return;
            const twitterUrl =
                "https://x.com/intent/post?text=" +
                encodeURIComponent(currentShareData.shareText) +
                "&url=" +
                encodeURIComponent(currentShareData.jobUrl);
            window.open(twitterUrl, "_blank", "noopener,noreferrer");
        }, { signal });
    }

    if (shareCopy) {
        shareCopy.addEventListener("click", async () => {
            if (!currentShareData) return;
            const jobUrl = currentShareData.jobUrl;
            if (navigator.clipboard) {
                try {
                    await navigator.clipboard.writeText(jobUrl);
                    alert("✅ Link Copied!");
                } catch (error) {
                    console.warn("[Learn2Exam] Copy Failed:", error);
                    prompt("Copy this Link:", jobUrl);
                }
            } else {
                prompt("Copy this Link:", jobUrl);
            }
        }, { signal });
    }

    if (shareMenuClose) {
        shareMenuClose.addEventListener("click", () => shareMenu?.classList.add("hidden"), { signal });
    }

    if (shareMenuOverlay) {
        shareMenuOverlay.addEventListener("click", () => shareMenu?.classList.add("hidden"), { signal });
    }
    
    
    // 1B. Persistence Lifecycle Flush Listeners (F-30 Owned)
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") flushAppState();
    }, { signal });
    window.addEventListener("pagehide", flushAppState, { signal });
    window.addEventListener("beforeunload", flushAppState, { signal });

    // 1C. System Theme Change Listener (F-27 + F-30 Owned)
    if (typeof window.matchMedia === "function") {
        const systemDarkQuery = window.matchMedia("(prefers-color-scheme: dark)");
        const handleSystemThemeChange = (e) => {
            if (getStoredTheme() === null) {
                applyTheme(e.matches ? "dark" : "light", { persist: false });
            }
        };
        if (typeof systemDarkQuery.addEventListener === "function") {
            systemDarkQuery.addEventListener("change", handleSystemThemeChange, { signal });
        }
    }

  
  
    // 8. Delegated Dynamic Job Card Actions (Bookmark & Share — F-30 Owned)
    if (jobList) {
        jobList.addEventListener("click", (e) => {
            const bookmarkBtn = e.target.closest(".bookmarkBtn");
            if (bookmarkBtn) {
                const jobId = bookmarkBtn.dataset.jobId;
                if (jobId) toggleBookmark(jobId);
                return;
            }

            const shareBtn = e.target.closest(".shareBtn");
            if (shareBtn) {
                const jobId = shareBtn.dataset.jobId;
                if (!jobId) return;

                currentShareData = generateShareData(jobId);
                if (!currentShareData) return;

                if (navigator.share) {
                    navigator.share({
                        title: currentShareData.title,
                        text: currentShareData.shareText,
                        url: currentShareData.jobUrl
                    }).catch((error) => {
                        if (error.name !== "AbortError") {
                            console.warn("[Learn2Exam] Native Share Failed:", error);
                        }
                    });
                } else if (shareMenu) {
                    shareMenu.classList.remove("hidden");
                }
            }
        }, { signal }
        
        
        );
    }
    window.addEventListener("error", handleGlobalRuntimeError, { signal });
    window.addEventListener("unhandledrejection", handleGlobalUnhandledRejection, { signal });

  
    
}


// ======================================
// 23. GLOBAL UNEXPECTED-ERROR BOUNDARY (F-31 HARDENED)
// ======================================
let hasShownFatalErrorUI = false;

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



function handleGlobalRuntimeError(event) {
    console.error("[Learn2Exam] Global Runtime Error Captured:", event?.error || event?.message);

    // Show user-facing recovery UI only if main job list is empty/broken
    if (!hasShownFatalErrorUI && (!jobList || jobList.children.length === 0)) {
        hasShownFatalErrorUI = true;
        showUserFacingErrorUI({
            title: "Unexpected Application Error",
            message: "We encountered a technical issue loading the job board. Please reload the page."
        });
    }
}

function handleGlobalUnhandledRejection(event) {
    console.error("[Learn2Exam] Unhandled Promise Rejection Captured:", event?.reason);

    if (!hasShownFatalErrorUI && (!jobList || jobList.children.length === 0)) {
        hasShownFatalErrorUI = true;
        showUserFacingErrorUI({
            title: "Data Processing Interrupted",
            message: "An unexpected background error occurred. Please reload the page to try again."
        });
    }
}





function bootstrapStaticUIAndEvents() {
    syncInitialHeaderSearchUI();
    setupAppEvents();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrapStaticUIAndEvents, { once: true });
} else {
    bootstrapStaticUIAndEvents();
}



     
     
    
  
