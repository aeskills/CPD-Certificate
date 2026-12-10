/**
 * CPD Certificate Generation Portal
 * Static web application for generating personalised CPD certificates.
 */

// ============================================================================
// GOOGLE APPS SCRIPT WEB APP ENDPOINT
// Deploy google-apps-script/Code.gs as a Web App and paste the /exec URL here.
// ============================================================================
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbz0f0q9CD6a1noT1-AqhsnRTzk4sf5MUjIxV5QG4cfKjrwEsQDzZNV_VBmTJqN-MsLa3A/exec";

// ============================================================================
// CERTIFICATE LAYOUT CONFIGURATION
// All coordinates are in design pixels (1109 x 794 px).
// Fine-tune positions, font sizes and constraints here.
// ============================================================================
const CERT_LAYOUT = {
  width: 1109,
  height: 794,
  topic: {
    centerX: 554,
    topY: 268,
    bottomY: 326,
    maxWidth: 880,
    fontSize: 21,
    lineHeight: 27,
    fontFamily: "'Poppins', sans-serif",
    fontWeight: 600,
    color: "#1a1a1a"
  },
  name: {
    centerX: 554,
    topY: 418,
    underlineY: 497,
    baselineY: 486,
    maxWidth: 520, // Template underline spans x=279 to 811
    fontSize: 52,
    fontFamily: "'Great Vibes', 'Allura', cursive",
    color: "#1a1a1a"
  },
  school: {
    centerX: 554,
    topY: 505,
    bottomY: 540,
    maxWidth: 820,
    fontSize: 20,
    fontFamily: "Arial, Helvetica, sans-serif",
    color: "#1a1a1a"
  },
  datetime: {
    centerX: 818,
    topY: 661,
    height: 133,
    labelFontSize: 19,
    fontSize: 25,
    fontFamily: "'Poppins', 'Inter', Arial, sans-serif",
    fontWeight: 700,
    color: "#ffffff"
  },
  rewardBadge: {
    leftX: 20,
    topY: 661,
    width: 176,
    height: 133,
    fontFamily: "'Inter', 'Poppins', Arial, sans-serif",
    brandFontSize: 21.5,
    subFontSize: 21.5,
    adobeColor: "#ffffff",
    expressColor: "#0d0d0d"
  }
};

// ============================================================================
// CPD SERIES & MODULES CONFIGURATION
// Add the Tutorial and Sample Remixable Template URLs for each module below.
// Leaving a URL empty ("") keeps the button in preview mode with a friendly toast.
// ============================================================================
const CPD_SERIES_META = {
  1: {
    label: "Series 1",
    subtitle: "Foundational Digital Creativity & Classroom Practice"
  },
  2: {
    label: "Series 2",
    subtitle: "Creative Thinking, AI-Enabled Pedagogies & SEL 2.0"
  }
};

