import { db } from "./firebase-config.js";
import { doc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const titleEl = document.getElementById("title");
const subtitleEl = document.getElementById("subtitle");
const descEl = document.getElementById("description");
const bgEl = document.getElementById("background");
const countdownEl = document.getElementById("countdown");
const characterEl = document.getElementById("character");
const bubbleFrame = document.getElementById("bubble-frame");
const bubbleNameEl = document.getElementById("bubble-name");
const bubbleDescEl = document.getElementById("bubble-description");
const bubbleTextEl = document.getElementById("bubble-text");
const namePill = document.getElementById("name-pill");

let countdownInterval = null;
let bubbleTimeout = null;
let lastQuoteIndex = -1;
let quotes = [];

const configRef = doc(db, "config", "main");

onSnapshot(configRef, (snap) => {
  if (!snap.exists()) return;
  const data = snap.data();

  // textes
  titleEl.textContent = data.title || "TITRE";
  subtitleEl.textContent = data.subtitle || "";
  descEl.textContent = data.description || "";

  // fond / perso
  if (data.backgroundUrl) bgEl.style.backgroundImage = `url(${data.backgroundUrl})`;
  if (data.characterUrl) characterEl.src = data.characterUrl;

  // couleurs des encadrés
  if (data.bubbleFrameColor) {
    document.documentElement.style.setProperty("--frame-color", data.bubbleFrameColor);
    document.documentElement.style.setProperty("--frame-glow", hexToGlow(data.bubbleFrameColor));
  }
  if (data.nameFrameColor) {
    document.documentElement.style.setProperty("--name-frame-color", data.nameFrameColor);
    document.documentElement.style.setProperty("--name-frame-glow", hexToGlow(data.nameFrameColor));
  }

  // compte à rebours
  startCountdown(data.countdownTarget);

  // phrases
  quotes = data.quotes || [];
  if (quotes.length) startQuotes();
});

function hexToGlow(hex) {
  const c = hex.replace("#", "");
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, 0.65)`;
}

function startCountdown(targetTimestamp) {
  if (countdownInterval) clearInterval(countdownInterval);
  if (!targetTimestamp) return;

  const target = new Date(targetTimestamp).getTime();

  const update = () => {
    const diff = target - Date.now();

    if (diff <= 0) {
      countdownEl.textContent = "00:00";
      return;
    }

    const h = Math.floor(diff / (1000 * 60 * 60));
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);

    // Format style "10:37" si < 1h, sinon "01:10:37"
    if (h > 0) {
      countdownEl.textContent =
        `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    } else {
      countdownEl.textContent =
        `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }
  };

  update();
  countdownInterval = setInterval(update, 1000);
}

function startQuotes() {
  if (bubbleTimeout) clearTimeout(bubbleTimeout);

  const showNext = () => {
    let index = Math.floor(Math.random() * quotes.length);
    if (quotes.length > 1 && index === lastQuoteIndex) {
      index = (index + 1) % quotes.length;
    }
    lastQuoteIndex = index;

    const q = quotes[index];
    bubbleNameEl.textContent = q.name || "Lutin";
    bubbleDescEl.textContent = q.description || "";
    bubbleTextEl.textContent = q.text || "";
    bubbleFrame.classList.remove("hidden");

    bubbleTimeout = setTimeout(() => {
      bubbleFrame.classList.add("hidden");
      bubbleTimeout = setTimeout(showNext, 3000);
    }, 6000);
  };

  showNext();
}
