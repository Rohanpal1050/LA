import { api } from "./api.js";
import {
  confettiBurst,
  initPetals,
  initClickHearts,
  setupReveal,
  toast,
  toggleMusic,
  playChime,
} from "./effects.js";
import {
  initQuiz,
  initMemory,
  initWheel,
  initCalculator,
  initDateRoulette,
  initTabs,
  refreshLeaderboard,
  getGradient,
  renderWheelSegments,
} from "./games.js";
import { initScratch } from "./scratch.js";

const START = new Date(2020, 7, 1, 0, 0, 0);
let content = null;
let clockTimer = null;
let revealReady = false;
let quoteIndex = 0;
let quoteTimer = null;

const FALLBACK_CAPSULES = [
  {
    id: "offline-c1",
    title: "Always ours",
    unlockDate: "2020-08-01",
    unlockLabel: "1 Aug 2020",
    alwaysOpen: true,
    message: "Even in offline mode, our love story still feels like home.",
  },
  {
    id: "offline-c2",
    title: "A little surprise",
    unlockDate: "2026-08-01",
    unlockLabel: "1 Aug 2026",
    alwaysOpen: true,
    message: "The server may be asleep, but my heart is still choosing you.",
  },
];

const FALLBACK_WHEEL_PRIZES = [
  { label: "Movie night — your pick", emoji: "🎬" },
  { label: "Breakfast in bed", emoji: "🥞" },
  { label: "Dance in the kitchen", emoji: "💃" },
  { label: "One big hug", emoji: "🧸" },
];

/* ---------- Gate & nav ---------- */
function unlockSite() {
  const gate = document.getElementById("gate");
  const site = document.getElementById("site");
  const fab = document.getElementById("fab");

  if (!gate || !site) return;

  gate.classList.add("is-open");
  site.hidden = false;
  if (fab) fab.hidden = false;

  setTimeout(() => {
    gate.setAttribute("aria-hidden", "true");
    gate.style.display = "none";
  }, 850);

  initPetals();
  startClocks();
  requestAnimationFrame(() => setupRevealOnce());
  confettiBurst(40);
  try { playChime(); } catch { /* audio optional */ }
}

document.getElementById("openGate")?.addEventListener("click", unlockSite);

function initNav() {
  const nav = document.getElementById("nav") || document.querySelector(".nav");
  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");

  window.addEventListener(
    "scroll",
    () => nav?.classList.toggle("is-scrolled", window.scrollY > 24),
    { passive: true }
  );

  toggle?.addEventListener("click", () => {
    const open = links.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  links?.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => links.classList.remove("is-open"));
  });

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

/* ---------- Clocks ---------- */
function pad(n) {
  return String(n).padStart(2, "0");
}