const CPD_VISUAL_ICONS = {
  globe: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>`,
  calendar: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"></path></svg>`,
  heart: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`,
  sparkles: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3z"></path></svg>`,
  layers: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>`
};

const CPD_MODULES = [
  {
    id: "s1-cpd1",
    index: 1,
    series: 1,
    cpdNumber: 1,
    badge: "SERIES 1 • CPD 1",
    shortLabel: "Series 1 CPD 1",
    prefixLabel: "SERIES 1 CPD 1",
    fileTag: "S1_CPD1",
    shieldLabel: "CPD-1",
    duration: "1.5 Hours",
    title: "NEP 2020 and SDGs in Practice: A Digital Creativity–Driven Approach for Schools",
    certHeaderLine: "1.5 Hours | NEP 2020 and SDGs in Practice: A Digital Creativity–Driven Approach for Schools",
    certDescriptionHtml:
      "for successfully completing <strong>Chapter 1 of the Adobe Creative Educator (towards Level A), a 1.5 hour</strong> continuous professional development session on digital creativity and classroom integration using Adobe Express. This certificate acknowledges the educator's commitment to creative teaching and student empowerment, alignment with NEP 2020 and the UN Sustainable Development Goals (SDG)",
    skills: ["NEP 2020", "SDGs Integration", "Digital Creativity", "Experiential Learning"],
    tutorialUrl: "https://www.youtube.com/watch?v=y7da9oY5HbE",
    templateUrl: "https://new.express.adobe.com/publishedV2/urn:aaid:sc:AP:eb507fbf-d1a6-5063-afce-eeff1aa3eb6f?sdid=C4SZ2FYJ&pageId=b557e255-8d2b-4275-80a2-057b3b285f71&category=search"
  },
  {
    id: "s1-cpd2",
    index: 2,
    series: 1,
    cpdNumber: 2,
    badge: "SERIES 1 • CPD 2",
    shortLabel: "Series 1 CPD 2",
    prefixLabel: "SERIES 1 CPD 2",
    fileTag: "S1_CPD2",
    shieldLabel: "CPD-2",
    duration: "1 Hour",
    title: "Classroom Planning & Organization Skills",
    certHeaderLine: "1 Hour | Classroom Planning & Organization Skills",
    certDescriptionHtml:
      "for successfully completing <strong>Chapter 2 of the Adobe Creative Educator, a 1 hour</strong> continuous professional development session on digital creativity and classroom integration using Adobe Express. This certificate acknowledges the educator's commitment to creative teaching and student empowerment, alignment with NEP 2020 and the UN Sustainable Development Goals (SDG)",
    skills: ["Lesson Planning", "Class Calendars", "Visual Organization", "Teacher Productivity"],
    tutorialUrl: "https://www.youtube.com/watch?v=G6rC8XW4WS8",
    templateUrl: "https://new.express.adobe.com/publishedV2/urn:aaid:sc:AP:577fc490-bd51-5a5f-896a-85c6bf4726ea?sdid=C4SZ2FYJ&pageId=10796d88-4e16-4aae-a423-49d8a83ee8c3&category=search"
  },
  {
    id: "s1-cpd3",
    index: 3,
    series: 1,
    cpdNumber: 3,
    badge: "SERIES 1 • CPD 3",
    shortLabel: "Series 1 CPD 3",
    prefixLabel: "SERIES 1 CPD 3",
    fileTag: "S1_CPD3",
    shieldLabel: "CPD-3",
    duration: "1.5 Hour",
    title: "Building Socio-Emotional Learning",
    certHeaderLine: "1.5 Hour | Building Socio-Emotional Learning (SEL) Skills in the Classroom",
    certDescriptionHtml:
      "for successfully completing <strong>Chapter 3 of the Adobe Creative Educator, a 1.5 hour</strong> continuous professional development session on digital creativity and classroom integration using Adobe Express. This certificate acknowledges the educator's commitment to creative teaching and student empowerment, alignment with NEP 2020 and the UN Sustainable Development Goals (SDG)",
    skills: ["Socio-Emotional Learning", "Empathy & Wellbeing", "Mindful Classrooms", "Creative Expression"],
    tutorialUrl: "https://www.youtube.com/watch?v=jW019UIr0Is",
    templateUrl: "https://new.express.adobe.com/webpage/cKgfko4ZtrsGh/remix"
  },
  {
    id: "s2-cpd1",
    index: 4,
    series: 2,
    cpdNumber: 1,
    badge: "SERIES 2 • CPD 1",
    shortLabel: "Series 2 CPD 1",
    prefixLabel: "SERIES 2 CPD 1",
    fileTag: "S2_CPD1",
    shieldLabel: "CPD-1",
    duration: "2.0 Hours",
    title: "Leveraging Creative Thinking and AI-Enabled Pedagogies to Enhance Classroom Learning Outcomes",
    certHeaderLine: "2.0 Hours | Leveraging Creative Thinking and AI-Enabled Pedagogies to Enhance Classroom Learning Outcomes",
    certDescriptionHtml:
      "for successfully completing the professional development session focused on strengthening classroom engagement through creative thinking, storytelling as pedagogy, experiential learning, and the meaningful integration of Artificial Intelligence in education. Participants explored practical strategies to design engaging, student-centered learning experiences using Adobe Express for Education.",
    skills: ["Creative Thinking", "AI-Enabled Pedagogy", "Learning Outcomes", "Generative AI"],
    tutorialUrl: "https://www.youtube.com/watch?v=QX0z6FVFdQo",
    templateUrl: "https://new.express.adobe.com/publishedV2/urn:aaid:sc:AP:5a2b36a8-5865-530a-ac68-33ab96e690c1?sdid=C4SZ2FYJ&pageId=74e22e8b-5d6b-44f2-a5f8-e4056a3314ba&category=search"
  },
  {
    id: "s2-cpd2",
    index: 5,
    series: 2,
    cpdNumber: 2,
    badge: "SERIES 2 • CPD 2",
    shortLabel: "Series 2 CPD 2",
    prefixLabel: "SERIES 2 CPD 2",
    fileTag: "S2_CPD2",
    shieldLabel: "CPD-2",
    duration: "2.0 Hours",
    title: "Socio-Emotional Learning 2.0: Deepening Impact with Digital Creativity & AI",
    certHeaderLine: "2.0 Hours | Socio-Emotional Learning 2.0: Deepening Impact with Digital Creativity & AI",
    certDescriptionHtml:
      "for successfully completing the professional development session focused on integrating socio-emotional learning with digital creativity and artificial intelligence to foster empathetic, inclusive, and emotionally safe classrooms. Participants explored practical strategies to strengthen student well-being, collaboration, self-expression, and responsible decision-making using Adobe Express for Education.",
    skills: ["SEL 2.0", "Digital Wellness", "Digital Creativity & AI", "Student Agency"],
    tutorialUrl: "https://www.youtube.com/watch?v=yo18LrVT1jk",
    templateUrl: "https://new.express.adobe.com/publishedV2/urn:aaid:sc:AP:4d6b39cc-f800-5eac-bd10-725b49a2c0f4?bloomOrigin=comicstrip&pageId=f866c426-ffb1-4817-af8e-dde6ca510d9a&category=search"
  },
  {
    id: "s2-cpd3",
    index: 6,
    series: 2,
    cpdNumber: 3,
    badge: "SERIES 2 • CPD 3",
    shortLabel: "Series 2 CPD 3",
    prefixLabel: "SERIES 2 CPD 3",
    fileTag: "S2_CPD3",
    shieldLabel: "CPD-3",
    duration: "2.0 Hours",
    title: "AI Foundations for Teachers — Responsible and Creative Use of Generative AI with Adobe Express",
    certHeaderLine: "2.0 Hours | AI Foundations for Teachers — Responsible and Creative Use of Generative AI with Adobe Express",
    certDescriptionHtml:
      "for successfully completing <strong>Chapter 3 of the Adobe Creative Educator (Series 2), a 2.0 hour</strong> continuous professional development session on AI foundations and the responsible, creative use of generative AI using Adobe Express. This certificate acknowledges the educator's commitment to creative teaching and student empowerment, alignment with NEP 2020 and the UN Sustainable Development Goals (SDG)",
    skills: ["AI Foundations", "Responsible AI", "Generative AI", "Student Spaces"],
    tutorialUrl: "",
    thumbnailUrl: "assets/s2_cpd3_thumbnail.svg",
    templateUrl: "https://acrobat.adobe.com/studentspaces/home",
    templateBtnLabel: "Open Student Spaces Template",
    linkLabel: "Student Spaces Link",
    linkPlaceholder: "https://acrobat.adobe.com/...",
    allowedLinkPrefixes: ["https://acrobat.adobe.com/"],
    invalidLinkMessage: "Not a valid Adobe Acrobat link (must start with https://acrobat.adobe.com/)"
  }
];

// Topics list derived from CPD_MODULES for the certificate form dropdown
const TOPICS = CPD_MODULES.map((m) => m.title);

// Grade options for multi-select (matching official CPD form groups)
const GRADES = [
  "Balvatika / Grade 1 / Grade 2",
  "Grades 3–5",
  "Grades 6–8",
  "Grades 9–10",
  "Grades 11–12"
];

// DOM Elements
const viewGuide = document.getElementById("view-guide");
const viewPreview = document.getElementById("view-preview");
const previewTitle = document.getElementById("preview-title");
const previewTitleHighlight = document.getElementById("preview-title-highlight");
const previewDesc = document.getElementById("preview-desc");
const certificatesPreviewList = document.getElementById("certificates-preview-list");
const btnDownloadAllPdf = document.getElementById("btn-download-all-pdf");
const btnDownloadAllLabel = document.getElementById("btn-download-all-label");
const downloadAllStatus = document.getElementById("download-all-status");

// Guide & Navigation Elements
const navHomeBtn = document.getElementById("nav-home-btn");
const cpdSeriesContainer = document.getElementById("cpd-series-container");
const portalToast = document.getElementById("portal-toast");
const btnGetCertificate = document.getElementById("btn-get-certificate");
const certReadyPill = document.getElementById("cert-ready-pill");
const certReadyText = document.getElementById("cert-ready-text");

// Educator Details & Optional Footer Inputs
const inputName = document.getElementById("name");
const inputSchool = document.getElementById("school");
const inputEmail = document.getElementById("email");
const inputContact = document.getElementById("contact");
const inputConsent = document.getElementById("consent");
const inputFeedback = document.getElementById("feedback");
const gradesList = document.getElementById("grades-list");
const gradesAll = document.getElementById("grades-all");

// Back / Edit Action
const btnEdit = document.getElementById("btn-edit");

// Share Modal Elements
const shareModal = document.getElementById("share-modal");
const modalTitle = document.getElementById("modal-title");
const modalSubtitle = document.getElementById("modal-subtitle");
const modalPlatformIcon = document.getElementById("modal-platform-icon");
const modalClose = document.getElementById("modal-close");
const modalCertThumb = document.getElementById("modal-cert-thumb");
const modalAttachmentHeading = document.getElementById("modal-attachment-heading");
const modalAttachmentDesc = document.getElementById("modal-attachment-desc");
const modalStepInstruction = document.getElementById("modal-step-instruction");
const modalPlatformBannerText = document.getElementById("modal-platform-banner-text");
const modalTipPill = document.getElementById("modal-tip-pill");
const shareCaptionText = document.getElementById("share-caption-text");
const btnRegenCaption = document.getElementById("btn-regen-caption");
const btnCopyImage = document.getElementById("btn-copy-image");
const btnCopyImageText = document.getElementById("btn-copy-image-text");
const btnCopyCaption = document.getElementById("btn-copy-caption");
const btnCopyText = document.getElementById("btn-copy-text");
const btnModalAction = document.getElementById("btn-modal-action");
const btnModalActionLabel = document.getElementById("btn-modal-action-label");
let currentSharePlatform = null;
let activeShareCert = null;

// Cached certificate canvas & blob for fast synchronous sharing
let cachedCertCanvas = null;
let cachedCertBlob = null;
let cachedCertDataUrl = null;

// Multi-certificate state & live clock
let earnedCertificates = [];
const submittedModuleLinks = {};
let lastLoggedSignature = "";
const loggedDownloadedModules = new Set();
let liveClockInterval = null;
let toastTimer = null;

// ============================================================================
// GOOGLE SHEETS LOGGING (APPS SCRIPT WEB APP)
// ============================================================================
function postToGoogleSheet(payload) {
  const endpoint = (GOOGLE_SCRIPT_URL || "").trim();
  if (!endpoint) return;

  try {
    // Use text/plain + no-cors to avoid CORS preflight blocks with Google Apps Script
    fetch(endpoint, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      keepalive: true
    }).catch((err) => {
      console.warn("Google Sheet sync error:", err);
    });
  } catch (err) {
    console.warn("Google Sheet sync error:", err);
  }
}

function sendSubmissionToGoogleSheet(payload) {
  const endpoint = (GOOGLE_SCRIPT_URL || "").trim();
  if (!endpoint) return;

  // Avoid duplicate rows if the teacher clicks Get Certificate again without changes
  const signature = JSON.stringify(payload);
  if (signature === lastLoggedSignature) return;
  lastLoggedSignature = signature;
  loggedDownloadedModules.clear();

  postToGoogleSheet({
    action: "submit",
    certificateDownloaded: false,
    downloadedCpds: [],
    ...payload
  });
}

/**
 * Records which exact CPD certificate(s) the teacher downloaded and marks
 * Certificate Downloaded = YES (Green) in Google Sheets.
 */
function notifyCertificatesDownloaded(certList) {
  const endpoint = (GOOGLE_SCRIPT_URL || "").trim();
  if (!endpoint) return;

  const list = Array.isArray(certList) ? certList : certList ? [certList] : [];
  const newlyDownloaded = list.filter((c) => c && c.moduleId && !loggedDownloadedModules.has(c.moduleId));
  if (newlyDownloaded.length === 0) return;

  newlyDownloaded.forEach((c) => loggedDownloadedModules.add(c.moduleId));
  const ref = newlyDownloaded[0];

  postToGoogleSheet({
    action: "downloaded",
    name: ref.name,
    email: ref.email,
    contact: ref.contact || "",
    downloadedCpds: newlyDownloaded.map((c) => c.mod.prefixLabel)
  });
}

// ============================================================================
// TOAST HELPER
// ============================================================================
function showToast(message, durationMs = 3200) {
  if (!portalToast) return;
  portalToast.textContent = message;
  portalToast.hidden = false;
  if (toastTimer) {
    clearTimeout(toastTimer);
  }
  toastTimer = setTimeout(() => {
    portalToast.hidden = true;
  }, durationMs);
}

// ============================================================================
// RENDER 2-COLUMN GOA-STYLE CPD SECTION CARDS WITH CLICKABLE YOUTUBE THUMBNAIL
// ============================================================================
function getYouTubeVideoId(url) {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.replace(/^\/+/, "").split("/")[0] || "";
    }
    const v = parsed.searchParams.get("v");
    if (v) return v;
    const match = parsed.pathname.match(/\/(?:embed|shorts)\/([a-zA-Z0-9_-]{6,})/);
    return match ? match[1] : "";
  } catch (e) {
    return "";
  }
}

function buildTemplateButton(mod) {
  const hasUrl = Boolean(mod.templateUrl && mod.templateUrl.trim() && mod.templateUrl.trim() !== "#");
  const el = document.createElement("a");
  el.className = "btn-template-highlight";
  el.href = hasUrl ? mod.templateUrl.trim() : "#";
  if (hasUrl) {
    el.target = "_blank";
    el.rel = "noopener noreferrer";
  }

  el.innerHTML = `
    <span class="template-btn-icon" aria-hidden="true">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="3"></rect>
        <path d="M3 9h18"></path>
        <path d="M9 21V9"></path>
      </svg>
    </span>
    <span class="template-btn-label">${mod.templateBtnLabel || "Open Sample Remixable Template"}</span>
    <svg class="template-btn-arrow" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <line x1="7" y1="17" x2="17" y2="7"></line>
      <polyline points="7 7 17 7 17 17"></polyline>
    </svg>
  `;

  if (!hasUrl) {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      showToast(`Sample Remixable Template link for ${mod.shortLabel} will be added soon.`);
    });
  }

  return el;
}

function buildTutorialThumbPanel(mod) {
  const hasUrl = Boolean(mod.tutorialUrl && mod.tutorialUrl.trim() && mod.tutorialUrl.trim() !== "#");
  const ytId = getYouTubeVideoId(mod.tutorialUrl);
  const customThumb = mod.thumbnailUrl ? mod.thumbnailUrl.trim() : "";
  const maxResThumb = ytId ? `https://img.youtube.com/vi/${ytId}/maxresdefault.jpg` : "";
  const hqThumb = ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : "";
  const thumbSrc = maxResThumb || customThumb;

  const panel = document.createElement("a");
  panel.className = "cpd-tutorial-panel";
  panel.href = hasUrl ? mod.tutorialUrl.trim() : "#";
  if (hasUrl) {
    panel.target = "_blank";
    panel.rel = "noopener noreferrer";
  }
  panel.setAttribute("aria-label", `Watch ${mod.shortLabel} video tutorial on YouTube`);

  panel.innerHTML = `
    <div class="cpd-tutorial-panel-head">
      <span class="tutorial-pill">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <polygon points="6 4 20 12 6 20 6 4"></polygon>
        </svg>
        <span>Video Tutorial</span>
      </span>
      <span class="tutorial-duration-pill">${mod.duration}</span>
    </div>

    <div class="cpd-yt-thumb-wrap${!thumbSrc ? " is-coming-soon" : ""}">
      ${
        thumbSrc
          ? `<img class="cpd-yt-thumb-img" src="${thumbSrc}" alt="${mod.shortLabel} video tutorial thumbnail" loading="lazy" />`
          : `<div class="cpd-yt-thumb-fallback" aria-label="${mod.shortLabel} tutorial video thumbnail">
              <span class="cpd-yt-fallback-badge">${mod.badge}</span>
              <span class="cpd-yt-fallback-title">${mod.title}</span>
              <span class="cpd-yt-fallback-sub">Tutorial Video Coming Soon</span>
            </div>`
      }
      <div class="cpd-yt-thumb-scrim" aria-hidden="true"></div>
      <span class="cpd-yt-play-btn" aria-hidden="true">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
          <polygon points="7 4 21 12 7 20 7 4"></polygon>
        </svg>
      </span>
      <span class="cpd-yt-corner-tag" aria-hidden="true">${ytId ? "YouTube &#8599;" : "Coming Soon"}</span>
    </div>

    <div class="cpd-tutorial-cta-bar">
      <span class="cpd-tutorial-cta-left">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <polygon points="6 4 20 12 6 20 6 4"></polygon>
        </svg>
        <span>${hasUrl ? "Watch Video Tutorial" : "Tutorial Video Coming Soon"}</span>
      </span>
      <svg class="cpd-tutorial-cta-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="7" y1="17" x2="17" y2="7"></line>
        <polyline points="7 7 17 7 17 17"></polyline>
      </svg>
    </div>
  `;

  // Clean fallback if a YouTube video does not have maxresdefault (120px placeholder check or load error)
  const imgEl = panel.querySelector(".cpd-yt-thumb-img");
  if (imgEl && hqThumb) {
    imgEl.addEventListener("error", () => {
      if (imgEl.src !== hqThumb) {
        imgEl.src = hqThumb;
      }
    });
    imgEl.addEventListener("load", () => {
      if (imgEl.naturalWidth <= 120 && imgEl.src !== hqThumb) {
        imgEl.src = hqThumb;
      }
    });
  }

  if (!hasUrl) {
    panel.addEventListener("click", (e) => {
      e.preventDefault();
      showToast(`Video Tutorial link for ${mod.shortLabel} will be added soon.`);
    });
  }

  return panel;
}

