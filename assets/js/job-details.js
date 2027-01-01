// ======================================
// JOB DETAILS MODULE
// ======================================

let allJobs = [];
let activeJob = null;

function formatSalaryINR(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return "Not Specified";
    return "₹" + amount.toLocaleString("en-IN");
}

function formatNumberINR(num) {
    if (!Number.isFinite(num) || num <= 0) return "Not Specified";
    return num.toLocaleString("en-IN");
}

function setText(id, value) {
    const el = getElement(id);
    if (el) el.textContent = value;
}
// ======================================
// SECURITY HELPERS (DOM + URL SAFETY)
// ======================================
function sanitizeUrl(rawUrl) {
    try {
        const parsed = new URL(String(rawUrl || "").trim());
        if (parsed.protocol === "http:" || parsed.protocol === "https:") {
            return parsed.href;
        }
        return "";
    } catch {
        return "";
    }
}


function renderSafeListOrParagraph(container, data, fallback = "") {
    if (!container) return false;
    container.innerHTML = "";

    if (!data || (Array.isArray(data) && data.length === 0)) {
        if (fallback) {
            const p = document.createElement("p");
            p.textContent = String(fallback);
            container.appendChild(p);
        }
        return false;
    }

    if (Array.isArray(data)) {
        const ul = document.createElement("ul");
        ul.className = "list-disc pl-5 space-y-1";
        data.forEach(item => {
            const li = document.createElement("li");
            li.textContent = String(item);
            ul.appendChild(li);
        });
        container.appendChild(ul);
    } else {
        const p = document.createElement("p");
        p.textContent = String(data);
        container.appendChild(p);
    }
    return true;
}

function showDetailsError(title, message) {
    const loading = getElement("detailsLoading");
    const content = getElement("jobDetailsContent");
    const errorBox = getElement("detailsError");

    if (loading) loading.classList.add("hidden");
    if (content) content.classList.add("hidden");
    if (errorBox) errorBox.classList.remove("hidden");

    setText("detailsErrorTitle", title);
    setText("detailsErrorMessage", message);
}

function syncDetailBookmarkButton(jobId) {
    const btn = getElement("detailBookmarkBtn");
    const textEl = getElement("detailBookmarkText");
    if (!btn) return;

    btn.dataset.jobId = String(jobId);
    updateBookmarkIcons();

    if (textEl) {
        const isSaved = Array.isArray(bookmarkedJobs) && bookmarkedJobs.includes(String(jobId));
        textEl.textContent = isSaved ? "Saved in Bookmarks" : "Save Job";
    }
}

function renderOverviewTable(job) {
    const tbody = getElement("jobDetailsTableBody");
    if (!tbody) return;

    tbody.innerHTML = "";

    const rows = [
        ["Job Title", job.title],
        ["Department", job.department],
        ["Category", job.category],
        ["Total Posts", formatNumberINR(job.posts)],
        ["Qualification", job.qualification],
        ["Location / State", job.state],
        ["Job Type", job.jobtype],
        ["Estimated Salary", formatSalaryINR(job.salary)],
        ["Last Date", job.lastdate || "Not Specified"],
        ["Status", job.status]
    ];

    const fragment = document.createDocumentFragment();

    rows.forEach(([label, value]) => {
        const tr = document.createElement("tr");

        const th = document.createElement("th");
        th.scope = "row";
        th.className = "py-3 pr-4 font-semibold text-slate-600 dark:text-slate-400 w-2/5";
        th.textContent = label;

        const td = document.createElement("td");
        td.className = "py-3 text-slate-900 dark:text-white font-medium";
        td.textContent = String(value);

        tr.append(th, td);
        fragment.appendChild(tr);
    });

    tbody.appendChild(fragment);
}