function diffParts(from, to) {
  let years = to.getFullYear() - from.getFullYear();
  let months = to.getMonth() - from.getMonth();
  let days = to.getDate() - from.getDate();
  let hours = to.getHours() - from.getHours();
  let minutes = to.getMinutes() - from.getMinutes();
  let seconds = to.getSeconds() - from.getSeconds();

  if (seconds < 0) { seconds += 60; minutes -= 1; }
  if (minutes < 0) { minutes += 60; hours -= 1; }
  if (hours < 0) { hours += 24; days -= 1; }
  if (days < 0) {
    days += new Date(to.getFullYear(), to.getMonth(), 0).getDate();
    months -= 1;
  }
  if (months < 0) { months += 12; years -= 1; }

  return { years, months, days, hours, minutes, seconds };
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function updateTimeTogether() {
  const p = diffParts(START, new Date());
  setText("years", p.years);
  setText("months", p.months);
  setText("days", p.days);
  setText("hours", pad(p.hours));
  setText("minutes", pad(p.minutes));
  setText("seconds", pad(p.seconds));
}

function isAnniversaryDay(now) {
  return now.getMonth() === 7 && now.getDate() === 1;
}

function updateNextAnniversary() {
  const now = new Date();
  const section = document.getElementById("next");
  const title = document.getElementById("nextTitle");
  const eyebrow = document.getElementById("nextEyebrow");

  if (isAnniversaryDay(now)) {
    section?.classList.add("is-today");
    if (eyebrow) eyebrow.textContent = "Today is the day";
    if (title) title.textContent = "Happy anniversary, my love";
    if (section && !section.querySelector(".today-banner")) {
      const banner = document.createElement("p");
      banner.className = "today-banner";
      banner.textContent = "Six years of us — forever and always";
      section.querySelector(".wrap")?.appendChild(banner);
      confettiBurst(80);
    }
    return;
  }

  const year = now.getFullYear();
  let next = new Date(year, 7, 1, 0, 0, 0);
  if (now >= next) next = new Date(year + 1, 7, 1, 0, 0, 0);

  const ms = next - now;
  setText("nextDays", Math.floor(ms / 86400000));
  setText("nextHours", pad(Math.floor((ms % 86400000) / 3600000)));
  setText("nextMinutes", pad(Math.floor((ms % 3600000) / 60000)));
  setText("nextSeconds", pad(Math.floor((ms % 60000) / 1000)));

  const daysLeft = Math.floor(ms / 86400000);
  if (daysLeft === 0 && eyebrow && title) {
    eyebrow.textContent = "Almost here";
    title.textContent = "Our anniversary is tomorrow";
  }
}

function startClocks() {
  updateTimeTogether();
  updateNextAnniversary();
  if (clockTimer) clearInterval(clockTimer);
  clockTimer = setInterval(() => {
    updateTimeTogether();
    updateNextAnniversary();
  }, 1000);
}

/* ---------- Render from content ---------- */
function renderTimeline() {
  const root = document.getElementById("timeline");
  if (!root || !content?.timeline) return;
  root.innerHTML = content.timeline
    .map(
      (item) => `
    <li class="timeline__item reveal-item">
      <span class="timeline__dot" aria-hidden="true">${item.icon || ""}</span>
      <p class="timeline__date">${item.date}</p>
      <h3 class="timeline__title">${item.title}</h3>
      <p class="timeline__desc">${item.description}</p>
    </li>`
    )
    .join("");
}

function renderGallery() {
  const root = document.getElementById("photoGallery");
  if (!root || !content?.memories) return;
  root.innerHTML = content.memories
    .map(
      (m, i) => `
    <button type="button" class="memory reveal-item" data-index="${i}" aria-label="${m.title}">
      <span class="memory__art" style="background:${getGradient(m.gradient ?? i)}" aria-hidden="true"></span>
      <span class="memory__shade" aria-hidden="true"></span>
      <span class="memory__label">${m.title}</span>
    </button>`
    )
    .join("");

  root.onclick = (e) => {
    const btn = e.target.closest(".memory");
    if (!btn) return;
    openLightbox(Number(btn.dataset.index));
  };
}

function openLightbox(index) {
  const item = content?.memories?.[index];
  const lightbox = document.getElementById("lightbox");
  const visual = document.getElementById("lightboxVisual");
  const caption = document.getElementById("lightboxCaption");
  if (!item || !lightbox) return;
  visual.style.background = getGradient(item.gradient ?? index);
  caption.textContent = `${item.title} — ${item.caption}`;
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
}

function initLightbox() {
  const lightbox = document.getElementById("lightbox");
  document.getElementById("lightboxClose")?.addEventListener("click", () => {
    lightbox.hidden = true;
    document.body.style.overflow = "";
  });
  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) {
      lightbox.hidden = true;
      document.body.style.overflow = "";
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox && !lightbox.hidden) {
      lightbox.hidden = true;
      document.body.style.overflow = "";
    }
  });
}

function renderReasons() {
  const root = document.getElementById("reasonsGrid");
  if (!root || !content?.reasons) return;
  root.innerHTML = content.reasons
    .map(
      (r) => `
    <button type="button" class="reason reveal-item" aria-expanded="false">
      <h3 class="reason__title">${r.title}</h3>
      <p class="reason__desc">${r.description}</p>
    </button>`
    )
    .join("");

  root.onclick = (e) => {
    const btn = e.target.closest(".reason");
    if (!btn) return;
    const open = btn.classList.contains("is-open");
    root.querySelectorAll(".reason").forEach((el) => {
      el.classList.remove("is-open");
      el.setAttribute("aria-expanded", "false");
    });
    if (!open) {
      btn.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
      playChime();
    }
  };
}