function renderCpdModules() {
  if (!cpdSeriesContainer) return;
  cpdSeriesContainer.innerHTML = "";

  CPD_MODULES.forEach((mod) => {
    const card = document.createElement("article");
    card.className = "card dc-card dc-card--accent-top cpd-section-card";
    card.dataset.moduleId = mod.id;
    card.dataset.series = String(mod.series);

    const twoCol = document.createElement("div");
    twoCol.className = "cpd-two-col";

    // ===== LEFT SIDE: Title, Skills in Focus, Highlighted Template Button & Link Submission =====
    const leftCol = document.createElement("div");
    leftCol.className = "cpd-card-left";

    // 1. Header Row: Circular gradient number badge + highlighted title + Series & Status pills
    const headRow = document.createElement("div");
    headRow.className = "cpd-section-head";

    const headLeft = document.createElement("div");
    headLeft.className = "cpd-section-head-left";
    headLeft.innerHTML = `
      <span class="dc-circle-badge" aria-hidden="true">${mod.index}</span>
      <h3 class="cpd-section-title">
        <span class="cpd-prefix-hl">${mod.prefixLabel} :</span> ${mod.title}
      </h3>
    `;

    const headBadges = document.createElement("div");
    headBadges.className = "cpd-head-badges";

    const seriesTag = document.createElement("span");
    seriesTag.className = `series-tag series-tag--${mod.series}`;
    seriesTag.textContent = mod.badge;

    const statusEl = document.createElement("span");
    statusEl.className = "cpd-status-pill";
    statusEl.id = `status-${mod.id}`;
    statusEl.hidden = !submittedModuleLinks[mod.id];
    statusEl.innerHTML = `
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
      <span>Link Submitted</span>
    `;

    headBadges.appendChild(seriesTag);
    headBadges.appendChild(statusEl);
    headRow.appendChild(headLeft);
    headRow.appendChild(headBadges);
    leftCol.appendChild(headRow);

    // 2. Skills in Focus Row
    const skillsRow = document.createElement("div");
    skillsRow.className = "skills-row";
    skillsRow.innerHTML = `<span class="skills-label">Skills in focus:</span>`;
    mod.skills.forEach((skill) => {
      const pill = document.createElement("span");
      pill.className = "skill-pill";
      pill.textContent = skill;
      skillsRow.appendChild(pill);
    });
    leftCol.appendChild(skillsRow);

    // 3. Highlighted Template CTA Button
    const ctaRow = document.createElement("div");
    ctaRow.className = "cpd-cta-row";
    ctaRow.appendChild(buildTemplateButton(mod));
    leftCol.appendChild(ctaRow);

    // 4. Shareable Link Paste & Submit Box (on the Left side)
    const submitForm = document.createElement("form");
    submitForm.className = "cpd-submit-box";
    submitForm.noValidate = true;

    const labelEl = document.createElement("label");
    labelEl.className = "cpd-submit-label";
    labelEl.htmlFor = `link-${mod.id}`;
    labelEl.innerHTML = `
      <span class="cpd-submit-label-icon" aria-hidden="true">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
        </svg>
      </span>
      <span>Paste Your ${mod.shortLabel} ${mod.linkLabel || "Adobe Express Link"} <span class="optional">(Paste if completed)</span></span>
    `;

    const rowEl = document.createElement("div");
    rowEl.className = "cpd-link-row";

    const inputEl = document.createElement("input");
    inputEl.type = "url";
    inputEl.id = `link-${mod.id}`;
    inputEl.className = "input cpd-link-input";
    inputEl.inputMode = "url";
    inputEl.placeholder = mod.linkPlaceholder || "https://new.express.adobe.com/... or https://go.adobe.com/...";
    inputEl.value = submittedModuleLinks[mod.id] || "";
    inputEl.setAttribute("aria-describedby", `error-${mod.id}`);

    const submitBtn = document.createElement("button");
    submitBtn.type = "submit";
    submitBtn.className = "btn-submit-red";
    submitBtn.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M22 2L11 13"></path>
        <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
      </svg>
      <span>Submit</span>
    `;

    const errorEl = document.createElement("p");
    errorEl.id = `error-${mod.id}`;
    errorEl.className = "error";
    errorEl.setAttribute("role", "alert");
    errorEl.setAttribute("aria-live", "polite");

    inputEl.addEventListener("input", () => {
      submitForm.classList.remove("is-invalid");
      errorEl.textContent = "";
      if (!inputEl.value.trim() && submittedModuleLinks[mod.id]) {
        delete submittedModuleLinks[mod.id];
        statusEl.hidden = true;
        updateCertReadyBanner();
      }
    });

    submitForm.addEventListener("submit", (e) => {
      e.preventDefault();
      handleModuleLinkSubmit(mod, inputEl, submitForm, errorEl, statusEl);
    });

    rowEl.appendChild(inputEl);
    rowEl.appendChild(submitBtn);
    submitForm.appendChild(labelEl);
    submitForm.appendChild(rowEl);
    submitForm.appendChild(errorEl);
    leftCol.appendChild(submitForm);

    // ===== RIGHT SIDE: Clickable YouTube Video Tutorial Thumbnail Section =====
    const rightCol = document.createElement("div");
    rightCol.className = "cpd-card-right";
    rightCol.appendChild(buildTutorialThumbPanel(mod));

    twoCol.appendChild(leftCol);
    twoCol.appendChild(rightCol);
    card.appendChild(twoCol);
    cpdSeriesContainer.appendChild(card);
  });
}

function updateCertReadyBanner() {
  if (!certReadyPill || !certReadyText) return;

  const submittedMods = CPD_MODULES.filter((m) => Boolean(submittedModuleLinks[m.id]));
  if (submittedMods.length === 0) {
    certReadyPill.classList.remove("is-ready");
    certReadyText.textContent = "Paste & submit your Adobe Express link in any CPD session above";
    return;
  }

  certReadyPill.classList.add("is-ready");
  const labelList = submittedMods.map((m) => m.prefixLabel).join(", ");
  certReadyText.textContent =
    submittedMods.length === 1
      ? `1 Certificate Ready: ${labelList}`
      : `${submittedMods.length} Certificates Ready: ${labelList}`;
}

function handleModuleLinkSubmit(mod, inputEl, submitForm, errorEl, statusEl) {
  const val = inputEl.value.trim();
  inputEl.value = val;

  // Validate the Adobe Express activity link inside this CPD card
  if (!val) {
    delete submittedModuleLinks[mod.id];
    if (statusEl) statusEl.hidden = true;
    updateCertReadyBanner();
    submitForm.classList.add("is-invalid");
    errorEl.textContent = `Please paste your ${mod.shortLabel} Adobe link.`;
    inputEl.focus();
    return;
  }

  if (!isValidModuleLink(mod, val)) {
    delete submittedModuleLinks[mod.id];
    if (statusEl) statusEl.hidden = true;
    updateCertReadyBanner();
    submitForm.classList.add("is-invalid");
    errorEl.textContent = mod.invalidLinkMessage || "Not a valid Adobe link";
    inputEl.focus();
    return;
  }

  submitForm.classList.remove("is-invalid");
  errorEl.textContent = "";

  // Record submission, mark this CPD card submitted & update the Get Certificate banner
  submittedModuleLinks[mod.id] = val;
  if (statusEl) {
    statusEl.hidden = false;
  }
  updateCertReadyBanner();

  showToast(`✓ ${mod.shortLabel} link saved! Add more CPDs or click "Get Certificate" below.`);
}

function handleGetCertificateClick() {
  // 1. Scan all CPD inputs in order: empty inputs are completely optional;
  //    any non-empty input must match that module's allowed Adobe link prefix
  const readyModules = [];
  for (const mod of CPD_MODULES) {
    const inputEl = document.getElementById(`link-${mod.id}`);
    if (!inputEl) continue;
    const val = inputEl.value.trim();
    inputEl.value = val;

    const submitForm = inputEl.closest("form");
    const errorEl = document.getElementById(`error-${mod.id}`);
    const statusEl = document.getElementById(`status-${mod.id}`);

    if (!val) {
      delete submittedModuleLinks[mod.id];
      if (submitForm) submitForm.classList.remove("is-invalid");
      if (errorEl) errorEl.textContent = "";
      if (statusEl) statusEl.hidden = true;
      continue;
    }

    if (!isValidModuleLink(mod, val)) {
      delete submittedModuleLinks[mod.id];
      if (statusEl) statusEl.hidden = true;
      if (submitForm) submitForm.classList.add("is-invalid");
      const errMsg = mod.invalidLinkMessage || "Not a valid Adobe link";
      if (errorEl) errorEl.textContent = errMsg;
      inputEl.scrollIntoView({ behavior: "smooth", block: "center" });
      inputEl.focus({ preventScroll: true });
      updateCertReadyBanner();
      showToast(`${errMsg} in ${mod.shortLabel}.`);
      return;
    }

    if (submitForm) submitForm.classList.remove("is-invalid");
    if (errorEl) errorEl.textContent = "";
    submittedModuleLinks[mod.id] = val;
    if (statusEl) statusEl.hidden = false;
    readyModules.push({ mod, link: val });
  }

  updateCertReadyBanner();

  // 2. Ensure at least one CPD activity link has been provided
  if (readyModules.length === 0) {
    const firstMod = CPD_MODULES[0];
    const firstInput = document.getElementById(`link-${firstMod.id}`);
    const firstError = document.getElementById(`error-${firstMod.id}`);
    const firstForm = firstInput ? firstInput.closest("form") : null;
    if (firstForm) firstForm.classList.add("is-invalid");
    if (firstError) {
      firstError.textContent = "Please paste at least one valid Adobe link in a CPD session.";
    }
    if (firstInput) {
      firstInput.scrollIntoView({ behavior: "smooth", block: "center" });
      firstInput.focus({ preventScroll: true });
    }
    showToast("Please paste at least one valid Adobe link in any CPD session first.");
    return;
  }

  // 3. Trim & validate Teacher Details + required Feedback
  inputName.value = inputName.value.trim();
  inputSchool.value = inputSchool.value.trim();
  inputEmail.value = inputEmail.value.trim();
  if (inputContact) {
    inputContact.value = inputContact.value.trim();
  }
  if (inputFeedback) {
    inputFeedback.value = inputFeedback.value.trim();
  }

  if (!validateEducatorDetails()) {
    showToast("Please complete your Teacher Details above before generating your certificate.");
    return;
  }

  if (!validateField("feedback")) {
    if (inputFeedback) {
      inputFeedback.scrollIntoView({ behavior: "smooth", block: "center" });
      inputFeedback.focus({ preventScroll: true });
    }
    showToast("Please share your feedback before generating your certificate.");
    return;
  }

  // 4. Build one personalised certificate record for EVERY completed CPD session
  const teacherName = inputName.value;
  const teacherSchool = inputSchool.value;
  const teacherGrades = getSelectedGrades();
  const teacherEmail = inputEmail.value;
  const teacherContact = inputContact ? inputContact.value : "";
  const teacherFeedback = inputFeedback ? inputFeedback.value.trim() : "";

  earnedCertificates = readyModules.map(({ mod, link }) => ({
    moduleId: mod.id,
    mod,
    name: teacherName,
    topic: mod.title,
    certHeaderLine: mod.certHeaderLine,
    certDescriptionHtml: mod.certDescriptionHtml,
    shieldLabel: mod.shieldLabel,
    duration: mod.duration,
    school: teacherSchool,
    grades: teacherGrades,
    email: teacherEmail,
    contact: teacherContact,
    adobe: link,
    feedback: teacherFeedback,
    certEl: null,
    stageEl: null,
    scalerEl: null,
    dateEl: null,
    statusEl: null
  }));

  // 5. Log teacher submission with all details to Google Sheets (non-blocking)
  const linksMap = {};
  readyModules.forEach(({ mod, link }) => {
    linksMap[mod.id] = link;
  });

  sendSubmissionToGoogleSheet({
    name: teacherName,
    school: teacherSchool,
    email: teacherEmail,
    contact: teacherContact,
    grades: teacherGrades,
    consent: Boolean(inputConsent && inputConsent.checked),
    completedCount: readyModules.length,
    completedCpds: readyModules.map(({ mod }) => mod.prefixLabel),
    links: linksMap,
    feedback: teacherFeedback,
    bestPractices: "",
    gallery: ""
  });

  renderEarnedCertificates(earnedCertificates);
  startLiveClock();
  switchView("preview");
}

// ============================================================================
// INITIALIZATION
// ============================================================================
function init() {
  // Eagerly preload Great Vibes cursive font so certificates always render consistently
  if (document.fonts && document.fonts.load) {
    document.fonts.load('400 52px "Great Vibes"').catch(() => {});
  }

  // Set current year in footer
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Render the Series 1 & Series 2 CPD module cards
  renderCpdModules();

  // Header home navigation
  if (navHomeBtn) {
    navHomeBtn.addEventListener("click", () => {
      stopLiveClock();
      switchView("guide");
    });
  }

  // Populate grades list
  GRADES.forEach((grade, idx) => {
    const label = document.createElement("label");
    label.className = "chip";

    const chk = document.createElement("input");
    chk.type = "checkbox";
    chk.name = "grades";
    chk.value = grade;
    chk.id = `grade-${idx}`;

    const span = document.createElement("span");
    span.textContent = grade;

    label.appendChild(chk);
    label.appendChild(span);
    gradesList.appendChild(label);

    chk.addEventListener("change", onGradeChange);
  });

  // Select all checkbox handler
  gradesAll.addEventListener("change", () => {
    const isChecked = gradesAll.checked;
    const checkboxes = gradesList.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach((cb) => {
      cb.checked = isChecked;
    });
    validateField("grades");
  });

  // Attach blur & change event listeners for inline validation
  inputName.addEventListener("blur", () => validateField("name"));
  inputSchool.addEventListener("blur", () => validateField("school"));
  inputEmail.addEventListener("blur", () => validateField("email"));
  if (inputContact) {
    inputContact.addEventListener("blur", () => validateField("contact"));
  }
  if (inputConsent) {
    inputConsent.addEventListener("change", () => validateField("consent"));
  }
  if (inputFeedback) {
    inputFeedback.addEventListener("blur", () => validateField("feedback"));
  }

  // Clear errors on input
  inputName.addEventListener("input", () => clearFieldError("name"));
  inputSchool.addEventListener("input", () => clearFieldError("school"));
  inputEmail.addEventListener("input", () => clearFieldError("email"));
  if (inputContact) {
    inputContact.addEventListener("input", () => clearFieldError("contact"));
  }
  if (inputFeedback) {
    inputFeedback.addEventListener("input", () => clearFieldError("feedback"));
  }

  // Final highlighted Get Certificate button at the end of the page
  if (btnGetCertificate) {
    btnGetCertificate.addEventListener("click", handleGetCertificateClick);
  }

  // Back to CPD portal / Edit details button on Preview view
  if (btnEdit) {
    btnEdit.addEventListener("click", () => {
      stopLiveClock();
      switchView("guide");
    });
  }

  // Download All Certificates (Combined PDF) button
  if (btnDownloadAllPdf) {
    btnDownloadAllPdf.addEventListener("click", downloadAllCertificatesPdf);
  }

  // Share modal events
  if (modalClose) {
    modalClose.addEventListener("click", closeShareModal);
  }
  if (shareModal) {
    shareModal.addEventListener("click", (e) => {
      if (e.target === shareModal) {
        closeShareModal();
      }
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && shareModal && !shareModal.hidden) {
      closeShareModal();
    }
  });
  if (btnRegenCaption) {
    btnRegenCaption.addEventListener("click", regenerateCurrentCaption);
  }
  if (btnCopyCaption) {
    btnCopyCaption.addEventListener("click", handleCopyModalCaption);
  }
  if (btnCopyImage) {
    btnCopyImage.addEventListener("click", handleCopyModalImage);
  }
  if (btnModalAction) {
    btnModalAction.addEventListener("click", handleModalShareAction);
  }

  // Responsive scaling for all rendered certificates
  window.addEventListener("resize", updateAllCertificateScales);
}

function onGradeChange() {
  const checkboxes = gradesList.querySelectorAll('input[type="checkbox"]');
  const allChecked = Array.from(checkboxes).every((cb) => cb.checked);
  gradesAll.checked = allChecked;
  validateField("grades");
}

// ============================================================================
// CERTIFICATE TEXT SIZING & MULTI-CERTIFICATE RENDERING
// ============================================================================

/**
 * Format date: DD-MM-YYYY (e.g. 20-11-2026)
 */
function formatCurrentDate(date = new Date()) {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
}

// Canvas for accurate offscreen text measurement
const measureCanvas = document.createElement("canvas");
const measureCtx = measureCanvas.getContext("2d");

function getTextWidth(text, font) {
  measureCtx.font = font;
  return measureCtx.measureText(text).width;
}

/**
 * Normalizes educator names to clean Title Case for cursive calligraphy rendering.
 * "Great Vibes" renders ALL-CAPS input as detached ornate swashes that look like
 * a broken/different font. Preserves intentional mixed-case words (e.g. "McDonald")
 * and single-letter or dotted initials (e.g. "S", "R.K.", "A.P.J.").
 */
function formatCertificateName(rawName) {
  const cleaned = String(rawName || "")
    .replace(/[\r\n]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return "";

  const formatSimpleWord = (word) => {
    if (!word) return word;
    const letters = word.replace(/[^A-Za-z]/g, "");
    if (!letters) return word;
    if (letters.length === 1) {
      return word.toUpperCase();
    }
    const isAllUpper = letters === letters.toUpperCase();
    const isAllLower = letters === letters.toLowerCase();
    if (!isAllUpper && !isAllLower) {
      return word;
    }
    return word.toLowerCase().replace(/[a-z]/, (ch) => ch.toUpperCase());
  };

  const formatSegment = (seg) => {
    if (!seg) return seg;
    if (seg.includes(".")) {
      const dotParts = seg.split(".");
      const nonEmpty = dotParts.filter(Boolean);
      const isInitials = nonEmpty.length > 0 && nonEmpty.every((p) => /^[A-Za-z]$/.test(p));
      if (isInitials) {
        return dotParts.map((p) => p.toUpperCase()).join(".");
      }
      return dotParts.map((p) => formatSimpleWord(p)).join(".");
    }
    return formatSimpleWord(seg);
  };

  return cleaned
    .split(" ")
    .map((token) =>
      token
        .split("-")
        .map((hypPart) =>
          hypPart
            .split("'")
            .map((apoPart) => formatSegment(apoPart))
            .join("'")
        )
        .join("-")
    )
    .join(" ");
}

function fitEducatorName(el, nameText) {
  const formattedName = formatCertificateName(nameText);
  el.textContent = formattedName;
  let size = CERT_LAYOUT.name.fontSize;

  while (size > 14) {
    const fontStr = `400 ${size}px "Great Vibes", cursive`;
    const w = getTextWidth(formattedName, fontStr);
    if (w <= CERT_LAYOUT.name.maxWidth) {
      break;
    }
    size -= 1;
  }

  el.style.fontSize = `${size}px`;
}

function fitTopicHeader(el, headerText) {
  el.textContent = headerText;
  let size = 20.5;
  el.style.fontSize = `${size}px`;
  el.style.lineHeight = "26px";

  const maxHeight = 54;
  while (el.scrollHeight > maxHeight && size > 13.5) {
    size -= 0.5;
    el.style.fontSize = `${size}px`;
    el.style.lineHeight = `${Math.round(size * 1.25)}px`;
  }
}

function fitSchoolLine(el, schoolText) {
  const clean = schoolText.replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim();
  const textWithPrefix = clean.toLowerCase().startsWith("of ") ? clean : `of ${clean}`;
  el.textContent = textWithPrefix;

  let size = 19.5;
  el.style.fontSize = `${size}px`;
  el.style.lineHeight = "24px";

  const maxHeight = 32;
  while (el.scrollHeight > maxHeight && size > 12) {
    size -= 0.5;
    el.style.fontSize = `${size}px`;
    el.style.lineHeight = `${Math.round(size * 1.2)}px`;
  }
}

function fitDescriptionBlock(el, descHtml) {
  el.innerHTML = `<p>${descHtml}</p>`;
  let size = 17.5;
  el.style.fontSize = `${size}px`;
  el.style.lineHeight = "1.46";

  const maxHeight = 112;
  while (el.scrollHeight > maxHeight && size > 13) {
    size -= 0.5;
    el.style.fontSize = `${size}px`;
    el.style.lineHeight = "1.4";
  }
}

function renderAllDates() {
  const todayStr = formatCurrentDate();
  earnedCertificates.forEach((cert) => {
    if (cert.dateEl) {
      cert.dateEl.textContent = todayStr;
    }
  });
}

function startLiveClock() {
  stopLiveClock();
  renderAllDates();
  liveClockInterval = setInterval(() => {
    if (!viewPreview.hidden) {
      renderAllDates();
    }
  }, 60000);
}

function stopLiveClock() {
  if (liveClockInterval) {
    clearInterval(liveClockInterval);
    liveClockInterval = null;
  }
}

// ============================================================================
// VALIDATION LOGIC
// ============================================================================

function getSelectedGrades() {
  const checked = gradesList.querySelectorAll('input[type="checkbox"]:checked');
  return Array.from(checked).map((cb) => cb.value);
}

/**
 * Strictly validates official Adobe Express / Adobe Go links.
 * Link must begin with one of:
 * - https://new.express.adobe.com/...
 * - https://express.adobe.com/...
 * - https://go.adobe.com/...
 */
function isValidUrlWithPrefixes(urlString, allowedPrefixes) {
  const trimmed = (urlString || "").trim();
  const lower = trimmed.toLowerCase();
  const matchedPrefix = allowedPrefixes.find((prefix) => lower.startsWith(prefix.toLowerCase()));
  if (!matchedPrefix) {
    return false;
  }
  if (/\s/.test(trimmed)) {
    return false;
  }
  const remainder = trimmed.slice(matchedPrefix.length).trim();
  if (!remainder) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch (e) {
    return false;
  }
}

function isValidAdobeExpressUrl(urlString) {
  return isValidUrlWithPrefixes(urlString, [
    "https://new.express.adobe.com/",
    "https://express.adobe.com/",
    "https://go.adobe.com/"
  ]);
}

function isValidModuleLink(mod, urlString) {
  if (mod && Array.isArray(mod.allowedLinkPrefixes) && mod.allowedLinkPrefixes.length > 0) {
    return isValidUrlWithPrefixes(urlString, mod.allowedLinkPrefixes);
  }
  return isValidAdobeExpressUrl(urlString);
}

function isValidHttpUrl(urlString) {
  try {
    const parsed = new URL(urlString);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch (e) {
    return false;
  }
}

function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return re.test(email);
}

function isValidContactNumber(phone) {
  const trimmed = String(phone || "").trim();
  if (!trimmed) return false;
  // Allow an optional +91 country prefix, then require strictly 10 digits
  const withoutCountry = trimmed.replace(/^\+91[\s-]?/, "");
  if (!/^[\d\s-]+$/.test(withoutCountry)) {
    return false;
  }
  const digitsOnly = withoutCountry.replace(/\D/g, "");
  return digitsOnly.length === 10;
}

function setFieldError(fieldName, message) {
  const fieldContainer = document.querySelector(`[data-field="${fieldName}"]`);
  const errorEl = document.getElementById(`${fieldName}-error`);
  if (fieldContainer) {
    fieldContainer.classList.add("is-invalid");
  }
  if (errorEl) {
    errorEl.textContent = message;
  }
}

function clearFieldError(fieldName) {
  const fieldContainer = document.querySelector(`[data-field="${fieldName}"]`);
  const errorEl = document.getElementById(`${fieldName}-error`);
  if (fieldContainer) {
    fieldContainer.classList.remove("is-invalid");
  }
  if (errorEl) {
    errorEl.textContent = "";
  }
}

function validateField(fieldName) {
  switch (fieldName) {
    case "name": {
      const val = inputName.value.trim();
      if (!val) {
        setFieldError("name", "Please enter your name.");
        return false;
      }
      clearFieldError("name");
      return true;
    }
    case "school": {
      const val = inputSchool.value.trim();
      if (!val) {
        setFieldError("school", "Please enter the name and details of your school.");
        return false;
      }
      clearFieldError("school");
      return true;
    }
    case "grades": {
      const grades = getSelectedGrades();
      if (grades.length === 0) {
        setFieldError("grades", "Please select at least one grade you teach.");
        return false;
      }
      clearFieldError("grades");
      return true;
    }
    case "email": {
      const val = inputEmail.value.trim();
      if (!val) {
        setFieldError("email", "Please enter your personal email address.");
        return false;
      }
      if (!isValidEmail(val)) {
        setFieldError("email", "Please enter a valid email address.");
        return false;
      }
      clearFieldError("email");
      return true;
    }
    case "contact": {
      const val = inputContact ? inputContact.value.trim() : "";
      if (!val) {
        setFieldError("contact", "Please enter your contact number.");
        return false;
      }
      if (!isValidContactNumber(val)) {
        setFieldError("contact", "Please enter a valid 10-digit contact number.");
        return false;
      }
      clearFieldError("contact");
      return true;
    }
    case "consent": {
      if (inputConsent && !inputConsent.checked) {
        setFieldError("consent", "Please confirm that your name and school details will be used for certificate purposes only.");
        return false;
      }
      clearFieldError("consent");
      return true;
    }
    case "feedback": {
      const val = inputFeedback ? inputFeedback.value.trim() : "";
      if (!val) {
        setFieldError("feedback", "Please share your feedback before generating your certificate.");
        return false;
      }
      clearFieldError("feedback");
      return true;
    }
    default:
      return true;
  }
}

function validateEducatorDetails() {
  const fields = ["name", "school", "email", "contact", "grades", "consent"];
  let firstInvalid = null;
  let allValid = true;

  fields.forEach((field) => {
    const valid = validateField(field);
    if (!valid && !firstInvalid) {
      firstInvalid = field;
      allValid = false;
    }
  });

  if (!allValid && firstInvalid) {
    const focusEl = firstInvalid === "grades" ? gradesAll : document.getElementById(firstInvalid);
    if (focusEl) {
      focusEl.scrollIntoView({ behavior: "smooth", block: "center" });
      focusEl.focus({ preventScroll: true });
    }
  }

  return allValid;
}

function sanitizeFileName(name) {
  const clean = name.replace(/[^a-zA-Z0-9_-]/g, "_").replace(/_+/g, "_");
  return clean || "Educator";
}

// ============================================================================
// MULTI-CERTIFICATE PREVIEW RENDERING & VIEW SWITCHING
// ============================================================================

function renderEarnedCertificates(certList) {
  if (!certificatesPreviewList) return;
  certificatesPreviewList.innerHTML = "";

  const count = certList.length;
  if (previewTitleHighlight) {
    previewTitleHighlight.textContent = count > 1 ? `CPD Certificates (${count})` : "CPD Certificate";
  }
  if (previewDesc) {
    previewDesc.textContent =
      count > 1
        ? `All ${count} personalised certificates for your submitted CPD sessions are ready below.`
        : "Review your certificate below and click Download to save it as a PDF.";
  }
  if (btnDownloadAllPdf) {
    btnDownloadAllPdf.hidden = count < 2;
    if (btnDownloadAllLabel) {
      btnDownloadAllLabel.textContent = `Download All ${count} Certificates (PDF)`;
    }
  }
  if (downloadAllStatus) {
    downloadAllStatus.textContent = "";
  }

  certList.forEach((cert) => {
    const uid = cert.moduleId;
    const card = document.createElement("article");
    card.className = "card dc-card dc-card--accent-top preview-card";
    card.id = `preview-card-${uid}`;

    // Header showing which CPD session & duration this certificate is for
    const header = document.createElement("div");
    header.className = "preview-card-header";
    header.innerHTML = `
      <div class="preview-card-header-left">
        <span class="series-tag series-tag--${cert.mod.series}">${cert.mod.badge}</span>
        <span class="skill-pill">${cert.duration}</span>
        <h2 class="preview-card-title">${cert.topic}</h2>
      </div>
    `;
    card.appendChild(header);

    // Certificate stage + scaler + 1109x794 custom template
    const stage = document.createElement("div");
    stage.className = "cert-stage";
    stage.id = `stage-${uid}`;

    const scaler = document.createElement("div");
    scaler.className = "cert-scaler";
    scaler.id = `scaler-${uid}`;

    const certDiv = document.createElement("div");
    certDiv.className = "certificate";
    certDiv.id = `cert-${uid}`;
    certDiv.setAttribute("role", "img");
    certDiv.setAttribute("aria-label", `${cert.mod.shortLabel} certificate preview`);

    certDiv.innerHTML = `
      <img src="assets/cpd_certificate_base.png?v=4" class="cert-bg-img" alt="Certificate template background" crossorigin="anonymous" />
      <div class="cert-text-layer">
        <div class="cert-field cert-shield-badge">${cert.shieldLabel}</div>
        <div class="cert-field cert-topic-field"></div>
        <div class="cert-field cert-heading-field">Certificate of Completion</div>
        <div class="cert-field cert-presented-field">presented to</div>
        <div class="cert-field cert-name-field"></div>
        <div class="cert-field cert-underline-bar" aria-hidden="true"></div>
        <div class="cert-field cert-school-field"></div>
        <div class="cert-field cert-description-field"></div>
        <div class="cert-field cert-award-field">
          <div class="cert-award-label">The certificate is awarded on:</div>
          <div class="cert-datetime-field"></div>
        </div>
        <div class="cert-field cert-reward-field">
          <div class="cert-reward-text">
            <span class="cert-reward-brand"><span class="cert-reward-adobe">Adobe</span> <span class="cert-reward-express">Express</span></span>
            <span class="cert-reward-sub">for Education</span>
          </div>
        </div>
      </div>
    `;

    scaler.appendChild(certDiv);
    stage.appendChild(scaler);
    card.appendChild(stage);

    // Per-certificate Download action (LinkedIn, Insta & PNG hidden for now)
    const actions = document.createElement("div");
    actions.className = "preview-actions";

    const btnPdfEl = document.createElement("button");
    btnPdfEl.type = "button";
    btnPdfEl.className = "btn btn-download-featured";
    btnPdfEl.innerHTML = `
      <span class="download-icon-pill" aria-hidden="true">
        <svg class="download-svg-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
          <polyline points="7 10 12 15 17 10"></polyline>
          <line x1="12" y1="15" x2="12" y2="3"></line>
        </svg>
      </span>
      <span class="btn-label">Download Certificate</span>
      <span class="download-format-tag">PDF</span>
    `;

    const btnPngEl = document.createElement("button");
    btnPngEl.type = "button";
    btnPngEl.className = "btn btn-dark";
    btnPngEl.hidden = true;
    btnPngEl.innerHTML = `<span class="btn-label">Download PNG</span>`;

    const btnLinkedInEl = document.createElement("button");
    btnLinkedInEl.type = "button";
    btnLinkedInEl.className = "btn btn-linkedin";
    btnLinkedInEl.hidden = true;
    btnLinkedInEl.innerHTML = `
      <svg class="btn-icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.45a1.6 1.6 0 0 0-1.6 1.6 1.6 1.6 0 0 0 1.6 1.6 1.6 1.6 0 0 0 1.6-1.6 1.6 1.6 0 0 0-1.6-1.6z"/>
      </svg>
      <span class="btn-label">Post to LinkedIn</span>
    `;

    const btnInstaEl = document.createElement("button");
    btnInstaEl.type = "button";
    btnInstaEl.className = "btn btn-insta";
    btnInstaEl.hidden = true;
    btnInstaEl.innerHTML = `
      <svg class="btn-icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
      </svg>
      <span class="btn-label">Post to Insta</span>
    `;

    const statusP = document.createElement("p");
    statusP.className = "status";
    statusP.setAttribute("role", "status");
    statusP.setAttribute("aria-live", "polite");

    actions.appendChild(btnPdfEl);
    actions.appendChild(btnPngEl);
    actions.appendChild(btnLinkedInEl);
    actions.appendChild(btnInstaEl);
    card.appendChild(actions);
    card.appendChild(statusP);
    certificatesPreviewList.appendChild(card);

    // Save element handles on cert record
    cert.certEl = certDiv;
    cert.stageEl = stage;
    cert.scalerEl = scaler;
    cert.dateEl = certDiv.querySelector(".cert-datetime-field");
    cert.statusEl = statusP;

    // Populate and auto-fit all dynamic text layers
    fitTopicHeader(certDiv.querySelector(".cert-topic-field"), cert.certHeaderLine);
    const nameFieldEl = certDiv.querySelector(".cert-name-field");
    fitEducatorName(nameFieldEl, cert.name);
    if (document.fonts && document.fonts.load) {
      document.fonts.load('400 52px "Great Vibes"').then(() => {
        fitEducatorName(nameFieldEl, cert.name);
      }).catch(() => {});
    }
    fitSchoolLine(certDiv.querySelector(".cert-school-field"), cert.school);
    fitDescriptionBlock(certDiv.querySelector(".cert-description-field"), cert.certDescriptionHtml);
    if (cert.dateEl) {
      cert.dateEl.textContent = formatCurrentDate();
    }

    // Bind button events for this specific certificate
    btnPdfEl.addEventListener("click", () => downloadCertificate(cert, "pdf", btnPdfEl));
    btnPngEl.addEventListener("click", () => downloadCertificate(cert, "png", btnPngEl));
    btnLinkedInEl.addEventListener("click", () => openShareModal("linkedin", cert));
    btnInstaEl.addEventListener("click", () => openShareModal("instagram", cert));
  });

  updateAllCertificateScales();
}

/**
 * Scales every rendered 1109 × 794 px certificate to fit its stage width cleanly.
 */
function updateAllCertificateScales() {
  earnedCertificates.forEach((cert) => {
    if (!cert.stageEl || !cert.scalerEl) return;
    const stageWidth = cert.stageEl.clientWidth - 48;
    const availableWidth = stageWidth > 120 ? stageWidth : cert.stageEl.clientWidth;
    if (!availableWidth) return;

    const scale = Math.min(1, availableWidth / CERT_LAYOUT.width);
    cert.scalerEl.style.transform = `scale(${scale})`;
    cert.stageEl.style.height = `${CERT_LAYOUT.height * scale + 36}px`;
  });
}

function switchView(target) {
  const views = {
    guide: viewGuide,
    preview: viewPreview
  };

  Object.entries(views).forEach(([key, el]) => {
    if (!el) return;
    if (key !== target) {
      el.classList.remove("is-active");
      el.hidden = true;
    }
  });

  const targetEl = views[target];
  if (targetEl) {
    targetEl.hidden = false;
    requestAnimationFrame(() => {
      targetEl.classList.add("is-active");
      if (target === "preview") {
        updateAllCertificateScales();
        if (previewTitle) previewTitle.focus();
      }
    });
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ============================================================================
// EXPORT (INDIVIDUAL PDF/PNG & COMBINED MULTI-PAGE PDF)
// ============================================================================

async function captureCertificateCanvas(cert) {
  if (!cert || !cert.certEl) {
    throw new Error("Certificate element not found");
  }

  // Ensure web fonts (especially Great Vibes cursive script) are completely loaded before capture
  if (document.fonts) {
    try {
      await Promise.all([
        document.fonts.load('400 52px "Great Vibes"'),
        document.fonts.load('700 20px "Poppins"'),
        document.fonts.load('800 43px "Poppins"'),
        document.fonts.load('400 18px "Inter"'),
        document.fonts.load('800 22px "Inter"'),
        document.fonts.ready
      ]);
      const nameFieldEl = cert.certEl.querySelector(".cert-name-field");
      if (nameFieldEl) {
        fitEducatorName(nameFieldEl, cert.name);
      }
    } catch (e) {}
  }

  // Ensure template background image is fully loaded
  const bgImg = cert.certEl.querySelector(".cert-bg-img");
  if (bgImg && !bgImg.complete) {
    await new Promise((resolve) => {
      bgImg.onload = resolve;
      bgImg.onerror = resolve;
    });
  }

  // Refresh exact date right before capture
  renderAllDates();

  const certId = cert.certEl.id;
  const scalerId = cert.scalerEl ? cert.scalerEl.id : null;
  const stageId = cert.stageEl ? cert.stageEl.id : null;

  return await window.html2canvas(cert.certEl, {
    scale: 3,
    useCORS: true,
    logging: false,
    backgroundColor: "#ffffff",
    onclone: (clonedDoc) => {
      const scaler = scalerId ? clonedDoc.getElementById(scalerId) : null;
      if (scaler) {
        scaler.style.transform = "none";
        scaler.style.width = `${CERT_LAYOUT.width}px`;
        scaler.style.height = `${CERT_LAYOUT.height}px`;
      }
      const stage = stageId ? clonedDoc.getElementById(stageId) : null;
      if (stage) {
        stage.style.height = `${CERT_LAYOUT.height}px`;
        stage.style.overflow = "visible";
      }
      const el = clonedDoc.getElementById(certId);
      if (el) {
        el.style.transform = "none";
        el.style.width = `${CERT_LAYOUT.width}px`;
        el.style.height = `${CERT_LAYOUT.height}px`;
      }
    }
  });
}

async function downloadCertificate(cert, format, btn) {
  if (!cert) return;

  const statusEl = cert.statusEl;
  if (btn) btn.classList.add("is-loading");
  if (statusEl) {
    statusEl.className = "status";
    statusEl.textContent = `Generating your ${cert.mod.shortLabel} ${format.toUpperCase()} certificate...`;
  }

  try {
    const canvas = await captureCertificateCanvas(cert);
    const fileName = `CPD_Certificate_${cert.mod.fileTag}_${sanitizeFileName(cert.name)}`;

    if (format === "png") {
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `${fileName}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      notifyCertificatesDownloaded([cert]);
      if (statusEl) statusEl.textContent = "PNG downloaded successfully.";
    } else if (format === "pdf") {
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: [297, 212.5]
      });

      const imgData = canvas.toDataURL("image/jpeg", 0.98);
      pdf.addImage(imgData, "JPEG", 0, 0, 297, 212.5);
      pdf.save(`${fileName}.pdf`);
      notifyCertificatesDownloaded([cert]);
      if (statusEl) statusEl.textContent = "PDF downloaded successfully.";
    }
  } catch (err) {
    console.error("Export error:", err);
    if (statusEl) statusEl.textContent = `Error generating ${format.toUpperCase()}. Please try again.`;
  } finally {
    if (btn) btn.classList.remove("is-loading");
    setTimeout(() => {
      if (statusEl && !statusEl.classList.contains("is-sticky-alert")) {
        statusEl.textContent = "";
      }
    }, 4000);
  }
}

