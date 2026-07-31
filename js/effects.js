export function toast(message, type = "info") {
  const root = document.getElementById("toasts");
  if (!root) return;
  const el = document.createElement("div");
  el.className = `toast toast--${type}`;
  el.textContent = message;
  root.appendChild(el);
  requestAnimationFrame(() => el.classList.add("is-visible"));
  setTimeout(() => {
    el.classList.remove("is-visible");
    setTimeout(() => el.remove(), 400);
  }, 3200);
}

export function confettiBurst(count = 80) {
  const layer = document.getElementById("confetti");
  if (!layer) return;
  const colors = ["#b83b5e", "#e8d4b0", "#f6d5de", "#8e2a46", "#fff"];
  for (let i = 0; i < count; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDuration = `${1.2 + Math.random() * 2}s`;
    piece.style.animationDelay = `${Math.random() * 0.4}s`;
    piece.style.transform = `rotate(${Math.random() * 360}deg)`;
    layer.appendChild(piece);
    setTimeout(() => piece.remove(), 3500);
  }
}

export function initPetals() {
  const canvas = document.getElementById("petals");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let w = 0;
  let h = 0;
  let petals = [];
  let raf = 0;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }

  function makePetal() {
    return {
      x: Math.random() * w,
      y: Math.random() * -h,
      r: 4 + Math.random() * 7,
      speed: 0.4 + Math.random() * 1.1,
      drift: -0.4 + Math.random() * 0.8,
      spin: Math.random() * Math.PI * 2,
      spinSpeed: 0.01 + Math.random() * 0.02,
      alpha: 0.25 + Math.random() * 0.4,
    };
  }

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.spin);
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = "#b83b5e";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(p.r, -p.r, p.r * 1.4, p.r * 0.3, 0, p.r * 1.4);
    ctx.bezierCurveTo(-p.r * 1.4, p.r * 0.3, -p.r, -p.r, 0, 0);
    ctx.fill();
    ctx.restore();
  }

  function tick() {
    ctx.clearRect(0, 0, w, h);
    petals.forEach((p) => {
      p.y += p.speed;
      p.x += Math.sin(p.spin) * p.drift * 0.4;
      p.spin += p.spinSpeed;
      if (p.y > h + 20) {
        p.y = -20;
        p.x = Math.random() * w;
      }
      drawPetal(p);
    });
    raf = requestAnimationFrame(tick);
  }

  resize();
  petals = Array.from({ length: reduce ? 0 : Math.min(32, Math.floor(w / 40)) }, makePetal);
  window.addEventListener("resize", resize);
  if (!reduce) tick();

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else if (!reduce) tick();
  });
}

export function initClickHearts() {
  document.addEventListener("click", (e) => {
    if (e.target.closest("button, a, input, textarea, .memory-card, .notes__option")) return;
    const heart = document.createElement("span");
    heart.className = "click-heart";
    heart.style.left = `${e.clientX}px`;
    heart.style.top = `${e.clientY}px`;
    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 900);
  });
}

let audioCtx = null;
let musicOn = false;
let musicInterval = null;

const notes = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88];

function playTone(freq, duration = 0.3) {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

export function toggleMusic() {
  musicOn = !musicOn;
  if (musicOn) {
    let i = 0;
    playTone(notes[0], 0.5);
    musicInterval = setInterval(() => {
      i = (i + 1) % notes.length;
      playTone(notes[i], 0.4);
    }, 900);
    toast("Soft melody on — our love soundtrack", "joy");
  } else {
    clearInterval(musicInterval);
    musicInterval = null;
    toast("Music paused", "info");
  }
  return musicOn;
}

export function playChime() {
  notes.forEach((n, i) => setTimeout(() => playTone(n, 0.25), i * 120));
}

export function setupReveal() {
  const items = document.querySelectorAll(".reveal-item, .reveal, .letter__body p");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
  );
  items.forEach((el) => io.observe(el));
}
