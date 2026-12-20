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