async function downloadAllCertificatesPdf() {
  if (!earnedCertificates.length) return;

  if (btnDownloadAllPdf) btnDownloadAllPdf.classList.add("is-loading");
  if (downloadAllStatus) {
    downloadAllStatus.textContent = `Preparing ${earnedCertificates.length} certificates into one PDF...`;
  }

  try {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: [297, 212.5]
    });

    for (let i = 0; i < earnedCertificates.length; i++) {
      const cert = earnedCertificates[i];
      if (downloadAllStatus) {
        downloadAllStatus.textContent = `Rendering certificate ${i + 1} of ${earnedCertificates.length} (${cert.mod.shortLabel})...`;
      }
      const canvas = await captureCertificateCanvas(cert);
      const imgData = canvas.toDataURL("image/jpeg", 0.98);
      if (i > 0) {
        pdf.addPage([297, 212.5], "landscape");
      }
      pdf.addImage(imgData, "JPEG", 0, 0, 297, 212.5);
    }

    const educatorSafe = sanitizeFileName(earnedCertificates[0].name);
    pdf.save(`CPD_Certificates_${educatorSafe}.pdf`);
    notifyCertificatesDownloaded(earnedCertificates);
    if (downloadAllStatus) {
      downloadAllStatus.textContent = `All ${earnedCertificates.length} certificates downloaded in one PDF.`;
    }
  } catch (err) {
    console.error("Combined PDF export error:", err);
    if (downloadAllStatus) {
      downloadAllStatus.textContent = "Error generating combined PDF. Please try downloading individually.";
    }
  } finally {
    if (btnDownloadAllPdf) btnDownloadAllPdf.classList.remove("is-loading");
    setTimeout(() => {
      if (downloadAllStatus) downloadAllStatus.textContent = "";
    }, 4500);
  }
}

