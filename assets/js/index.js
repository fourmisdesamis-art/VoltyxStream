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
const chatMessagesEl = document.getElementById("chat-messages");

let countdownInterval = null;
let bubbleTimeout = null;
let lastQuoteIndex = -1;
let quotes = [];

const configRef = doc(db, "config", "main");

onSnapshot(configRef, (snap) => {
  if (!snap.exists()) return;
  const data = snap.data();

  titleEl.textContent = data.title || "Titre";
  subtitleEl.textContent = data.subtitle || "";
  descEl.textContent = data.description || "Le live commence dans";

  if (data.backgroundUrl) bgEl.style.backgroundImage = `url(${data.backgroundUrl})`;
  if (data.characterUrl) characterEl.src = data.characterUrl;

  if (data.bubbleFrameColor) {
    document.documentElement.style.setProperty("--frame-color", data.bubbleFrameColor);
    document.documentElement.style.setProperty("--frame-glow", hexToGlow(data.bubbleFrameColor));
  }
  if (data.nameFrameColor) {
    document.documentElement.style.setProperty("--name-frame-color", data.nameFrameColor);
    document.documentElement.style.setProperty("--name-frame-glow", hexToGlow(data.nameFrameColor));
  }

  startCountdown(data.countdownTarget);

  quotes = data.quotes || [];
  if (quotes.length) startQuotes();

  if (data.chatUrl) startChat(data.chatUrl);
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

    countdownEl.textContent = h > 0
      ? `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
      : `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  update();
  countdownInterval = setInterval(update, 1000);
}

function startQuotes() {
  if (bubbleTimeout) clearTimeout(bubbleTimeout);

  const showNext = () => {
    let index = Math.floor(Math.random() * quotes.length);
    if (quotes.length > 1 && index === lastQuoteIndex) index = (index + 1) % quotes.length;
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

// ---------- CHAT LIVE ----------
function startChat(url) {
  const messagesEl = chatMessagesEl;
  messagesEl.innerHTML = "";

  // Détection Twitch
  const twitchMatch = url.match(/twitch\.tv\/([a-zA-Z0-9_]+)/);
  if (twitchMatch) {
    const channel = twitchMatch[1].toLowerCase();
    const ws = new WebSocket("wss://irc-ws.chat.twitch.tv:443");

    ws.onopen = () => {
      ws.send("PASS SCHMOOPIIE");
      ws.send("NICK justinfan12345");
      ws.send(`JOIN #${channel}`);
    };

    ws.onmessage = (event) => {
      const lines = event.data.split("\r\n");
      lines.forEach((line) => {
        if (line.includes("PRIVMSG")) {
          const match = line.match(/^:(\w+)!.*PRIVMSG\s+#\w+\s+:(.*)$/);
          if (match) addChatMessage(match[1], match[2]);
        }
      });
    };
    return;
  }

  // Détection YouTube
  const ytMatch = url.match(/youtube\.com\/watch\?v=([a-zA-Z0-9_-]+)/) ||
                  url.match(/youtu\.be\/([a-zA-Z0-9_-]+)/);
  if (ytMatch) {
    const videoId = ytMatch[1];
    // YouTube chat nécessite une API key pour être lu en live.
    // On affiche un message d'info à la place.
    addChatMessage("Système", "Chat YouTube connecté (API requise pour lecture live)");
    return;
  }
}

function addChatMessage(author, text) {
  const msg = document.createElement("div");
  msg.className = "chat-message";
  msg.innerHTML = `<span class="author">${author}</span>${text}`;
  chatMessagesEl.appendChild(msg);

  // Garder seulement 8 messages max
  while (chatMessagesEl.children.length > 8) {
    chatMessagesEl.removeChild(chatMessagesEl.firstChild);
  }
}
