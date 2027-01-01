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
// 8B. BOOKMARK PERSISTENCE & ACTIONS
// ======================================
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
    const bookmarkSet = new Set(bookmarkedJobs);

    bookmarkButtons.forEach((button) => {
        const jobId = String(button.dataset.jobId || "").trim();
        if (!jobId) return;

        const icon = button.querySelector("i");
        if (!icon) return;

        if (bookmarkSet.has(jobId)) {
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