// ============================================================================
// TOPIC-AWARE SOCIAL CAPTION GENERATOR ENGINE
// ============================================================================

const TOPIC_INSIGHTS = {
  nep_sdg: {
    matches: (t) => /nep\s*2020|sdgs?/i.test(t),
    insights: [
      "Integrating the vision of NEP 2020 with the UN Sustainable Development Goals (SDGs) is unlocking extraordinary creative potential in our learners.",
      "Digital creativity isn't just an add-on—it is the vital catalyst bridging global sustainability challenges and classroom pedagogy under NEP 2020.",
      "Empowering students to address real-world sustainability challenges through hands-on digital creativity makes learning deeply purposeful.",
      "Connecting experiential learning, 21st-century digital competencies, and global citizenship is transforming how our students see their role in the world."
    ],
    hashtags: ["#NEP2020", "#SDGs", "#GlobalGoals", "#DigitalCreativity", "#FutureReadySkills", "#SustainableEducation"]
  },
  planning_tools: {
    matches: (t) => /planning|organization\s*skills|lesson\s*plan|class\s*calendar/i.test(t),
    insights: [
      "Streamlining structured lesson plans and instructional calendars using creative digital tools frees up invaluable time for what matters most: our students.",
      "Effective classroom organization is the bedrock of inspired pedagogy. Clear planning tools bring clarity, momentum, and joy to the learning journey.",
      "Designing visual class calendars, modular units, and engaging daily agendas has completely elevated my instructional workflow.",
      "When teachers are equipped with smart, structured planning systems, classroom management feels seamless and creative teaching thrives."
    ],
    hashtags: ["#LessonPlanning", "#TeacherOrganization", "#TeacherProductivity", "#ClassroomManagement", "#TeacherWorkflow", "#EffectiveTeaching"]
  },
  sel_ai: {
    matches: (t) => /socio-?emotional.*(2\.0|ai)/i.test(t),
    insights: [
      "SEL 2.0 bridges digital creativity and ethical AI, empowering students to navigate modern digital spaces with empathy, balance, and self-awareness.",
      "Harnessing AI-assisted creative tools to deepen emotional reflection and collaborative peer connection is unlocking exciting new pedagogical frontiers.",
      "Blending social-emotional competencies with cutting-edge digital literacy prepares our learners for a future that demands both heart and tech fluency.",
      "Fostering digital wellness and thoughtful AI exploration ensures our students grow into ethical, emotionally resilient digital citizens."
    ],
    hashtags: ["#SEL2", "#DigitalWellness", "#AIinEducation", "#EmotionalIntelligence", "#EthicalTech", "#FutureReady"]
  },
  sel_skills: {
    matches: (t) => /socio-?emotional\s*learning|\bsel\b/i.test(t),
    insights: [
      "Prioritizing Socio-Emotional Learning (SEL) creates a psychologically safe, empathetic classroom culture where every learner feels seen and valued.",
      "When we help students understand their emotions, practice self-awareness, and express empathy creatively, academic success naturally flourishes.",
      "Integrating emotional check-ins, mindfulness reflection, and creative expression into daily routines builds resilience for life.",
      "Education must nurture the whole child. Fostering emotional intelligence alongside academic rigor is our greatest responsibility as educators."
    ],
    hashtags: ["#SEL", "#SocioEmotionalLearning", "#StudentWellbeing", "#EmpatheticTeaching", "#MindfulClassrooms", "#InclusiveEducation"]
  },
  assessments: {
    matches: (t) => /competency|assessment|assignments/i.test(t),
    insights: [
      "Moving beyond rote memorization toward competency-based evaluation allows students to demonstrate true mastery and authentic critical thinking.",
      "Designing meaningful assignments that challenge learners to synthesize, create, and solve real problems makes assessment an inspiring learning tool.",
      "Rubrics that reward creative problem-solving, iterative design, and authentic competencies ensure every learner's unique strengths shine.",
      "Formative, outcome-driven assessment provides constructive feedback that motivates learners to take genuine ownership of their growth."
    ],
    hashtags: ["#CompetencyBasedEducation", "#AuthenticAssessment", "#FormativeAssessment", "#MeaningfulAssignments", "#StudentCentric", "#ModernPedagogy"]
  },
  subject_integration: {
    matches: (t) => /subject\s*integration|languages.*science/i.test(t),
    insights: [
      "Breaking down rigid subject silos by integrating Arts, Science, Math, Social Studies, and Languages brings the curriculum to life.",
      "When scientific concepts meet artistic design and linguistic storytelling, students discover how interconnected the real world truly is.",
      "Cross-curricular STEAM projects inspire learners to apply analytical thinking and creative expression simultaneously to solve complex challenges.",
      "Multidisciplinary learning bridges abstract concepts with tangible, multi-faceted projects that spark lasting student curiosity."
    ],
    hashtags: ["#SubjectIntegration", "#STEAM", "#CrossCurricular", "#ArtsIntegration", "#Interdisciplinary", "#HolisticLearning"]
  },
  visual_materials: {
    matches: (t) => /learning\s*materials|visual\s*presentations/i.test(t),
    insights: [
      "Dynamic visual learning materials and thoughtfully designed presentations transform complex concepts into captivating learning moments.",
      "Harnessing visual communication in the classroom bridges comprehension gaps and keeps students genuinely engaged and curious.",
      "Creating customized, high-impact instructional media with Adobe Express elevates both student attention and retention dramatically.",
      "Visual storytelling in teaching makes abstract ideas accessible, inclusive, and exciting for diverse learners across every grade."
    ],
    hashtags: ["#VisualLearning", "#InstructionalDesign", "#PresentationDesign", "#VisualPedagogy", "#EdTechDesign", "#CreativeClassroom"]
  },
  ai_foundations: {
    matches: (t) => /ai\s*foundations|generative\s*ai|ai-?\s*enabled\s*pedagogies|creative\s*thinking/i.test(t),
    insights: [
      "Understanding generative AI and its responsible, creative use in education is no longer optional—it is a cornerstone of modern teacher literacy.",
      "Leveraging generative AI ethically with Adobe Express empowers educators to personalize learning, differentiate instruction, and spark human creativity.",
      "Demystifying AI in the classroom: focusing on prompt craft, critical evaluation of AI outputs, and keeping ethics and human agency at the center.",
      "AI is not here to replace the magic of great teaching—it is a superpower that amplifies our ability to inspire, design, and guide learners."
    ],
    hashtags: ["#GenerativeAI", "#AIforTeachers", "#ResponsibleAI", "#AIEducation", "#EdTechInnovation", "#PromptEngineering"]
  },
  real_world: {
    matches: (t) => /real-?world|creative\s*projects/i.test(t),
    insights: [
      "Giving learners authentic, real-world challenges through creative project-based learning nurtures true problem-solvers, not just test-takers.",
      "When students create projects that address community needs and real-world issues, their pride, agency, and engagement reach entirely new heights.",
      "Project-based digital creation equips learners with collaboration, resilience, and the creative confidence needed in today's workforce.",
      "Bridging the classroom with the real world empowers students to see their own voices as tools for positive, tangible change."
    ],
    hashtags: ["#ProjectBasedLearning", "#RealWorldLearning", "#PBL", "#StudentAgency", "#CreativeConfidence", "#AuthenticLearning"]
  }
};

