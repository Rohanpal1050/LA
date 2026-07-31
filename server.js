const express = require("express");
const cors = require("cors");
const fs = require("fs/promises");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

const app = express();
const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const DB_PATH = path.join(ROOT, "data", "db.json");

app.use(cors());
app.use(express.json({ limit: "256kb" }));
app.use(express.static(ROOT));

async function readDb() {
  const raw = await fs.readFile(DB_PATH, "utf8");
  return JSON.parse(raw);
}

async function writeDb(data) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), "utf8");
}

const compliments = [
  "You make ordinary days feel like celebrations.",
  "Your smile is my favorite notification.",
  "The world is softer because you exist in it.",
  "You are the calm in my chaos.",
  "Every version of us is my favorite story.",
  "You laugh like sunshine — and I want to live in that light.",
  "Choosing you is the easiest decision I make every day.",
  "Your kindness makes me want to be better.",
  "Six years, and you still feel like magic.",
  "Home is wherever you are looking at me.",
  "You are my best plot twist.",
  "I fall in love with you in small moments — and big ones too.",
  "Your heart is the safest place I know.",
  "You make forever feel possible.",
  "I am endlessly proud to call you mine.",
];

const spinPrizes = [
  { label: "Movie night — your pick", emoji: "🎬" },
  { label: "Forehead kiss coupon", emoji: "💋" },
  { label: "Breakfast in bed", emoji: "🥞" },
  { label: "30-minute cuddle, no phones", emoji: "🤗" },
  { label: "Write me a love note", emoji: "💌" },
  { label: "Dance in the kitchen", emoji: "💃" },
  { label: "Surprise date — I plan it", emoji: "🌹" },
  { label: "Pick any dessert together", emoji: "🍰" },
  { label: "Stargazing walk tonight", emoji: "✨" },
  { label: "One big bear hug — redeem now", emoji: "🧸" },
];

const capsules = [
  {
    id: "c1",
    title: "The first yes",
    unlockDate: "2020-08-01",
    unlockLabel: "1 Aug 2020",
    alwaysOpen: true,
    message: "I still remember the way your eyes looked when we both said yes. That moment rewired my whole life.",
  },
  {
    id: "c2",
    title: "Year one",
    unlockDate: "2021-08-01",
    unlockLabel: "1 Aug 2021",
    alwaysOpen: true,
    message: "One year in and I was already planning forever. Thank you for making ordinary days feel like celebrations.",
  },
  {
    id: "c3",
    title: "Through the storms",
    unlockDate: "2023-08-01",
    unlockLabel: "1 Aug 2023",
    alwaysOpen: true,
    message: "We held on when it was hard. That is when I knew — this love is not just feeling. It is choice.",
  },
  {
    id: "c4",
    title: "Six years",
    unlockDate: "2026-08-01",
    unlockLabel: "1 Aug 2026",
    alwaysOpen: true,
    message: "Six years of us. I would propose again in every lifetime. Happy anniversary, my forever person.",
  },
  {
    id: "c5",
    title: "A secret for tomorrow",
    unlockDate: "2026-08-02",
    unlockLabel: "2 Aug 2026",
    alwaysOpen: false,
    message: "Tomorrow holds a little surprise I am saving just for you. Wear something that makes you feel beautiful.",
  },
  {
    id: "c6",
    title: "Future us",
    unlockDate: "2030-08-01",
    unlockLabel: "1 Aug 2030",
    alwaysOpen: false,
    message: "If you are reading this — we made it. Ten years. Still laughing, still choosing, still home.",
  },
];

const dateIdeas = [
  "Picnic at sunset with our favorite snacks",
  "Recreate our first date somewhere new",
  "Cook a new recipe together — chaos welcome",
  "Photo walk through the city holding hands",
  "Build a blanket fort and watch old videos",
  "Write three wishes for our next year",
  "Visit a bookstore and pick books for each other",
  "Late-night drive with our playlist on shuffle",
  "Plan a dream trip on a map with pins",
  "Slow morning — coffee, music, nowhere to be",
];

const loveFacts = [
  { stat: "2,190+", label: "Days of choosing each other" },
  { stat: "∞", label: "Reasons I love you" },
  { stat: "6", label: "Years of forever" },
  { stat: "100%", label: "My heart — yours" },
];

const content = require("./data/content.json");

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, message: "Love server is beating" });
});

app.get("/api/content", (_req, res) => {
  res.json(content);
});

app.get("/api/stats", async (_req, res) => {
  try {
    const db = await readDb();
    res.json({
      visits: db.visits,
      wishes: db.wishes.length,
      scores: db.scores.length,
      promisesDone: db.promises.filter((p) => p.done).length,
      promisesTotal: db.promises.length,
      facts: loveFacts,
    });
  } catch (err) {
    res.status(500).json({ error: "Could not load stats" });
  }
});