function renderJobDetails(job) {
    activeJob = job;

    // Update page title & breadcrumbs
    document.title = `${job.title} - Learn2Exam`;
    setText("breadcrumbCategory", job.category);
    setText("breadcrumbTitle", job.title);

    // Header Card
    setText("jobStatus", job.status);
    setText("jobCategory", job.category);
    setText("jobTypeBadge", job.jobtype);
    setText("jobTitle", job.title);
    setText("jobDepartment", job.department);

    // Key Highlights
    setText("jobPosts", formatNumberINR(job.posts));
    setText("jobQualification", job.qualification);
    setText("jobSalary", formatSalaryINR(job.salary));
    setText("jobState", job.state);
    setText("jobType", job.jobtype);
    setText("jobLastDate", job.lastdate || "Not Specified");

    // Sticky Summary
    setText("summaryDept", job.department);
    setText("summaryPosts", formatNumberINR(job.posts));
    setText("summaryLastDate", job.lastdate || "Not Specified");
    setText("summaryStatus", job.status);

    // Overview Table
    renderOverviewTable(job);
    
           // --- नए V2 सेक्शंस (बस यही हिस्सा जोड़ना है) ---

    // 1. Quick Overview Highlights
    const overviewEl = getElement("job-overview-content");
if (overviewEl) {
    renderSafeListOrParagraph(overviewEl, job.overview);
}


    // 2. Important Dates
    const datesEl = getElement("job-dates-list");
const datesSec = getElement("section-dates");
if (datesEl && datesSec) {
    datesEl.innerHTML = "";
    const dates = job.importantDates;
    if (dates && typeof dates === "object" && Object.keys(dates).length) {
        datesSec.classList.remove("hidden");
        const items = Array.isArray(dates)
            ? dates.map(d => [d.label || d.title || "Date", d.date || d.value || "-"])
            : Object.entries(dates);

        const fragment = document.createDocumentFragment();
        items.forEach(([label, val]) => {
            const row = document.createElement("div");
            row.className = "flex justify-between py-2.5 gap-4";

            const labelSpan = document.createElement("span");
            labelSpan.className = "font-medium text-gray-700 dark:text-gray-300";
            labelSpan.textContent = String(label);

            const valSpan = document.createElement("span");
            valSpan.className = "text-gray-900 dark:text-white font-semibold text-right";
            valSpan.textContent = String(val);

            row.append(labelSpan, valSpan);
            fragment.appendChild(row);
        });
        datesEl.appendChild(fragment);
    } else {
        datesSec.classList.add("hidden");
    }
}


    // 3. Eligibility (Qualification & Age Limit)
    const eligSec = getElement("section-eligibility");
const qualEl = getElement("job-qualification-content");
const ageEl = getElement("job-age-content");
if (eligSec) {
    const elig = job.eligibility || {};
    const qualText = elig.qualification || job.qualification || "";
    const ageText = elig.ageLimit || elig.age || "";
    renderSafeListOrParagraph(qualEl, qualText, "Not Specified");
    renderSafeListOrParagraph(ageEl, ageText, "Not Specified");
    eligSec.classList.toggle("hidden", !qualText && !ageText);
}


    // 4. Vacancy Details Table
    const vacSec = getElement("section-vacancy");
const vacBody = getElement("vacancy-table-body");
if (vacSec && vacBody) {
    vacBody.innerHTML = "";
    if (Array.isArray(job.vacancyDetails) && job.vacancyDetails.length) {
        vacSec.classList.remove("hidden");
        const fragment = document.createDocumentFragment();
        job.vacancyDetails.forEach(v => {
            const tr = document.createElement("tr");

            const td1 = document.createElement("td");
            td1.className = "px-4 py-2.5 border border-gray-200 dark:border-gray-700";
            td1.textContent = String(v.post || v.category || v.name || "-");

            const td2 = document.createElement("td");
            td2.className = "px-4 py-2.5 border border-gray-200 dark:border-gray-700 font-semibold";
            td2.textContent = String(v.vacancies || v.count || v.posts || "-");

            tr.append(td1, td2);
            fragment.appendChild(tr);
        });
        vacBody.appendChild(fragment);
    } else {
        vacSec.classList.add("hidden");
    }
}


    // 5. Selection & Application Process
    const selSec = getElement("section-selection");
if (selSec) {
    const sel = job.selection || {};
    const renderBlock = (elId, blockId, data) => {
        const el = getElement(elId);
        const blk = getElement(blockId);
        if (!el || !blk) return false;
        const hasContent = renderSafeListOrParagraph(el, data);
        blk.classList.toggle("hidden", !hasContent);
        return hasContent;
    };
    const has1 = renderBlock("job-selection-content", "block-selection-process", sel.process || sel.stages);
    const has2 = renderBlock("job-fee-content", "block-application-fee", sel.fee || sel.applicationFee);
    const has3 = renderBlock("job-how-to-apply-content", "block-how-to-apply", sel.howToApply);
    const has4 = renderBlock("job-documents-content", "block-documents", sel.documents);
    selSec.classList.toggle("hidden", !(has1 || has2 || has3 || has4));
}


    // 6. Important Links
    const linksSec = getElement("section-links");
const linksEl = getElement("job-links-list");
if (linksSec && linksEl) {
    linksEl.innerHTML = "";
    const links = job.links;
    if (links && typeof links === "object" && Object.keys(links).length) {
        const items = Array.isArray(links)
            ? links.map(l => [l.label || l.title || "Link", l.url || l.href])
            : Object.entries(links);

        const fragment = document.createDocumentFragment();
        let validCount = 0;
        items.forEach(([label, url]) => {
            const safeUrl = sanitizeUrl(url);
            if (!safeUrl) return;
            validCount++;

            const a = document.createElement("a");
            a.href = safeUrl;
            a.target = "_blank";
            a.rel = "noopener noreferrer";
            a.className = "flex items-center justify-between px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-blue-50 dark:hover:bg-gray-700 transition font-medium text-blue-600 dark:text-blue-400";

            const labelSpan = document.createElement("span");
            labelSpan.textContent = String(label);

            const arrowSpan = document.createElement("span");
            arrowSpan.textContent = "→";

            a.append(labelSpan, arrowSpan);
            fragment.appendChild(a);
        });

        linksEl.appendChild(fragment);
        linksSec.classList.toggle("hidden", validCount === 0);
    } else {
        linksSec.classList.add("hidden");
    }
}


    // 7. Job Description & Role
    const descSec = getElement("section-description");
const descEl = getElement("job-description-content");
if (descSec && descEl) {
    descEl.innerHTML = "";
    if (job.description) {
        descSec.classList.remove("hidden");
        const paragraphs = Array.isArray(job.description) ? job.description : [job.description];
        paragraphs.forEach(text => {
            const p = document.createElement("p");
            p.textContent = String(text);
            descEl.appendChild(p);
        });
    } else {
        descSec.classList.add("hidden");
    }
}


    // 8. FAQs
    const faqSec = getElement("section-faqs");
const faqEl = getElement("job-faqs-list");
if (faqSec && faqEl) {
    faqEl.innerHTML = "";
    if (Array.isArray(job.faqs) && job.faqs.length) {
        faqSec.classList.remove("hidden");
        const fragment = document.createDocumentFragment();
        job.faqs.forEach(f => {
            const card = document.createElement("div");
            card.className = "p-3.5 rounded-lg bg-gray-50 dark:bg-gray-700/40";

            const q = document.createElement("p");
            q.className = "font-semibold text-gray-900 dark:text-white mb-1";
            q.textContent = String(f.question || f.q || "");

            const a = document.createElement("p");
            a.className = "text-gray-700 dark:text-gray-300";
            a.textContent = String(f.answer || f.a || "");

            card.append(q, a);
            fragment.appendChild(card);
        });
        faqEl.appendChild(fragment);
    } else {
        faqSec.classList.add("hidden");
    }
}


    // 9. Sidebar & Mobile Sticky Apply Button Sync
    const sidebarApply = getElement("sidebar-apply-btn");
    const mobileApply = getElement("mobile-apply-btn");
    const safeApplyUrl = sanitizeUrl(job.applyUrl);
    if (safeApplyUrl) {
        if (sidebarApply) sidebarApply.href = safeApplyUrl;
        if (mobileApply) mobileApply.href = safeApplyUrl;
    }

    // --- नए V2 सेक्शंस यहाँ समाप्त ---


    const applyBtn = getElement("detailApplyBtn");
    if (applyBtn) {
        if (safeApplyUrl) {
            applyBtn.href = safeApplyUrl;
            applyBtn.classList.remove("opacity-60", "pointer-events-none");
            applyBtn.removeAttribute("aria-disabled");
        } else {
            applyBtn.href = "#";
            applyBtn.classList.add("opacity-60", "pointer-events-none");
            applyBtn.setAttribute("aria-disabled", "true");
            applyBtn.innerHTML = `<i class="fa-solid fa-clock"></i><span>Link Coming Soon</span>`;
        }
    }



    // Bookmark & Share Buttons
    syncDetailBookmarkButton(job.id);
    const shareBtn = getElement("detailShareBtn");
    if (shareBtn) shareBtn.dataset.jobId = String(job.id);

    // Toggle visibility
    const loading = getElement("detailsLoading");
    const content = getElement("jobDetailsContent");
    if (loading) loading.classList.add("hidden");
    if (content) content.classList.remove("hidden");
}