const HOOKS = [
  "🎓 Excited to share a major milestone in my professional teaching journey!",
  "✨ Continuous learning is at the heart of impactful teaching! Thrilled to announce this achievement:",
  "🚀 Stepping up my pedagogical toolkit with Adobe Express for Education!",
  "💡 Proud to have completed an intensive Continuous Professional Development (CPD) session!",
  "🌟 Investing in my own growth to bring the very best learning experiences to my students!",
  "📚 Always learning, always innovating. Excited to share my latest CPD certificate!",
  "🎯 Thrilled to mark another step forward in my commitment to creative teaching excellence!"
];

const IMPACT_STATEMENTS = [
  "Looking forward to implementing these fresh strategies and creative projects directly in my classroom.",
  "Can't wait to see my learners thrive and express their creativity with these innovative pedagogical approaches.",
  "Excited to collaborate with fellow educators and put these modern teaching methodologies into daily practice.",
  "Grateful for the practical insights and modern digital tools that will enrich our learning environment every day."
];

const LINKEDIN_CTAS = [
  "How are fellow educators integrating this into their classrooms? Would love to connect and exchange ideas in the comments! 👇",
  "I'd love to hear from other teachers: what creative strategies have worked best for you in this domain? Let's discuss!",
  "Fellow educators, how are you approaching this in your school? Excited to hear your thoughts and experiences below!",
  "Passionate about continuous professional growth—let's connect and share our best classroom practices!"
];

