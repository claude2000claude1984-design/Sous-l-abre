(function () {
  const keys = Object.keys(CATEGORIES);
  let activeCat = "motivation";
  let itemIndex = 0;
  let favorites = [];

  const tabsEl = document.getElementById("tabs");
  const quoteEl = document.getElementById("quote-text");
  const sigInput = document.getElementById("signature");
  const sigDisplay = document.getElementById("sig-display");
  const cardBar = document.getElementById("card-bar");
  const favListEl = document.getElementById("fav-list");
  const favItemsEl = document.getElementById("fav-items");
  const favCountEl = document.getElementById("fav-count");
  const copyBtn = document.getElementById("copy-btn");
  const dayIcon = document.getElementById("daytime-icon");

  function pickRandom(list, avoid) {
    if (list.length === 1) return 0;
    let idx = avoid;
    while (idx === avoid) idx = Math.floor(Math.random() * list.length);
    return idx;
  }

  function renderTabs() {
    tabsEl.innerHTML = "";
    keys.forEach((key) => {
      const btn = document.createElement("button");
      btn.className = "tab" + (key === activeCat ? " active" : "");
      btn.textContent = CATEGORIES[key].label;
      btn.style.background = key === activeCat ? CATEGORIES[key].color : "rgba(255,255,255,0.6)";
      btn.style.borderColor = key === activeCat ? CATEGORIES[key].color : "rgba(91,70,54,0.2)";
      btn.onclick = () => {
        activeCat = key;
        itemIndex = Math.floor(Math.random() * CATEGORIES[key].items.length);
        renderAll();
      };
      tabsEl.appendChild(btn);
    });
  }

  function currentText() {
    return CATEGORIES[activeCat].items[itemIndex];
  }

  function fullMessage() {
    const sig = sigInput.value.trim();
    return sig ? currentText() + "\n\n" + sig : currentText();
  }

  function renderCard() {
    quoteEl.textContent = currentText();
    cardBar.style.background = CATEGORIES[activeCat].color;
    const sig = sigInput.value.trim();
    if (sig) {
      sigDisplay.style.display = "block";
      sigDisplay.textContent = sig;
      sigDisplay.style.color = CATEGORIES[activeCat].color;
    } else {
      sigDisplay.style.display = "none";
    }
  }

  function renderAll() {
    renderTabs();
    renderCard();
  }

  document.getElementById("generate-btn").addEventListener("click", () => {
    itemIndex = pickRandom(CATEGORIES[activeCat].items, itemIndex);
    renderCard();
    resetCopyState();
  });

  sigInput.addEventListener("input", renderCard);

  function resetCopyState() {
    copyBtn.textContent = "Copier";
  }

  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(fullMessage());
      copyBtn.textContent = "Copié ✓";
      setTimeout(resetCopyState, 2000);
    } catch (e) {
      // fallback: select text via temp textarea
      const ta = document.createElement("textarea");
      ta.value = fullMessage();
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      copyBtn.textContent = "Copié ✓";
      setTimeout(resetCopyState, 2000);
    }
  });

  document.getElementById("fav-btn").addEventListener("click", () => {
    const msg = fullMessage();
    if (!favorites.includes(msg)) {
      favorites.unshift(msg);
      favorites = favorites.slice(0, 20);
      renderFavorites();
    }
  });

  function renderFavorites() {
    if (favorites.length === 0) {
      favListEl.style.display = "none";
      return;
    }
    favListEl.style.display = "block";
    favCountEl.textContent = "Mes favoris (" + favorites.length + ")";
    favItemsEl.innerHTML = "";
    favorites.forEach((f) => {
      const div = document.createElement("div");
      div.className = "fav-item";
      div.textContent = f;
      favItemsEl.appendChild(div);
    });
  }

  function setDayIcon() {
    const h = new Date().getHours();
    const isNight = h < 6 || h >= 19;
    dayIcon.innerHTML = isNight
      ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M21 12.8A9 9 0 1111.2 3 7 7 0 0021 12.8z" fill="#1F3A4D"/></svg>'
      : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="5" fill="#D4A017"/><g stroke="#D4A017" stroke-width="2" stroke-linecap="round"><line x1="12" y1="1" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="23"/><line x1="1" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="23" y2="12"/></g></svg>';
  }

  setDayIcon();
  itemIndex = Math.floor(Math.random() * CATEGORIES[activeCat].items.length);
  renderAll();

  // --- PWA install prompt ---
  let deferredPrompt;
  const banner = document.getElementById("install-banner");
  const installBtn = document.getElementById("install-btn");

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    banner.style.display = "flex";
  });

  installBtn.addEventListener("click", async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    banner.style.display = "none";
  });

  window.addEventListener("appinstalled", () => {
    banner.style.display = "none";
  });

  // Register service worker for offline installability
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }
})();