function bindDetailEvents() {
    const bookmarkBtn = getElement("detailBookmarkBtn");
    if (bookmarkBtn) {
        bookmarkBtn.addEventListener("click", () => {
            if (!activeJob) return;
            toggleBookmark(activeJob.id);
            syncDetailBookmarkButton(activeJob.id);
        });
    }

    const shareBtn = getElement("detailShareBtn");
    const shareMenu = getElement("shareMenu");
    if (shareBtn) {
        shareBtn.addEventListener("click", () => {
            if (!activeJob) return;
            currentShareData = generateShareData(activeJob.id);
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
        });
    }
    // Share Popup Controls
}

function initJobDetailsPage() {
    bindDetailEvents();

    const params = new URLSearchParams(window.location.search);
    const requestedId = String(params.get("id") || "").trim();

    if (!requestedId) {
        showDetailsError("Invalid Job Link", "No job ID was provided in the URL.");
        return;
    }

    fetch("assets/data/jobs.json")
        .then((response) => {
            if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
            return response.json();
        })
        .then((data) => {
            if (!Array.isArray(data)) throw new Error("Invalid jobs data format");

            allJobs = validateAndNormalizeJobs(data);
            loadBookmarks();

            const matchedJob = allJobs.find((job) => String(job.id) === requestedId);
            if (!matchedJob) {
                showDetailsError("Job Not Found", "This job listing may have expired or been removed.");
                return;
            }

            renderJobDetails(matchedJob);
        })
        .catch((error) => {
            console.error("[Learn2Exam] Job Details Fetch Failed:", error);
            showDetailsError("Unable to Load Job", "Please refresh the page and try again.");
        });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initJobDetailsPage, { once: true });
} else {
    initJobDetailsPage();
}