const INSTA_CTAS = [
  "Swipe to see my Certificate of Completion! 🎓✨ What creative projects are you currently doing in your classroom?",
  "Swipe right for the certificate! 🖼️ Inspiring teachers inspire students. What's your favorite classroom tool this week?",
  "Check out my new CPD certificate! 💫 Tag an educator who loves bringing creativity into the classroom! 🍎",
  "Swipe to see the full certificate! 🎨 Tell me in the comments: what new teaching skill are you exploring this month?"
];

const GLOBAL_HASHTAGS = [
  "#AdobeExpress",
  "#AdobeForEducation",
  "#AdobeCreativeEducator",
  "#CPD",
  "#ContinuousProfessionalDevelopment",
  "#TeacherTraining",
  "#EdTech"
];

function getRandomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function findTopicConfig(topicName) {
  for (const key of Object.keys(TOPIC_INSIGHTS)) {
    if (TOPIC_INSIGHTS[key].matches(topicName)) {
      return TOPIC_INSIGHTS[key];
    }
  }
  // Fallback if custom topic
  return {
    insights: [
      "Engaging deeply with modern pedagogical practices empowers us to cultivate curiosity, collaboration, and critical thinking in every learner.",
      "Expanding our teaching toolkit with creative digital tools allows us to reach diverse learners and make education truly transformative.",
      "Continuous professional growth is the greatest gift an educator can give to their classroom and school community."
    ],
    hashtags: ["#ModernPedagogy", "#TeacherGrowth", "#CreativeTeaching", "#LifelongLearner"]
  };
}