app.post("/api/visit", async (_req, res) => {
  try {
    const db = await readDb();
    db.visits += 1;
    await writeDb(db);
    res.json({ visits: db.visits });
  } catch (err) {
    res.status(500).json({ error: "Could not record visit" });
  }
});

app.get("/api/wishes", async (_req, res) => {
  try {
    const db = await readDb();
    const sorted = [...db.wishes].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
    res.json(sorted);
  } catch (err) {
    res.status(500).json({ error: "Could not load wishes" });
  }
});

app.post("/api/wishes", async (req, res) => {
  try {
    const author = String(req.body.author || "Anonymous").trim().slice(0, 40);
    const message = String(req.body.message || "").trim().slice(0, 280);
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }
    const db = await readDb();
    const wish = {
      id: uuidv4(),
      author,
      message,
      createdAt: new Date().toISOString(),
    };
    db.wishes.unshift(wish);
    if (db.wishes.length > 100) db.wishes = db.wishes.slice(0, 100);
    await writeDb(db);
    res.status(201).json(wish);
  } catch (err) {
    res.status(500).json({ error: "Could not save wish" });
  }
});

app.get("/api/compliments/random", (_req, res) => {
  const pick = compliments[Math.floor(Math.random() * compliments.length)];
  res.json({ compliment: pick });
});

app.get("/api/compliments", (_req, res) => {
  res.json({ compliments });
});

app.post("/api/spin", (_req, res) => {
  const prize = spinPrizes[Math.floor(Math.random() * spinPrizes.length)];
  res.json(prize);
});

app.get("/api/spin/prizes", (_req, res) => {
  res.json(spinPrizes);
});

app.get("/api/capsules", (_req, res) => {
  res.json(capsules);
});

const fortunes = [
  "Tonight, expect unexpected cuddles.",
  "Your smile will make someone's whole week.",
  "A surprise date is written in the stars for you.",
  "Love grows strongest in the smallest moments.",
  "You are someone's favorite notification.",
  "The best chapter of your love story is being written now.",
  "Hold hands more — it resets the whole world.",
  "Someone is thinking of you right this second.",
  "Your laugh is a superpower. Use it often.",
  "Forever looks good on you two.",
];

app.get("/api/fortune", (_req, res) => {
  const fortune = fortunes[Math.floor(Math.random() * fortunes.length)];
  res.json({ fortune });
});

app.post("/api/date-idea", (_req, res) => {
  const idea = dateIdeas[Math.floor(Math.random() * dateIdeas.length)];
  res.json({ idea });
});

app.get("/api/promises", async (_req, res) => {
  try {
    const db = await readDb();
    res.json(db.promises);
  } catch (err) {
    res.status(500).json({ error: "Could not load promises" });
  }
});

app.patch("/api/promises/:id", async (req, res) => {
  try {
    const db = await readDb();
    const item = db.promises.find((p) => p.id === req.params.id);
    if (!item) return res.status(404).json({ error: "Not found" });
    item.done = Boolean(req.body.done);
    await writeDb(db);
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: "Could not update promise" });
  }
});

app.get("/api/scores", async (_req, res) => {
  try {
    const db = await readDb();
    res.json(db.scores.slice(-20).reverse());
  } catch (err) {
    res.status(500).json({ error: "Could not load scores" });
  }
});

app.post("/api/scores", async (req, res) => {
  try {
    const game = String(req.body.game || "unknown").slice(0, 40);
    const score = Number(req.body.score) || 0;
    const player = String(req.body.player || "Us").slice(0, 40);
    const db = await readDb();
    const entry = {
      id: uuidv4(),
      game,
      score,
      player,
      createdAt: new Date().toISOString(),
    };
    db.scores.push(entry);
    if (db.scores.length > 50) db.scores = db.scores.slice(-50);
    await writeDb(db);
    res.status(201).json(entry);
  } catch (err) {
    res.status(500).json({ error: "Could not save score" });
  }
});

app.post("/api/reactions", async (req, res) => {
  try {
    const emoji = String(req.body.emoji || "❤️").slice(0, 4);
    const db = await readDb();
    if (!db.reactions) db.reactions = {};
    db.reactions[emoji] = (db.reactions[emoji] || 0) + 1;
    await writeDb(db);
    res.json({ emoji, count: db.reactions[emoji], all: db.reactions });
  } catch (err) {
    res.status(500).json({ error: "Could not save reaction" });
  }
});

app.get("/api/reactions", async (_req, res) => {
  try {
    const db = await readDb();
    res.json(db.reactions || {});
  } catch (err) {
    res.status(500).json({ error: "Could not load reactions" });
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(ROOT, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Love anniversary running at http://localhost:${PORT}`);
});
