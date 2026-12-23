// assets/js/firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDO85fLzDuJvwB9VCD-GOYbfnkkWRpUMWM",
  authDomain: "voltyxstream.firebaseapp.com",
  projectId: "voltyxstream",
  storageBucket: "voltyxstream.firebasestorage.app",
  messagingSenderId: "499102931944",
  appId: "1:499102931944 :web :afb3b1a0940797667f625d"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
