const EMBEDDED_CONFIG = {
  "meta": {
    "pageTitle": "A Late Christmas Note For You",
    "badgeText": "Late Christmas Edition \u2022 Worth the Wait",
    "heroTitle": "Merry (Slightly Late) Christmas, My Love",
    "heroSubtitle": "Scroll down at your own pace\u2014there is a letter waiting for you, and a small gift tucked beneath the tree.",
    "scrollHint": "Scroll down to unwrap"
  },
  "letter": {
    "sectionLabel": "Section 01 \u2022 Open Letter",
    "envelopeLabel": "Tap to Break the Wax Seal",
    "to": "My Love",
    "from": "Yours, Always",
    "date": "December 2026",
    "subject": "Even across the miles, you're my favorite season",
    "paragraphs": [
      "I know this is arriving a little past Christmas Eve, so consider this my official late-delivery sleigh.",
      "No matter how far apart we are or how busy the days get, thinking of you still feels like stepping into a warm room after a long winter walk.",
      "Thank you for your patience, your kindness, and every small moment we share.",
      "Thank you for understanding me at some days when I'm under the weather or that I'm not in the mood and I apologize for all the bad things that had happened between us.",
      "Thank you for the love and the warmth that you gave me and the acceptance you've shown to me when there are times that I feel insecure and unsure of myself.",
      "Thank you for being a part of my life bebs <3",
      "It's been a year since we've first met as friends and I'm looking forward to reach the first year of our relationship and many many years more to come.",
      "I love you so much langga <3",
      "Scroll down when you're ready —I left something for you inside the gift box."
    ],
    "signoff": "With all my heart,"
  },
  "gift": {
    "sectionLabel": "Section 02 \u2022 Under the Tree",
    "heading": "Your Gift Box",
    "instructions": "Click the ribboned box to open it and reveal your gift.",
    "boxClosedLabel": "Click to Open Gift",
    "boxOpenedLabel": "Gift Unwrapped!",
    "file": {
      "path": "gifts/CatCursorSetup.exe",
      "displayName": "Cat Cursor",
      "downloadName": "CatCursorSetup.exe",
      "icon": "gifts/cat-cursor.png",
      "description": "Here's my belated Christmas Gift for you babi ^ ^",
      "buttonText": "Download Your Gift"
    }
  },
  "footer": {
    "note": "Made with care <3"
  }
};

async function initPage() {
  let data = EMBEDDED_CONFIG;
  const isHttp = window.location.protocol === "http:" || window.location.protocol === "https:";

  if (isHttp) {
    try {
      const res = await fetch("./letter.json", { cache: "no-store" });
      if (res.ok) {
        data = await res.json();
      }
    } catch (err) {
      console.warn("Could not fetch letter.json, using embedded fallback:", err);
    }
  } else {
    console.info("Opened via file:// — using embedded fallback config. Run a local/hosted server to load live letter.json edits.");
  }

  applyConfig(data, !isHttp);
}

