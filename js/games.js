import { api } from "./api.js";
import { confettiBurst, playChime, toast } from "./effects.js";

const GRADIENTS = [
  "radial-gradient(circle at 30% 30%, #fff 0 8%, transparent 9%), radial-gradient(circle at 70% 25%, rgba(255,255,255,0.5) 0 5%, transparent 6%), linear-gradient(145deg, #c45c7a, #8e2a46 45%, #5c3a45)",
  "radial-gradient(ellipse at 50% 80%, #f6d5de 0%, transparent 55%), linear-gradient(160deg, #e8d4b0, #b83b5e 60%, #2a161c)",
  "repeating-linear-gradient(135deg, rgba(255,255,255,0.08) 0 2px, transparent 2px 12px), linear-gradient(200deg, #f2b8c6, #b8925a 50%, #8e2a46)",
  "radial-gradient(circle at 50% 40%, rgba(255,247,249,0.35), transparent 40%), linear-gradient(180deg, #5c3a45, #b83b5e 40%, #f6d5de)",
  "linear-gradient(45deg, transparent 48%, rgba(255,255,255,0.15) 49% 51%, transparent 52%), linear-gradient(160deg, #8e2a46, #2a161c 40%, #b8925a)",
  "radial-gradient(circle at 20% 80%, #e8d4b0, transparent 35%), radial-gradient(circle at 80% 20%, #f6d5de, transparent 30%), linear-gradient(135deg, #b83b5e, #5c3a45)",
];

export function getGradient(i) {
  return GRADIENTS[i % GRADIENTS.length];
}

/* ---------- Quiz ---------- */
let qIndex = 0;
let score = 0;
let answered = false;
let quizData = [];

export function initQuiz(quiz) {
  quizData = quiz;
  qIndex = 0;
  score = 0;
  loadQuestion();
  document.getElementById("notesReset")?.addEventListener("click", resetQuiz);
}

function loadQuestion() {
  const panel = document.getElementById("notesPanel");
  const result = document.getElementById("notesResult");
  if (qIndex >= quizData.length) {
    showQuizResult();
    return;
  }
  panel.hidden = false;
  result.hidden = true;
  answered = false;
  const q = quizData[qIndex];
  document.getElementById("notesProgress").textContent = `Question ${qIndex + 1} of ${quizData.length}`;
  document.getElementById("notesQuestion").textContent = q.question;
  const opts = document.getElementById("notesOptions");
  opts.innerHTML = "";
  q.options.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "notes__option";
    btn.textContent = opt;
    btn.addEventListener("click", () => selectAnswer(i));
    opts.appendChild(btn);
  });
}

function selectAnswer(selected) {
  if (answered) return;
  answered = true;
  const q = quizData[qIndex];
  document.querySelectorAll(".notes__option").forEach((btn, i) => {
    btn.disabled = true;
    if (i === q.correct) btn.classList.add("is-correct");
    else if (i === selected) btn.classList.add("is-wrong");
  });
  if (selected === q.correct) score += 1;
  setTimeout(() => {
    qIndex += 1;
    loadQuestion();
  }, 900);
}

function showQuizResult() {
  document.getElementById("notesPanel").hidden = true;
  const result = document.getElementById("notesResult");
  result.hidden = false;
  const title = document.getElementById("notesResultTitle");
  const text = document.getElementById("notesResultText");
  if (score === quizData.length) {
    title.textContent = "Perfect — you know us by heart!";
    text.textContent = "Every answer bloomed true. Here is to forever, my love.";
    confettiBurst(60);
    playChime();
  } else if (score >= Math.ceil(quizData.length / 2)) {
    title.textContent = "Beautifully close!";
    text.textContent = "You know our story well. The rest we keep writing together.";
  } else {
    title.textContent = "Come closer";
    text.textContent = "Our story is still unfolding — and I cannot wait to tell you more.";
  }
  api.postScore("Love Quiz", score * 100, "Us").catch(() => {});
  refreshLeaderboard();
}

function resetQuiz() {
  qIndex = 0;
  score = 0;
  loadQuestion();
}

/* ---------- Memory Match ---------- */
let memoryCards = [];
let flipped = [];
let moves = 0;
let lock = false;
let memoryBest = Infinity;
let memoryWon = false;

export function initMemory(cards) {
  memoryCards = cards;
  document.getElementById("memoryReset")?.addEventListener("click", startMemory);
  startMemory();
}

function startMemory() {
  memoryWon = false;
  moves = 0;
  flipped = [];
  lock = false;
  document.getElementById("memoryMoves").textContent = "0";
  const board = document.getElementById("memoryBoard");
  const pairs = [...memoryCards, ...memoryCards]
    .sort(() => Math.random() - 0.5)
    .map((c, i) => ({ ...c, uid: i, matched: false }));

  board.innerHTML = "";
  pairs.forEach((card) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "memory-card";
    el.dataset.uid = card.uid;
    el.innerHTML = `<span class="memory-card__back">?</span><span class="memory-card__front">${card.emoji}</span>`;
    el.addEventListener("click", () => flipCard(el, card, pairs));
    board.appendChild(el);
  });
}

