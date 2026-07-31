# Love Anniversary — Full Stack

A romantic, animated anniversary website with games, wishes wall, and a Node.js backend.

**Our date:** 1 August 2020 · **Six years** of forever

## Features

- Animated opening gate, falling petals, confetti, click hearts
- Live relationship countdown (years → seconds)
- Love story timeline, memory gallery, playlist
- **Love playground:** quiz, memory match, spin wheel, love calculator, date roulette
- Compliment jar, scratch & win card, time capsules
- Wishes wall (saved to server)
- Future dreams checklist (synced to backend)
- Emoji reactions, leaderboard, visit counter
- Fully responsive mobile layout

## Quick start

```bash
cd LA
npm install
npm start
```

Open **http://localhost:3000**

> Without the server, the site still loads but wishes, scores, and sync features run in offline mode.

## Project structure

```
LA/
├── index.html          # Main page
├── styles.css          # All styles
├── server.js           # Express API + static files
├── package.json
├── data/
│   ├── content.json    # Timeline, quiz, playlist, letter
│   └── db.json         # Wishes, scores, promises, visits
└── js/
    ├── app.js          # Main app orchestrator
    ├── api.js          # Fetch helpers
    ├── games.js        # Quiz, memory, wheel, calculator
    ├── effects.js      # Petals, confetti, music, toasts
    └── scratch.js      # Scratch card game
```

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Server status |
| GET | `/api/content` | All static content |
| GET | `/api/stats` | Live stats |
| POST | `/api/visit` | Increment visit counter |
| GET/POST | `/api/wishes` | Wishes wall |
| GET | `/api/compliments/random` | Random compliment |
| POST | `/api/spin` | Spin wheel prize |
| POST | `/api/date-idea` | Random date idea |
| GET/PATCH | `/api/promises` | Dream checklist |
| GET/POST | `/api/scores` | Game leaderboard |
| GET/POST | `/api/reactions` | Emoji reactions |
| GET | `/api/capsules` | Time capsule messages |

## Customize

Edit `data/content.json` for timeline, letter, quiz, and playlist.

Edit `data/db.json` for seed wishes and promise list.

Edit names in the love calculator placeholders and letter signature in `content.json`.

---

Built with love by Rohan · Happy Anniversary, My Love
