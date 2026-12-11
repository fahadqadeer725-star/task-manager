
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";


const firebaseConfig = {
  apiKey: "AIzaSyDXE0WwefVlaW_cl1hsfu5zTW5ppB5xse0",
  authDomain: "task-manager-web-7a105.firebaseapp.com",
  projectId: "task-manager-web-7a105",
  storageBucket: "task-manager-web-7a105.firebasestorage.app",
  messagingSenderId: "353644558464",
  appId: "1:353644558464:web:59a01642cd357e09ab4e65",
  measurementId: "G-S7VQWJQB37"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const loginScreen = document.getElementById("loginScreen");
const userBar = document.getElementById("userBar");
let currentUser = null;

window.cloudSave = function (tasks) {
  if (!currentUser) {
    return;
  }

  setDoc(doc(db, "users", currentUser.uid), {
    tasks: tasks,
    updatedAt: Date.now()
  }).catch(function (error) {
    console.log("Cloud save failed", error);
  });
};

onAuthStateChanged(auth, async function (user) {
  currentUser = user;

  if (user) {
    localStorage.removeItem("guest");
    loginScreen.hidden = true;
    userBar.hidden = false;
    document.getElementById("userName").textContent = user.displayName || user.email;
    document.getElementById("userPhoto").src = user.photoURL || "";

    try {
      const snap = await getDoc(doc(db, "users", user.uid));

      if (snap.exists()) {
        window.setTasks(snap.data().tasks || []);
      } else {
        window.cloudSave(window.getTasks());
      }
    } catch (error) {
      console.log("Cloud load failed", error);
    }
  } else {
    userBar.hidden = true;
    loginScreen.hidden = localStorage.getItem("guest") === "true";
  }
});

document.getElementById("googleBtn").addEventListener("click", function () {
  signInWithPopup(auth, new GoogleAuthProvider()).catch(function (error) {
    alert("Login failed: " + error.code);
  });
});

document.getElementById("guestBtn").addEventListener("click", function () {
  localStorage.setItem("guest", "true");
  loginScreen.hidden = true;
});

document.getElementById("logoutBtn").addEventListener("click", function () {
  signOut(auth).then(function () {
    window.setTasks([]);
  });
});
const googleSwitchBtn = document.getElementById("googleSwitchBtn");
googleSwitchBtn?.addEventListener("click", async () => {
  localStorage.clear();
  sessionStorage.clear();
  try {
    if (typeof auth !== "undefined" && auth.currentUser) {
      await signOut(auth);
    }
  } catch (e) {}
  const loginEl = document.getElementById("loginScreen");
  if (loginEl) {
    loginEl.classList.remove("hidden");
    loginEl.style.display = "flex";
  }
});
document.addEventListener("DOMContentLoaded", () => {
  const googleSwitchBtn = document.getElementById("googleSwitchBtn");
  const loginScreen = document.getElementById("loginScreen");

  googleSwitchBtn?.addEventListener("click", async (e) => {
    e.preventDefault();

    try {
      localStorage.removeItem("guestMode");
      localStorage.removeItem("isGuest");
      localStorage.removeItem("guest");
    } catch (_) {}

    if (loginScreen) {
      loginScreen.classList.remove("hidden");
      loginScreen.style.display = "flex";
    }
  });
});
document.addEventListener("click", async (e) => {
  const btn = e.target.closest("#googleSwitchBtn");
  if (!btn) return;

  e.preventDefault();

  try {
    localStorage.clear();
    sessionStorage.clear();
  } catch (_) {}

  try {
    if (typeof auth !== "undefined" && auth.currentUser && typeof signOut === "function") {
      await signOut(auth);
    }
    if (
      typeof signInWithPopup === "function" &&
      typeof auth !== "undefined" &&
      typeof googleProvider !== "undefined"
    ) {
      await signInWithPopup(auth, googleProvider);
      return;
    }
  } catch (err) {
    console.error("Switch sign-in error:", err);
  }

  const loginEl = document.getElementById("loginScreen");
  if (loginEl) {
    loginEl.classList.remove("hidden");
    loginEl.style.display = "flex";
    loginEl.style.position = "fixed";
    loginEl.style.inset = "0";
    loginEl.style.zIndex = "9999";
  }
});