function flipCard(el, card, pairs) {
  if (lock || el.classList.contains("is-flipped") || el.classList.contains("is-matched")) return;
  el.classList.add("is-flipped");
  flipped.push({ el, card });

  if (flipped.length === 2) {
    moves += 1;
    document.getElementById("memoryMoves").textContent = moves;
    lock = true;
    const [a, b] = flipped;
    if (a.card.id === b.card.id) {
      a.el.classList.add("is-matched");
      b.el.classList.add("is-matched");
      flipped = [];
      lock = false;
      playChime();
      const matched = document.querySelectorAll(".memory-card.is-matched").length;
      if (matched === pairs.length && !memoryWon) {
        memoryWon = true;
        onMemoryWin();
      }
    } else {
      setTimeout(() => {
        a.el.classList.remove("is-flipped");
        b.el.classList.remove("is-flipped");
        flipped = [];
        lock = false;
      }, 700);
    }
  }
}

function onMemoryWin() {
  confettiBurst(50);
  toast(`You did it in ${moves} moves!`, "joy");
  if (moves < memoryBest) {
    memoryBest = moves;
    document.getElementById("memoryBest").textContent = moves;
  }
  const pts = Math.max(100, 500 - moves * 10);
  api.postScore("Memory Match", pts, "Us").catch(() => {});
  refreshLeaderboard();
}

/* ---------- Wheel ---------- */
let spinning = false;

export function renderWheelSegments(prizes) {
  const disc = document.getElementById("wheelDisc");
  if (!disc || !prizes?.length) return;
  const n = prizes.length;
  const slice = 360 / n;
  const colors = ["#b83b5e", "#8e2a46", "#b8925a", "#5c3a45", "#c45c7a", "#e8d4b0"];
  disc.innerHTML = prizes
    .map((p, i) => {
      const rot = i * slice;
      const bg = colors[i % colors.length];
      return `<div class="wheel__slice" style="--rot:${rot}deg;--slice:${slice}deg;background:${bg}"><span>${p.emoji || "💕"}</span></div>`;
    })
    .join("");
}

export function initWheel() {
  document.getElementById("spinBtn")?.addEventListener("click", spinWheel);
}

async function spinWheel() {
  if (spinning) return;
  spinning = true;
  const disc = document.getElementById("wheelDisc");
  const result = document.getElementById("wheelResult");
  result.textContent = "Spinning...";
  const turns = 4 + Math.random() * 3;
  const deg = turns * 360 + Math.random() * 360;
  disc.style.transform = `rotate(${deg}deg)`;
  try {
    const prize = await api.spin();
    setTimeout(() => {
      result.textContent = `${prize.emoji} ${prize.label}`;
      confettiBurst(30);
      playChime();
      spinning = false;
    }, 3200);
  } catch {
    result.textContent = "Spin again — love is worth retrying!";
    spinning = false;
  }
}

/* ---------- Love calculator ---------- */
export function initCalculator() {
  document.getElementById("calcBtn")?.addEventListener("click", runCalc);
}

function runCalc() {
  const n1 = document.getElementById("calcName1").value.trim() || "Rohan";
  const n2 = document.getElementById("calcName2").value.trim() || "Love";
  const combined = (n1 + n2 + "forever2020").toLowerCase();
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    hash = combined.charCodeAt(i) + ((hash << 5) - hash);
  }
  const pct = 85 + (Math.abs(hash) % 16);
  const meter = document.getElementById("calcMeter");
  const fill = document.getElementById("calcFill");
  const pctEl = document.getElementById("calcPct");
  const msg = document.getElementById("calcMsg");
  meter.hidden = false;
  fill.style.width = "0%";
  pctEl.textContent = "0%";
  requestAnimationFrame(() => {
    fill.style.width = `${pct}%`;
    pctEl.textContent = `${pct}%`;
  });
  const msgs = [
    "Off the charts — the universe agrees!",
    "Soulmate levels detected. Obviously.",
    "Scientists are baffled by this much love.",
    "100% would propose again. Every time.",
  ];
  msg.textContent = msgs[pct % msgs.length];
  if (pct >= 98) {
    confettiBurst(40);
    playChime();
  }
}

/* ---------- Date roulette ---------- */
export function initDateRoulette() {
  document.getElementById("dateSpin")?.addEventListener("click", async () => {
    const display = document.getElementById("dateDisplay");
    display.classList.add("is-spinning");
    display.textContent = "Choosing something magical...";
    try {
      const { idea } = await api.dateIdea();
      setTimeout(() => {
        display.classList.remove("is-spinning");
        display.textContent = idea;
        toast("Date idea locked in!", "joy");
      }, 1200);
    } catch {
      display.textContent = "A surprise walk — hand in hand.";
      display.classList.remove("is-spinning");
    }
  });
}

/* ---------- Tabs ---------- */
export function initTabs() {
  document.querySelectorAll(".tabs__btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = btn.dataset.tab;
      document.querySelectorAll(".tabs__btn").forEach((b) => b.classList.toggle("is-active", b === btn));
      document.querySelectorAll(".tab-panel").forEach((p) => {
        const active = p.id === `tab-${tab}`;
        p.classList.toggle("is-active", active);
        p.hidden = !active;
      });
    });
  });
}

/* ---------- Leaderboard ---------- */
export async function refreshLeaderboard() {
  const list = document.getElementById("leaderboard");
  if (!list) return;
  try {
    const scores = await api.scores();
    if (!scores.length) {
      list.innerHTML = "<li class='leaderboard__empty'>Play a game to appear here!</li>";
      return;
    }
    list.innerHTML = scores
      .slice(0, 8)
      .map(
        (s) =>
          `<li><span class="leaderboard__game">${s.game}</span><span class="leaderboard__score">${s.score} pts</span><span class="leaderboard__who">${s.player}</span></li>`
      )
      .join("");
  } catch {
    list.innerHTML = "<li class='leaderboard__empty'>Start the server to save scores</li>";
  }
}

export { GRADIENTS };