function renderPlaylist() {
  const root = document.getElementById("playlistGrid");
  if (!root || !content?.playlist) return;
  root.innerHTML = content.playlist
    .map(
      (song, i) => `
    <article class="playlist__card reveal-item" data-index="${i}">
      <span class="playlist__disc" aria-hidden="true"></span>
      <h3 class="playlist__title">${song.title}</h3>
      <p class="playlist__artist">${song.artist}</p>
      <p class="playlist__note">${song.note}</p>
      <button type="button" class="playlist__play" aria-label="Play ${song.title}">▶ Play vibe</button>
    </article>`
    )
    .join("");

  root.querySelectorAll(".playlist__play").forEach((btn, i) => {
    btn.addEventListener("click", () => {
      playChime();
      toast(`Now playing: ${content.playlist[i].title} — our song`, "joy");
      btn.textContent = "♫ Playing...";
      setTimeout(() => { btn.textContent = "▶ Play vibe"; }, 2000);
    });
  });
}

function renderLetter() {
  const letter = content?.letter;
  if (!letter) return;
  setText("letterDate", letter.date);
  setText("letterGreeting", letter.greeting);
  setText("letterSign", letter.signature);
  const body = document.getElementById("letterBody");
  if (body) {
    body.innerHTML = letter.paragraphs.map((p) => `<p>${p}</p>`).join("");
  }
}

function renderCapsules(capsules) {
  const root = document.getElementById("capsuleGrid");
  if (!root) return;
  const now = new Date();
  root.innerHTML = capsules
    .map((c) => {
      const unlock = new Date(c.unlockDate);
      const open = now >= unlock || c.alwaysOpen;
      return `
      <article class="capsule reveal-item ${open ? "is-open" : "is-locked"}" data-id="${c.id}">
        <span class="capsule__icon">${open ? "💌" : "🔒"}</span>
        <h3 class="capsule__title">${c.title}</h3>
        <p class="capsule__meta">${open ? "Unlocked" : `Opens ${c.unlockLabel}`}</p>
        <p class="capsule__body">${open ? c.message : "A secret waiting for the right moment..."}</p>
      </article>`;
    })
    .join("");
}

function initQuoteRotation() {
  const el = document.getElementById("heroQuote");
  const quotes = content?.quotes || [];
  if (!el || !quotes.length) return;

  function showQuote() {
    el.classList.remove("is-visible");
    setTimeout(() => {
      el.textContent = `"${quotes[quoteIndex]}"`;
      el.classList.add("is-visible");
      quoteIndex = (quoteIndex + 1) % quotes.length;
    }, 400);
  }

  showQuote();
  if (quoteTimer) clearInterval(quoteTimer);
  quoteTimer = setInterval(showQuote, 6000);
}

async function loadContent() {
  try {
    content = await api.content();
    await api.visit().catch(() => {});
    return true;
  } catch {
    try {
      const res = await fetch("/data/content.json");
      if (res.ok) {
        content = await res.json();
        toast("Loaded in offline mode — run npm start for full sync", "info");
        return true;
      }
    } catch { /* ignore */ }
    content = null;
    return false;
  }
}

async function loadExtras() {
  try {
    const [capsules, prizes] = await Promise.all([
      fetch("/api/capsules").then((r) => r.json()),
      fetch("/api/spin/prizes").then((r) => r.json()),
    ]);
    renderCapsules(capsules);
    renderWheelSegments(prizes);
    setupRevealOnce(true);
  } catch {
    renderCapsules(content?.capsules || FALLBACK_CAPSULES);
    renderWheelSegments(content?.wheelPrizes || FALLBACK_WHEEL_PRIZES);
    setupRevealOnce(true);
  }
}

function renderOpenWhen() {
  const root = document.getElementById("openWhenGrid");
  if (!root || !content?.openWhen) return;
  root.innerHTML = content.openWhen
    .map(
      (item) => `
    <article class="open-when reveal-item">
      <span class="open-when__tag">${item.when}</span>
      <p class="open-when__msg">${item.message}</p>
    </article>`
    )
    .join("");
}

function initFortune() {
  document.getElementById("fortuneBtn")?.addEventListener("click", async () => {
    const text = document.getElementById("fortuneText");
    const cookie = document.getElementById("fortuneCookie");
    cookie?.classList.add("is-cracking");
    text.textContent = "Cracking...";
    try {
      const { fortune } = await fetch("/api/fortune").then((r) => r.json());
      setTimeout(() => {
        text.textContent = fortune;
        cookie?.classList.remove("is-cracking");
        playChime();
        confettiBurst(15);
      }, 600);
    } catch {
      const local = content?.fortunes || ["You are loved beyond measure."];
      text.textContent = local[Math.floor(Math.random() * local.length)];
      cookie?.classList.remove("is-cracking");
    }
  });
}

