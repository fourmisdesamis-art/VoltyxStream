import { db, auth } from "./firebase-config.js";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  doc,
  getDoc,
  setDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const loginScreen = document.getElementById("login-screen");
const dashboard = document.getElementById("dashboard");
const loginError = document.getElementById("login-error");

const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginBtn = document.getElementById("login-btn");

const titleInput = document.getElementById("title-input");
const subtitleInput = document.getElementById("subtitle-input");
const descInput = document.getElementById("desc-input");
const bgInput = document.getElementById("bg-input");
const charInput = document.getElementById("char-input");
const countdownInput = document.getElementById("countdown-input");
const bubbleColorInput = document.getElementById("bubble-color-input");
const nameColorInput = document.getElementById("name-color-input");

const quotesList = document.getElementById("quotes-list");
const addQuoteBtn = document.getElementById("add-quote");
const saveBtn = document.getElementById("save-btn");
const logoutBtn = document.getElementById("logout-btn");

let quotes = [];

loginBtn.addEventListener("click", async () => {
  try {
    await signInWithEmailAndPassword(auth, emailInput.value, passwordInput.value);
  } catch (e) {
    loginError.textContent = "Identifiants invalides";
  }
});

logoutBtn.addEventListener("click", () => signOut(auth));

onAuthStateChanged(auth, async (user) => {
  if (user) {
    loginScreen.classList.add("hidden");
    dashboard.classList.remove("hidden");
    await loadConfig();
  } else {
    loginScreen.classList.remove("hidden");
    dashboard.classList.add("hidden");
  }
});

async function loadConfig() {
  const ref = doc(db, "config", "main");
  const snap = await getDoc(ref);
  if (!snap.exists()) return;

  const data = snap.data();

  titleInput.value = data.title || "";
  subtitleInput.value = data.subtitle || "";
  descInput.value = data.description || "";
  bgInput.value = data.backgroundUrl || "";
  charInput.value = data.characterUrl || "";
  bubbleColorInput.value = data.bubbleFrameColor || "#ff5fa2";
  nameColorInput.value = data.nameFrameColor || "#ff5fa2";
  countdownInput.value = data.countdownTarget
    ? new Date(data.countdownTarget).toISOString().slice(0, 16)
    : "";

  quotes = data.quotes || [];
  renderQuotes();
}

function renderQuotes() {
  quotesList.innerHTML = "";
  quotes.forEach((q, i) => {
    const row = document.createElement("div");
    row.className = "quote-row";

    const nameInput = document.createElement("input");
    nameInput.placeholder = "Nom";
    nameInput.value = q.name || "";
    nameInput.oninput = () => (quotes[i].name = nameInput.value);

    const descInputQ = document.createElement("input");
    descInputQ.placeholder = "Description (ex: Assistant du Père Noël)";
    descInputQ.value = q.description || "";
    descInputQ.oninput = () => (quotes[i].description = descInputQ.value);

    const textInput = document.createElement("input");
    textInput.placeholder = "Phrase";
    textInput.value = q.text || "";
    textInput.oninput = () => (quotes[i].text = textInput.value);

    const delBtn = document.createElement("button");
    delBtn.textContent = "🗑";
    delBtn.onclick = () => {
      quotes.splice(i, 1);
      renderQuotes();
    };

    row.append(nameInput, descInputQ, textInput, delBtn);
    quotesList.appendChild(row);
  });
}

addQuoteBtn.addEventListener("click", () => {
  quotes.push({ name: "Lutin", description: "Assistant du Père Noël", text: "" });
  renderQuotes();
});

saveBtn.addEventListener("click", async () => {
  const ref = doc(db, "config", "main");
  await setDoc(ref, {
    title: titleInput.value,
    subtitle: subtitleInput.value,
    description: descInput.value,
    backgroundUrl: bgInput.value,
    characterUrl: charInput.value,
    bubbleFrameColor: bubbleColorInput.value,
    nameFrameColor: nameColorInput.value,
    countdownTarget: countdownInput.value
      ? new Date(countdownInput.value).toISOString()
      : null,
    quotes
  }, { merge: true });

  alert("Configuration enregistrée !");
});
