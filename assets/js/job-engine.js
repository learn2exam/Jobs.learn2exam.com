// ======================================
// JOB ENGINE (Pure Data, Filter, Sort & Pagination Engine)
// ======================================

// ======================================
// F-10 — ALLOWED FILTER VALUES CONTRACT
// ======================================
const ALLOWED_FILTER_VALUES = Object.freeze({
    heroCategory: Object.freeze(["", "Latest Jobs", "Admit Card", "Results", "Answer Key", "Syllabus", "Exam Calendar", "Scholarships"]),
    heroState: Object.freeze([
        "", "All India", "Andhra Pradesh", "Assam", "Bihar", "Chandigarh",
        "Chhattisgarh", "Delhi", "Gujarat", "Haryana", "Himachal Pradesh",
        "Jharkhand", "Kerala", "Madhya Pradesh", "Maharashtra", "Odisha",
        "Punjab", "Rajasthan", "Tamil Nadu", "Telangana", "Uttar Pradesh",
        "Uttarakhand", "West Bengal"
    ]),
    category: Object.freeze(["", "Latest Jobs", "Admit Card", "Results", "Answer Key", "Syllabus", "Exam Calendar", "Scholarships"]),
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
// URL SANITIZATION HELPER (HTTP/HTTPS ONLY)
// ======================================
function sanitizeUrl(url) {
    if (typeof url !== "string") return "";
    const trimmed = url.trim();
    if (!trimmed) return "";

    try {
        const parsed = new URL(trimmed, window.location.origin);
        if (parsed.protocol === "https:" || parsed.protocol === "http:") {
            return parsed.href;
        }
    } catch (e) {
        // Invalid URL format
    }
    return "";
}

// ======================================
// F-07 — INDIVIDUAL JOB FIELD VALIDATION
// ======================================
function validateAndNormalizeJobs(rawList) {
    const validCategories = ["Latest Jobs", "Admit Card", "Results", "Answer Key", "Syllabus", "Exam Calendar", "Scholarships"];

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
const isToday = rawLastDate.toLowerCase() === "today";
const parsedDateObj = isToday ? null : parseJobDate(rawLastDate);
const isValidLastDate = isToday || parsedDateObj !== null;


            const cleanTitle = item.title.trim();
            const cleanDept = String(item.department || "General").trim() || "General";
            const cleanQual = String(item.qualification || "Not Specified").trim() || "Not Specified";

                        return {
                ...item,
                id: String(item.id).trim(),
                title: cleanTitle,
                department: cleanDept,
                qualification: cleanQual,
                category: safeCategory,
                state: String(item.state || "All India").trim() || "All India",
                jobtype: String(item.jobtype || "Permanent").trim() || "Permanent",
                status: String(item.status || "Active").trim() || "Active",
                posts: safePosts,
                salary: safeSalary,
                lastdate: isValidLastDate ? rawLastDate : "",
                applyUrl: sanitizeUrl(item.applyUrl),
                notificationUrl: sanitizeUrl(item.notificationUrl),
                officialWebsite: sanitizeUrl(item.officialWebsite),
                _searchIndex: `${cleanTitle} ${cleanDept} ${cleanQual}`.toLowerCase(),
                _salaryNum: safeSalary,
                _lastDateMs: parsedDateObj ? parsedDateObj.getTime() : null,
                _isToday: isToday
            };

        });
}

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

    const minSalary = salVal ? parseSalary(salVal) : 0;

        let todayMs = null;
    if (dateVal) {
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        todayMs = todayStart.getTime();
    }


    return jobs.filter((job) => {
        if (keyword) {
            const haystack =
                job._searchIndex ||
                `${job.title} ${job.department} ${job.qualification}`.toLowerCase();

            if (!haystack.includes(keyword)) {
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

        // F-12 + E6-2.2 — Fast Pre-computed Salary Check
        if (minSalary > 0) {
            const jobSalary =
                typeof job._salaryNum === "number"
                    ? job._salaryNum
                    : parseSalary(job.salary);
            if (jobSalary < minSalary) return false;
        }

        // F-11 + E6-2.2 — Fast Pre-computed Date Check
        if (dateVal) {
            if (job._isToday) {
                if (dateVal !== "Today") return false;
            } else {
                const jobDateMs =
                    typeof job._lastDateMs === "number"
                        ? job._lastDateMs
                        : (() => {
                              const parsed = parseJobDate(String(job.lastdate || "").trim());
                              return parsed ? parsed.getTime() : null;
                          })();

                if (jobDateMs === null) return false;

                const diffDays = Math.round((jobDateMs - todayMs) / 86400000);

                if (dateVal === "Today" && diffDays !== 0) return false;
                if (dateVal === "This Week" && (diffDays < 0 || diffDays > 7)) return false;
                if (dateVal === "This Month" && (diffDays < 0 || diffDays > 30)) return false;
            }
        }

        return true;
    });
}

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
// 17. JOB SORTING (F-13, F-14, F-15, E6-2.3 HARDENED)
// ======================================
function sortJobsList(jobs, sortVal) {
    if (!Array.isArray(jobs)) return [];

    const safeSortVal = normalizeSortValue(sortVal);
    const sortedJobs = [...jobs];

    // Helper: Predictable fallback tie-breaker by latest ID
    const compareByLatestId = (a, b) =>
        parseSafeNumber(b?.id) - parseSafeNumber(a?.id);

    // Helper: Fast pre-computed salary getter
    const getJobSalary = (job) =>
        typeof job?._salaryNum === "number"
            ? job._salaryNum
            : parseSalary(job?.salary);

    if (safeSortVal === "salary") {
        sortedJobs.sort((a, b) => {
            const diff = getJobSalary(b) - getJobSalary(a);
            return diff !== 0 ? diff : compareByLatestId(a, b);
        });

    } else if (safeSortVal === "salaryLow") {
        sortedJobs.sort((a, b) => {
            const salA = getJobSalary(a);
            const salB = getJobSalary(b);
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

        const getSortableTimestamp = (job) => {
            if (!job || typeof job !== "object") return Number.POSITIVE_INFINITY;
            if (job._isToday) return todayMs;
            if (typeof job._lastDateMs === "number") return job._lastDateMs;

            const rawDate = job.lastdate;
            if (typeof rawDate !== "string") return Number.POSITIVE_INFINITY;
            const cleaned = rawDate.trim();
            if (!cleaned) return Number.POSITIVE_INFINITY;
            if (cleaned.toLowerCase() === "today") return todayMs;

            const parsedDate = parseJobDate(cleaned);
            return parsedDate ? parsedDate.getTime() : Number.POSITIVE_INFINITY;
        };

        sortedJobs.sort((a, b) => {
            const timeA = getSortableTimestamp(a);
            const timeB = getSortableTimestamp(b);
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
// 21. PAGINATION ENGINE (Pure Slice Helper)
// ======================================
function getPaginatedItems(items, page, perPage) {
    if (!Array.isArray(items) || items.length === 0) return [];

    const safePerPage =
    Number.isInteger(perPage) && perPage >= 1 ? perPage : 10;


    const totalPages = Math.max(1, Math.ceil(items.length / safePerPage));

    const safePage = Number.isInteger(page)
        ? Math.min(Math.max(1, page), totalPages)
        : 1;

    const start = (safePage - 1) * safePerPage;
    const end = start + safePerPage;

    return items.slice(start, end);
}
