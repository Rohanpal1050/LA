import { confettiBurst, playChime, toast } from "./effects.js";

export function initScratch() {
  const canvas = document.getElementById("scratchCanvas");
  const reveal = document.getElementById("scratchReveal");
  const resetBtn = document.getElementById("scratchReset");
  if (!canvas || !reveal) return;

  const ctx = canvas.getContext("2d");
  let scratching = false;
  let revealed = false;

  const prizes = [
    "A whole day of cuddles — no questions asked",
    "You pick the movie, I bring the snacks",
    "Breakfast in bed this weekend",
    "A handwritten love letter delivered tonight",
    "Massage coupon — 20 minutes of bliss",
    "Surprise dessert run — anywhere you want",
    "Dance with me in the kitchen tonight",
    "Stargazing date — just us and the sky",
  ];

  function sizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
  }

  function pickPrize() {
    return prizes[Math.floor(Math.random() * prizes.length)];
  }

  function drawCover() {
    sizeCanvas();
    const grd = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grd.addColorStop(0, "#b83b5e");
    grd.addColorStop(0.5, "#8e2a46");
    grd.addColorStop(1, "#b8925a");
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.font = "600 18px Outfit, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Scratch here for your surprise", canvas.width / 2, canvas.height / 2 - 8);
    ctx.font = "400 13px Outfit, sans-serif";
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.fillText("Use your finger or mouse", canvas.width / 2, canvas.height / 2 + 18);
    revealed = false;
  }

  function scratch(x, y) {
    if (revealed) return;
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    checkReveal();
  }

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  }

  function checkReveal() {
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparent = 0;
    for (let i = 3; i < data.length; i += 16) {
      if (data[i] === 0) transparent += 1;
    }
    const ratio = transparent / (data.length / 16);
    if (ratio > 0.42 && !revealed) {
      revealed = true;
      canvas.style.opacity = "0";
      confettiBurst(35);
      playChime();
      toast("Your surprise is revealed!", "joy");
    }
  }

  function reset() {
    canvas.style.opacity = "1";
    reveal.textContent = pickPrize();
    drawCover();
  }

  canvas.addEventListener("mousedown", (e) => {
    scratching = true;
    const { x, y } = getPos(e);
    scratch(x, y);
  });
  canvas.addEventListener("mousemove", (e) => {
    if (!scratching) return;
    const { x, y } = getPos(e);
    scratch(x, y);
  });
  canvas.addEventListener("mouseup", () => { scratching = false; });
  canvas.addEventListener("mouseleave", () => { scratching = false; });

  canvas.addEventListener("touchstart", (e) => {
    e.preventDefault();
    scratching = true;
    const { x, y } = getPos(e);
    scratch(x, y);
  }, { passive: false });
  canvas.addEventListener("touchmove", (e) => {
    e.preventDefault();
    if (!scratching) return;
    const { x, y } = getPos(e);
    scratch(x, y);
  }, { passive: false });
  canvas.addEventListener("touchend", () => { scratching = false; });

  resetBtn?.addEventListener("click", reset);
  window.addEventListener("resize", () => {
    if (!revealed) drawCover();
  });

  reset();
}