function applyConfig(data, isFileProtocol) {
  const meta = data.meta || {};
  const letter = data.letter || {};
  const gift = data.gift || {};
  const footer = data.footer || {};

  if (meta.pageTitle) document.title = meta.pageTitle;
  setText("badge-text", meta.badgeText);
  setText("hero-title", meta.heroTitle);
  setText("hero-subtitle", meta.heroSubtitle);
  setText("scroll-hint", meta.scrollHint);

  setText("letter-section-label", letter.sectionLabel);
  setText("envelope-label", letter.envelopeLabel);
  const previewSuffix = isFileProtocol ? " (offline preview)" : "";
  setText("letter-meta-preview", `${letter.from || "Someone special"} • ${letter.date || ""}${previewSuffix}`);
  setText("letter-to", letter.to ? `To ${letter.to},` : "To You,");
  setText("letter-subject", letter.subject);
  setText("letter-date", letter.date);
  setText("letter-signoff", letter.signoff);
  setText("letter-from", letter.from);

  const bodyEl = document.getElementById("letter-body");
  bodyEl.innerHTML = "";
  (letter.paragraphs || []).forEach((text) => {
    const p = document.createElement("p");
    p.textContent = text;
    bodyEl.appendChild(p);
  });

  setText("gift-section-label", gift.sectionLabel);
  setText("gift-heading", gift.heading);
  setText("gift-instructions", gift.instructions);
  setText("gift-box-label", gift.boxClosedLabel || "Click to Open Gift");

  const file = gift.file || {};
  setText("gift-filename", file.displayName || "gift-file");
  setText("gift-description", file.description || "");
  
  const downloadLink = document.getElementById("gift-download-link");
  if (file.path) downloadLink.href = file.path;
  
  // Use explicit downloadName if provided, otherwise fall back to the filename in file.path
  const fallbackName = (file.path || "").split("/").pop() || "";
  const saveAsName = file.downloadName || fallbackName;
  if (saveAsName) {
    downloadLink.setAttribute("download", saveAsName);
  } else {
    downloadLink.removeAttribute("download");
  }
  downloadLink.textContent = file.buttonText || "Download Gift";

  const iconImg = document.getElementById("gift-icon-img");
  if (iconImg) {
    const iconSrc = file.icon || "gifts/cat-cursor.png";
    iconImg.src = iconSrc;
    iconImg.alt = `${file.displayName || "Gift"} icon`;
    iconImg.onerror = () => {
      iconImg.style.display = "none";
    };
  }

  setText("footer-note", footer.note);

  setupInteractions(gift);
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el && typeof value === "string") el.textContent = value;
}

let interactionsBound = false;
function setupInteractions(gift) {
  if (interactionsBound) return;
  interactionsBound = true;

  const envelopeBtn = document.getElementById("envelope-toggle");
  const letterPaper = document.getElementById("letter-paper");
  const closeLetterBtn = document.getElementById("close-letter-btn");

  envelopeBtn.addEventListener("click", () => {
    const isOpen = !letterPaper.hidden;
    letterPaper.hidden = isOpen;
    envelopeBtn.setAttribute("aria-expanded", String(!isOpen));
  });

  closeLetterBtn.addEventListener("click", () => {
    letterPaper.hidden = true;
    envelopeBtn.setAttribute("aria-expanded", "false");
    envelopeBtn.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  const giftBtn = document.getElementById("gift-box-btn");
  const giftReveal = document.getElementById("gift-reveal");
  const giftLabel = document.getElementById("gift-box-label");

  // Start closed
  giftReveal.hidden = true;
  giftBtn.classList.remove("is-open");
  giftBtn.setAttribute("aria-pressed", "false");

  giftBtn.addEventListener("click", () => {
    const isOpen = giftBtn.classList.toggle("is-open");
    giftBtn.setAttribute("aria-pressed", String(isOpen));
    giftReveal.hidden = !isOpen;
    giftLabel.textContent = isOpen
      ? (gift.boxOpenedLabel || "Gift Unwrapped!")
      : (gift.boxClosedLabel || "Click to Open Gift");
  });
}

function startSnowfall() {
  const canvas = document.getElementById("snow-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  const flakes = Array.from({ length: 95 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: 1.5 + Math.random() * 3.2,
    speedY: 0.7 + Math.random() * 1.6,
    drift: (Math.random() - 0.5) * 0.7,
    alpha: 0.35 + Math.random() * 0.65
  }));

  window.addEventListener("resize", () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  function draw() {
    ctx.clearRect(0, 0, width, height);
    for (const f of flakes) {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 250, 240, ${f.alpha})`;
      ctx.fill();

      f.y += f.speedY;
      f.x += f.drift + Math.sin(f.y * 0.01) * 0.25;

      if (f.y > height + 10) {
        f.y = -10;
        f.x = Math.random() * width;
      }
      if (f.x > width + 10) f.x = -10;
      if (f.x < -10) f.x = width + 10;
    }
    requestAnimationFrame(draw);
  }
  draw();
}

initPage();
startSnowfall();
