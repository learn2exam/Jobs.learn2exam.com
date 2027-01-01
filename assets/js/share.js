// ======================================
// SHARE MODULE
// ======================================

// --------------------------------------
// Share State
// --------------------------------------
let currentShareData = null;

function generateShareData(jobId) {

    const job = allJobs.find(item => String(item.id) === String(jobId));

    if (!job) return null;

    const jobUrl =
    `${window.location.origin}/job-details.html?id=${encodeURIComponent(String(job.id ?? ""))}`;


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




// --------------------------------------
// Central Share Menu Controls (Single Ownership)
// --------------------------------------
let shareMenuEventsInitialized = false;

function setupShareMenuEvents() {
    if (shareMenuEventsInitialized) return;
    shareMenuEventsInitialized = true;

    const shareMenu = document.getElementById("shareMenu");
    const shareWhatsapp = document.getElementById("shareWhatsapp");
    const shareTelegram = document.getElementById("shareTelegram");
    const shareTwitter = document.getElementById("shareTwitter");
    const shareCopy = document.getElementById("shareCopy");
    const shareMenuClose = document.getElementById("shareMenuClose");
    const shareMenuOverlay = document.getElementById("shareMenuOverlay");

    if (shareWhatsapp) {
        shareWhatsapp.addEventListener("click", () => {
            if (!currentShareData) return;
            window.open(
                "https://wa.me/?text=" + encodeURIComponent(currentShareData.shareText),
                "_blank",
                "noopener,noreferrer"
            );
        });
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
        });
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
        });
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
        });
    }

    if (shareMenuClose) {
        shareMenuClose.addEventListener("click", () => shareMenu?.classList.add("hidden"));
    }

    if (shareMenuOverlay) {
        shareMenuOverlay.addEventListener("click", () => shareMenu?.classList.add("hidden"));
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupShareMenuEvents, { once: true });
} else {
    setupShareMenuEvents();
}
