import { db } from "./firebase-config.js";
import { doc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const titleEl = document.getElementById("title");
const descEl = document.getElementById("description");
const bgEl = document.getElementById("background");
const countdownEl = document.getElementById("countdown");
const characterEl = document.getElementById("character");
const bubbleEl = document.getElementById("bubble");
const bubbleNameEl = document.getElementById("bubble-name");
const bubbleTextEl = document.getElementById("bubble-text");
const chatFrame = document.getElementById("chat-frame");

let countdownInterval = null;
let bubbleTimeout = null;
let lastQuoteIndex = -1;

// --- Écoute du document de configuration ---
const configRef = doc(db, "config", "main");
onSnapshot(configRef, (snap) => {
  if (!snap.exists()) return;
  const data = snap.data();

  titleEl.textContent = data.title || "";
  descEl.textContent = data.description || "";

  if (data.backgroundUrl) {
    bgEl.style.backgroundImage = `url(${data.backgroundUrl})`;
  }

  if (data.characterUrl) {
    characterEl.src = data.characterUrl;
  }

  if (data.chatUrl) {
    chatFrame.src = data.chatUrl;
  } else {
    chatFrame.src = "about:blank";
  }

  startCountdown(data.countdownTarget);
  startQuotes(data.quotes || []);
});

// --- Compte à rebours ---
function startCountdown(targetTimestamp) {
  if (countdownInterval) clearInterval(countdownInterval);
  if (!targetTimestamp) return;

  const target = new Date(targetTimestamp).getTime();

  const update = () => {
    const now = Date.now();
    const diff = target - now;

    if (diff <= 0) {
      countdownEl.textContent = "00:00:00";
      return;
    }

    const h = Math.floor(diff / (1000 * 60 * 60));
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);

    countdownEl.textContent =
      `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  update();
  countdownInterval = setInterval(update, 1000);
}

// --- Messages du personnage ---
function startQuotes(quotes) {
  if (bubbleTimeout) clearTimeout(bubbleTimeout);
  if (!quotes.length) return;

  const showNext = () => {
    let index = Math.floor(Math.random() * quotes.length);
    if (quotes.length > 1 && index === lastQuoteIndex) {
      index = (index + 1) % quotes.length;
    }
    lastQuoteIndex = index;

    bubbleNameEl.textContent = quotes[index].name || "Lutin";
    bubbleTextEl.textContent = quotes[index].text || "";
    bubbleEl.classList.remove("hidden");

    bubbleTimeout = setTimeout(() => {
      bubbleEl.classList.add("hidden");
      bubbleTimeout = setTimeout(showNext, 3000);
    }, 6000);
  };

  showNext();
}
