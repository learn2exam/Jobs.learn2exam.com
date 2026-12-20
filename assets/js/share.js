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