function generateSocialCaption(topicName, platform = "linkedin") {
  const topicConfig = findTopicConfig(topicName);
  const hook = getRandomItem(HOOKS);
  const insight = getRandomItem(topicConfig.insights);
  const impact = getRandomItem(IMPACT_STATEMENTS);
  const cta = platform === "instagram" ? getRandomItem(INSTA_CTAS) : getRandomItem(LINKEDIN_CTAS);

  // Combine unique hashtags
  const topicHashtags = topicConfig.hashtags || [];
  const combinedTags = Array.from(new Set([...topicHashtags, ...GLOBAL_HASHTAGS]));
  const tagString = combinedTags.join(" ");

  if (platform === "instagram") {
    return `${hook}\n\nI have successfully completed my CPD session on:\n📍 "${topicName}"\n\n💡 Key Insight:\n${insight}\n\n🚀 Next Steps:\n${impact}\n\n${cta}\n\n.\n.\n${tagString}`;
  }

  // LinkedIn default (professional format)
  return `${hook}\n\nI am proud to have successfully completed the Continuous Professional Development (CPD) session on:\n📌 "${topicName}" with Adobe Express for Education.\n\nKey Pedagogical Reflection:\n${insight}\n\n${impact}\n\n${cta}\n\n${tagString}`;
}

const SVG_ICONS = {
  linkedin: `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.45a1.6 1.6 0 0 0-1.6 1.6 1.6 1.6 0 0 0 1.6 1.6 1.6 1.6 0 0 0 1.6-1.6 1.6 1.6 0 0 0-1.6-1.6z"/></svg>`,
  instagram: `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>`
};

async function updateModalThumbnail(cert) {
  if (!modalCertThumb || !cert || !cert.certEl) return;
  try {
    cachedCertCanvas = null;
    cachedCertBlob = null;
    cachedCertDataUrl = null;
    const canvas = await captureCertificateCanvas(cert);
    cachedCertCanvas = canvas;
    cachedCertDataUrl = canvas.toDataURL("image/png");
    modalCertThumb.src = cachedCertDataUrl;
    cachedCertBlob = await new Promise((res) => canvas.toBlob(res, "image/png"));
  } catch (e) {
    console.warn("Could not generate certificate thumbnail:", e);
  }
}

function openShareModal(platform, cert) {
  if (!shareModal || !cert) return;
  currentSharePlatform = platform;
  activeShareCert = cert;

  const topicName = cert.topic || "Continuous Professional Development";
  const caption = generateSocialCaption(topicName, platform);
  shareCaptionText.value = caption;

  // Generate thumbnail and pre-cache blob for this specific certificate
  updateModalThumbnail(cert);

  if (platform === "linkedin") {
    modalPlatformIcon.className = "modal-platform-icon linkedin";
    modalPlatformIcon.innerHTML = SVG_ICONS.linkedin;
    modalTitle.textContent = `Share ${cert.mod.shortLabel} Certificate to LinkedIn`;
    modalSubtitle.textContent = "Auto-caption filled; attach certificate via photo icon or paste";
    if (modalAttachmentHeading) modalAttachmentHeading.textContent = "Attach certificate on LinkedIn:";
    if (modalStepInstruction) {
      modalStepInstruction.innerHTML = '<strong>On LinkedIn:</strong> Click the 📷 <strong>Photo icon</strong> (or press <strong>Ctrl + V</strong>) to select certificate from Downloads, then click <strong>Post</strong>!';
    }
    if (modalPlatformBannerText) {
      modalPlatformBannerText.textContent = "LinkedIn requires photo attachment inside its composer. Your certificate is downloaded to Downloads so you can select it with 1 click!";
    }
    btnModalAction.className = "btn btn-linkedin";
    btnModalActionLabel.textContent = "Open LinkedIn (Add Photo 📷) ↗";
  } else {
    modalPlatformIcon.className = "modal-platform-icon instagram";
    modalPlatformIcon.innerHTML = SVG_ICONS.instagram;
    modalTitle.textContent = `Share ${cert.mod.shortLabel} Certificate to Instagram`;
    modalSubtitle.textContent = "Image downloads first, caption copied for 1-click paste";
    if (modalAttachmentHeading) modalAttachmentHeading.textContent = "Post steps on Instagram:";
    if (modalStepInstruction) {
      modalStepInstruction.innerHTML = '<strong>On Instagram:</strong> Upload downloaded certificate first, click Next, then press <strong>Ctrl + V</strong> to paste caption!';
    }
    if (modalPlatformBannerText) {
      modalPlatformBannerText.textContent = "Instagram requires uploading the image first. We have downloaded the certificate and copied your caption so you can paste it on the next screen!";
    }
    btnModalAction.className = "btn btn-insta";
    btnModalActionLabel.textContent = "Open Instagram (Upload 📷) ↗";
  }

  btnCopyText.textContent = "Copy Caption";
  if (btnCopyImageText) btnCopyImageText.textContent = "Copy Image";
  shareModal.hidden = false;
  shareModal.setAttribute("aria-hidden", "false");
  shareCaptionText.focus();
}

function closeShareModal() {
  if (!shareModal) return;
  shareModal.hidden = true;
  shareModal.setAttribute("aria-hidden", "true");
}

function regenerateCurrentCaption() {
  if (!currentSharePlatform) return;
  const topicName = activeShareCert && activeShareCert.topic ? activeShareCert.topic : "Continuous Professional Development";
  shareCaptionText.value = generateSocialCaption(topicName, currentSharePlatform);
  shareCaptionText.focus();
}

async function handleCopyModalCaption() {
  const text = shareCaptionText.value.trim();
  if (!text) return;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    }
    btnCopyText.textContent = "Copied! ✓";
    setTimeout(() => {
      btnCopyText.textContent = "Copy Caption";
    }, 2000);
  } catch (err) {
    console.warn("Clipboard copy failed:", err);
  }
}

async function handleCopyModalImage() {
  if (!btnCopyImageText || !activeShareCert) return;
  btnCopyImageText.textContent = "Copying...";
  try {
    let blob = cachedCertBlob;
    if (!blob) {
      const canvas = await captureCertificateCanvas(activeShareCert);
      cachedCertCanvas = canvas;
      cachedCertDataUrl = canvas.toDataURL("image/png");
      blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
      cachedCertBlob = blob;
    }
    if (navigator.clipboard && window.ClipboardItem && blob) {
      const item = new ClipboardItem({ "image/png": blob });
      await navigator.clipboard.write([item]);
      btnCopyImageText.textContent = "Image Copied! ✓";
    } else {
      btnCopyImageText.textContent = "Not supported";
    }
  } catch (err) {
    console.warn("Clipboard image copy failed:", err);
    btnCopyImageText.textContent = "Copy failed";
  }
  setTimeout(() => {
    if (btnCopyImageText) btnCopyImageText.textContent = "Copy Image";
  }, 2500);
}

async function handleModalShareAction() {
  if (!activeShareCert) return;
  const caption = shareCaptionText.value.trim();
  const statusEl = activeShareCert.statusEl;
  btnModalAction.classList.add("is-loading");

  try {
    let canvas = cachedCertCanvas;
    let blob = cachedCertBlob;
    let dataUrl = cachedCertDataUrl;

    if (!canvas || !blob || !dataUrl) {
      canvas = await captureCertificateCanvas(activeShareCert);
      dataUrl = canvas.toDataURL("image/png");
      blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
      cachedCertCanvas = canvas;
      cachedCertBlob = blob;
      cachedCertDataUrl = dataUrl;
    }

    const fileName = `CPD_Certificate_${activeShareCert.mod.fileTag}_${sanitizeFileName(activeShareCert.name || "Educator")}.png`;

    let imageCopied = false;
    if (currentSharePlatform === "instagram") {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(caption);
        }
      } catch (clipErr) {
        console.warn("Could not copy caption to clipboard:", clipErr);
      }
    } else {
      if (navigator.clipboard && window.ClipboardItem && blob) {
        try {
          const item = new ClipboardItem({ "image/png": blob });
          await navigator.clipboard.write([item]);
          imageCopied = true;
        } catch (clipErr) {
          console.warn("Could not copy image to clipboard:", clipErr);
        }
      }
    }

    const link = document.createElement("a");
    link.download = fileName;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (currentSharePlatform === "linkedin") {
      const linkedInUrl = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(caption)}`;
      window.open(linkedInUrl, "_blank", "noopener,noreferrer");
      closeShareModal();

      if (statusEl) {
        statusEl.className = "status is-sticky-alert";
        statusEl.innerHTML = `
          <div style="font-weight:700; font-size:15px; margin-bottom:4px; display:flex; align-items:center; gap:8px;">
            <span>🚀</span> LinkedIn opened in a new tab!
          </div>
          <div style="margin-bottom:8px; font-size:13px; color:#1e293b;">
            Certificate <strong>${fileName}</strong> downloaded to your <code>Downloads</code> folder${imageCopied ? " and copied to clipboard" : ""}.
          </div>
          <div style="background:#fef3c7; border:1px solid #fde68a; color:#92400e; padding:10px 14px; border-radius:6px; font-weight:600; font-size:13px;">
            👉 <strong>Next Step on LinkedIn:</strong> Click the 📷 <strong>photo icon</strong> at the bottom of the post box to pick your certificate from Downloads (or press <strong>Ctrl + V</strong>), then click <strong>Post</strong>!
          </div>
        `;
      }
    } else {
      const instaUrl = "https://www.instagram.com/";
      window.open(instaUrl, "_blank", "noopener,noreferrer");
      closeShareModal();

      if (statusEl) {
        statusEl.className = "status is-sticky-alert";
        statusEl.innerHTML = `
          <div style="font-weight:700; font-size:15px; margin-bottom:4px; display:flex; align-items:center; gap:8px;">
            <span>📸</span> Instagram opened in a new tab!
          </div>
          <div style="margin-bottom:8px; font-size:13px; color:#1e293b;">
            Certificate <strong>${fileName}</strong> downloaded to <code>Downloads</code> &amp; <strong>caption copied to clipboard</strong>!
          </div>
          <div style="background:#fef3c7; border:1px solid #fde68a; color:#92400e; padding:10px 14px; border-radius:6px; font-weight:600; font-size:13px; line-height:1.5;">
            👉 <strong>3 Easy Steps on Instagram:</strong><br/>
            <strong>1.</strong> Click <strong>+ Create</strong> on the left menu.<br/>
            <strong>2.</strong> Click <em>Select from computer</em> and pick your downloaded certificate from <code>Downloads</code>.<br/>
            <strong>3.</strong> Click <em>Next</em>, then press <strong>Ctrl + V</strong> in the caption box to paste your caption &amp; share!
          </div>
        `;
      }
    }
  } catch (err) {
    console.error("Share action error:", err);
    if (statusEl) {
      statusEl.className = "status";
      statusEl.textContent = "Error preparing post. Please try again.";
    }
  } finally {
    btnModalAction.classList.remove("is-loading");
  }
}

// Run init when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