function initSecretCode() {
  let buffer = "";
  const code = "FOREVER";
  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input, textarea")) return;
    buffer = (buffer + e.key.toUpperCase()).slice(-code.length);
    if (buffer === code) {
      confettiBurst(120);
      playChime();
      toast("Secret unlocked: You are my forever person.", "joy");
      buffer = "";
    }
  });
}

function initMarquee() {
  const track = document.getElementById("marqueeTrack");
  const items = content?.marquee || content?.quotes || [];
  if (!track || !items.length) return;
  const doubled = [...items, ...items];
  track.innerHTML = doubled.map((t) => `<span class="marquee__item">${t}</span>`).join("");
}

/* ---------- Backend features ---------- */
async function loadStats() {
  const grid = document.getElementById("statsGrid");
  if (!grid) return;
  try {
    const stats = await api.stats();
    grid.innerHTML = stats.facts
      .map(
        (f) => `
      <div class="stats__cell reveal-item">
        <span class="stats__num">${f.stat}</span>
        <span class="stats__label">${f.label}</span>
      </div>`
      )
      .join("");
    grid.innerHTML += `
      <div class="stats__cell reveal-item stats__cell--live">
        <span class="stats__num" id="liveVisits">${stats.visits}</span>
        <span class="stats__label">Times you opened this gift</span>
      </div>`;
  } catch {
    grid.innerHTML = `
      <div class="stats__cell"><span class="stats__num">6</span><span class="stats__label">Years of us</span></div>
      <div class="stats__cell"><span class="stats__num">∞</span><span class="stats__label">Reasons I love you</span></div>`;
  }
}

async function loadReactions() {
  try {
    const reactions = await api.reactions();
    const total = Object.values(reactions).reduce((a, b) => a + b, 0);
    setText("reactionTotal", `${total} hearts sent`);
  } catch {
    setText("reactionTotal", "Send your first heart");
  }
}

function initReactions() {
  document.getElementById("reactionBtns")?.addEventListener("click", async (e) => {
    const btn = e.target.closest("button[data-emoji]");
    if (!btn) return;
    const emoji = btn.dataset.emoji;
    btn.classList.add("is-popped");
    setTimeout(() => btn.classList.remove("is-popped"), 300);
    spawnFloatingEmoji(emoji, btn);
    try {
      const res = await api.react(emoji);
      const total = Object.values(res.all).reduce((a, b) => a + b, 0);
      setText("reactionTotal", `${total} hearts sent`);
    } catch {
      toast("Heart sent with love!", "joy");
    }
  });
}

