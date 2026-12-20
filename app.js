

  
  
  // ======================================
// E2-1 — GLOBAL DOM & DEPENDENCY SAFETY
// ======================================



// --------------------------------------
// Safe DOM Getter
// --------------------------------------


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

const pageNumbersContainer = getElement("pageNumbers");

const jobCount             = getElement("jobCount");
  
  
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
// LOCAL STORAGE MANAGER
// ======================================



  
  


   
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
// E7-1 — HTML ESCAPE HELPER (XSS SAFETY)
// ======================================
function escapeHTML(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}



  
  // ======================================
// E2-2D — JOB CARD RENDERER
// ======================================
  function renderJobCard(job) {
    const card = document.createElement("article");

    card.className =
        "job-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 sm:p-5 lg:p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden";

    const safeId = escapeHTML(job.id);
    const encodedId = encodeURIComponent(String(job.id ?? ""));
    const safeStatus = escapeHTML(job.status);
    const safeTitle = escapeHTML(job.title);
    const safeDepartment = escapeHTML(job.department);
    const safeQualification = escapeHTML(job.qualification);
    const safePosts = escapeHTML(job.posts);
    const safeState = escapeHTML(job.state);
    const safeLastDate = escapeHTML(job.lastdate);

    card.dataset.id = String(job.id ?? "");

    card.innerHTML = `
        <div class="flex flex-col md:flex-row md:items-start md:justify-between gap-5">
            <div class="flex gap-4">
                <div class="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-blue-100 dark:bg-slate-800 flex items-center justify-center text-blue-600 text-2xl">
                    <i class="fa-solid fa-building-columns"></i>
                </div>

                <div>
                    <div class="flex flex-wrap gap-2 mb-2">
                        <span class="px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold">
                            ${safeStatus}
                        </span>

                        <span class="px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-semibold">
                            Last Date Soon
                        </span>
                    </div>

                    <h3 class="text-lg sm:text-xl font-bold text-slate-800 dark:text-white">
                        ${safeTitle}
                    </h3>

                    <p class="mt-1 text-slate-500 dark:text-slate-400">
                        ${safeDepartment}
                    </p>
                </div>
            </div>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">

            <div>
                <p class="text-xs text-slate-500">Qualification</p>
                <h4 class="mt-1 font-semibold">
                    ${safeQualification}
                </h4>
            </div>

            <div>
                <p class="text-xs text-slate-500">Total Posts</p>
                <h4 class="mt-1 font-semibold">
                    ${safePosts}
                </h4>
            </div>

            <div>
                <p class="text-xs text-slate-500">Location</p>
                <h4 class="mt-1 font-semibold">
                    ${safeState}
                </h4>
            </div>

            <div>
                <p class="text-xs text-slate-500">Last Date</p>
                <h4 class="mt-1 font-semibold text-red-600">
                    ${safeLastDate}
                </h4>
            </div>

        </div>

        <div class="mt-6 pt-5 border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">

            <div class="flex flex-wrap gap-2">
                <span class="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-sm">
                    ${safeDepartment}
                </span>

                <span class="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-sm">
                    ${safeQualification}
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

            <a href="job-details.html?id=${encodedId}"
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
                data-job-id="${safeId}"
                type="button"
                aria-label="Bookmark Job"
                class="bookmarkBtn w-full sm:w-11 h-11 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-yellow-100 dark:hover:bg-slate-800 transition">

                <i class="fa-regular fa-bookmark"></i>

            </button>

            <button
                data-job-id="${safeId}"
                type="button"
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



     
     
    
  
