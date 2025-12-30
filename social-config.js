/* =====================================================
   ARTN LABS – STATIC SOCIAL MEDIA CONFIG (FINAL)
   Safe for file:// and https
===================================================== */

// ================= CONFIG OBJECT =================
const SOCIAL_CONFIG = {

    /* -------- SOCIAL LINKS -------- */
    social: {
        instagram: "https://instagram.com/artnlabs",
        youtube: "https://youtube.com/@artnlabs",
        twitter: "https://twitter.com/artnlabs",
        linkedin: "https://linkedin.com/company/artnlabs",
        facebook: "https://facebook.com/artnlabs",
        github: "https://github.com/artnlabs",
        whatsapp: "https://wa.me/7324980654",
        email: "support@artnlabs.shop"
    },

    /* -------- ABOUT PAGE VIDEO -------- */
    aboutVideo: "https://www.youtube.com/embed/vfPHWtuLRmU",

    /* -------- COMPANY INFO -------- */
    company: {
        name: "ARTN LABS",
        founder: "Ashu Kumar",
        address: "East Champaran, Bihar, India",
        phone: "+91 7324980654",
        email: "support@artnlabs.shop",
        whatsapp: "+91 7324980654"
    },

    /* -------- LEAD FORM SETTINGS -------- */
    leadForm: {
        whatsappNumber: "7324980654",
        whatsappMessage: `Hello ARTN LABS Team! 👋

I'm interested in your AI development services.

📋 My Details:
• Name: {name}
• Email: {email}
• Phone: {phone}

🎯 Project Requirements:
• Type: {project_type}
• Budget: {budget}

📝 Additional Details:
{message}

Looking forward to discussing my project.

Best regards,
{name}`,

        emailTo: "support@artnlabs.shop",
        emailSubject: "🚀 New Project Inquiry - ARTN LABS Website"
    }
};

// ================= DOM READY =================
document.addEventListener("DOMContentLoaded", () => {
    console.log("✅ ARTN LABS Social Config Initialized");

    updateSocialLinks();
    updateCompanyInfo();
    updateAboutVideo();
    initShareButtons();
});

// ================= FUNCTIONS =================

// Update all social links
function updateSocialLinks() {

    const socialMap = {
        instagram: SOCIAL_CONFIG.social.instagram,
        youtube: SOCIAL_CONFIG.social.youtube,
        twitter: SOCIAL_CONFIG.social.twitter,
        linkedin: SOCIAL_CONFIG.social.linkedin,
        facebook: SOCIAL_CONFIG.social.facebook,
        github: SOCIAL_CONFIG.social.github
    };

    Object.keys(socialMap).forEach(key => {
        document.querySelectorAll(`[data-social="${key}"], .${key}-link, #${key}-link`)
            .forEach(el => {
                el.href = socialMap[key];
                el.target = "_blank";
                el.rel = "noopener noreferrer";
            });
    });

    // WhatsApp
    document.querySelectorAll('.whatsapp-link, [data-social="whatsapp"]').forEach(el => {
        el.href = SOCIAL_CONFIG.social.whatsapp;
        el.target = "_blank";
    });

    // Email
    document.querySelectorAll('[data-social="email"], .email-link').forEach(el => {
        el.href = `mailto:${SOCIAL_CONFIG.social.email}`;
    });
}

// Update company text info
function updateCompanyInfo() {
    document.querySelectorAll('[data-company-name]')
        .forEach(el => el.textContent = SOCIAL_CONFIG.company.name);

    document.querySelectorAll('[data-founder-name]')
        .forEach(el => el.textContent = SOCIAL_CONFIG.company.founder);

    document.querySelectorAll('[data-company-address]')
        .forEach(el => el.textContent = SOCIAL_CONFIG.company.address);

    document.querySelectorAll('[data-company-phone]')
        .forEach(el => el.textContent = SOCIAL_CONFIG.company.phone);
}

// Update About page video
function updateAboutVideo() {
    const iframe = document.getElementById("about-video-frame");
    if (iframe) {
        iframe.src = SOCIAL_CONFIG.aboutVideo;
        iframe.allow =
            "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
        iframe.allowFullscreen = true;
    }
}

// ================= SHARE BUTTONS (SAFE) =================
function initShareButtons() {

    // Twitter
    document.querySelectorAll('[data-share="twitter"]').forEach(btn => {
        btn.onclick = e => {
            e.preventDefault();
            openPopup(
                `https://twitter.com/intent/tweet?text=${encodeURIComponent(document.title)}&url=${encodeURIComponent(location.href)}`
            );
        };
    });

    // Facebook
    document.querySelectorAll('[data-share="facebook"]').forEach(btn => {
        btn.onclick = e => {
            e.preventDefault();
            openPopup(
                `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(location.href)}`
            );
        };
    });

    // LinkedIn
    document.querySelectorAll('[data-share="linkedin"]').forEach(btn => {
        btn.onclick = e => {
            e.preventDefault();
            openPopup(
                `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(location.href)}`
            );
        };
    });

    // Copy Link (NO DOMException)
    document.querySelectorAll('[data-share="copy"]').forEach(btn => {
        btn.onclick = e => {
            e.preventDefault();
            copyText(location.href);
        };
    });
}

// ================= HELPERS =================
function openPopup(url) {
    window.open(url, "_blank", "width=600,height=450");
}

function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text)
            .then(() => alert("✅ Link copied!"))
            .catch(() => fallbackCopy(text));
    } else {
        fallbackCopy(text);
    }
}

function fallbackCopy(text) {
    const input = document.createElement("input");
    input.value = text;
    document.body.appendChild(input);
    input.select();
    document.execCommand("copy");
    document.body.removeChild(input);
    alert("✅ Link copied!");
}

// ================= GLOBAL EXPORT =================
window.SOCIAL_CONFIG = SOCIAL_CONFIG;

if (typeof module !== "undefined") {
    module.exports = SOCIAL_CONFIG;
}