function spawnFloatingEmoji(emoji, fromEl) {
  const rect = fromEl.getBoundingClientRect();
  const el = document.createElement("span");
  el.className = "float-emoji";
  el.textContent = emoji;
  el.style.left = `${rect.left + rect.width / 2}px`;
  el.style.top = `${rect.top}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1500);
}

async function loadWishes() {
  const wall = document.getElementById("wishesWall");
  if (!wall) return;
  try {
    const wishes = await api.wishes();
    if (!wishes.length) {
      wall.innerHTML = `<p class="wishes__empty">Be the first to write on our wall.</p>`;
      return;
    }
    wall.innerHTML = wishes
      .map(
        (w) => `
      <article class="wish-card reveal-item">
        <p class="wish-card__msg">${escapeHtml(w.message)}</p>
        <footer class="wish-card__foot">
          <span class="wish-card__author">${escapeHtml(w.author)}</span>
          <time class="wish-card__time">${formatDate(w.createdAt)}</time>
        </footer>
      </article>`
      )
      .join("");
    setupRevealOnce(true);
  } catch {
    wall.innerHTML = `<p class="wishes__empty">Start the server to load wishes.</p>`;
  }
}

function initWishForm() {
  document.getElementById("wishForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const author = document.getElementById("wishAuthor").value.trim();
    const message = document.getElementById("wishMessage").value.trim();
    if (!message) return;
    try {
      await api.postWish(author || "Anonymous", message);
      document.getElementById("wishMessage").value = "";
      toast("Your wish is on the wall forever!", "joy");
      confettiBurst(25);
      await loadWishes();
      setupRevealOnce(true);
    } catch {
      toast("Could not save — is the server running?", "info");
    }
  });
}

async function loadPromises() {
  const root = document.getElementById("dreamsList");
  const progress = document.getElementById("dreamsProgress");
  if (!root) return;
  try {
    const promises = await api.promises();
    root.innerHTML = promises
      .map(
        (p) => `
      <li class="dream reveal-item ${p.done ? "is-done" : ""}">
        <label class="dream__check">
          <input type="checkbox" data-id="${p.id}" ${p.done ? "checked" : ""} />
          <span class="dream__mark" aria-hidden="true"></span>
        </label>
        <p>${escapeHtml(p.text)}</p>
      </li>`
      )
      .join("");

    const done = promises.filter((p) => p.done).length;
    if (progress) {
      progress.textContent = `${done} of ${promises.length} dreams lived — ${Math.round((done / promises.length) * 100)}% of forever`;
    }
    setupRevealOnce(true);

    root.querySelectorAll("input[type=checkbox]").forEach((cb) => {
      cb.addEventListener("change", async () => {
        try {
          await api.togglePromise(cb.dataset.id, cb.checked);
          cb.closest(".dream")?.classList.toggle("is-done", cb.checked);
          if (cb.checked) {
            confettiBurst(15);
            playChime();
            toast("One more dream checked off together!", "joy");
          }
          await loadPromises();
        } catch {
          cb.checked = !cb.checked;
          toast("Could not save — try again", "info");
        }
      });
    });
  } catch {
    root.innerHTML = `<li class="dream"><p>Start the server to sync our dreams.</p></li>`;
  }
}

function initComplimentJar() {
  document.getElementById("jarBtn")?.addEventListener("click", async () => {
    const box = document.getElementById("jarBox");
    const text = document.getElementById("jarText");
    box?.classList.add("is-shaking");
    text.textContent = "Shaking love into words...";
    try {
      const { compliment } = await api.compliment();
      setTimeout(() => {
        box?.classList.remove("is-shaking");
        text.textContent = compliment;
        confettiBurst(20);
        playChime();
      }, 700);
    } catch {
      box?.classList.remove("is-shaking");
      text.textContent = "You are the most beautiful part of my every day.";
    }
  });
}

function initSurprises() {
  document.getElementById("heroSurprise")?.addEventListener("click", () => {
    confettiBurst(100);
    playChime();
    toast("Surprise! You are the best thing that ever happened to me.", "joy");
    document.getElementById("play")?.scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("fabConfetti")?.addEventListener("click", () => confettiBurst(60));
  document.getElementById("fabMusic")?.addEventListener("click", () => {
    const on = toggleMusic();
    document.getElementById("fabMusic").classList.toggle("is-active", on);
  });
  document.getElementById("fabTop")?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

async function checkServer() {
  const el = document.getElementById("serverStatus");
  if (!el) return;
  try {
    const health = await api.health();
    el.textContent = health.message;
    el.classList.add("is-online");
  } catch {
    el.textContent = "Offline mode — run npm start for full magic";
    el.classList.add("is-offline");
  }
}

/* ---------- Helpers ---------- */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function setupRevealOnce(force = false) {
  if (revealReady && !force) return;
  if (!force) revealReady = true;
  document.querySelectorAll(".letter__body p").forEach((el, i) => {
    el.style.transitionDelay = `${i * 0.12}s`;
  });
  setupReveal();
}

/* ---------- Boot ---------- */
async function boot() {
  initNav();
  initLightbox();
  initClickHearts();
  initReactions();
  initWishForm();
  initComplimentJar();
  initSurprises();
  initTabs();
  initFortune();
  initSecretCode();

  await loadContent();
  await loadExtras();

  if (content) {
    renderTimeline();
    renderGallery();
    renderReasons();
    renderPlaylist();
    renderLetter();
    renderOpenWhen();
    initQuoteRotation();
    initMarquee();
    initQuiz(content.quiz);
    initMemory(content.memoryCards);
    setupRevealOnce(true);
  }

  initWheel();
  initCalculator();
  initDateRoulette();
  initScratch();

  await Promise.all([
    loadStats(),
    loadReactions(),
    loadWishes(),
    loadPromises(),
    refreshLeaderboard(),
    checkServer(),
  ]);
}

boot().catch(() => toast("Something went wrong — refresh and try again", "info"));
