# WORDTEKA

Interactive real-time Wordle game for TikTok Live. Viewers guess words through live chat comments, compete for points, and climb the leaderboard.

## Features

- **TikTok Live Integration** — Connect to any TikTok livestream and process viewer comments as word guesses in real-time
- **Multi-Language** — English, Bahasa Melayu, or random mix per round
- **Configurable Difficulty** — Word lengths from 4-10 characters, fixed or random per round
- **Scoring & Leaderboard** — First correct guess wins points; daily, weekly, and monthly rankings
- **Admin Panel** — Full control over game settings, TikTok connection, and live monitoring
- **Auto-Progression** — Rounds flow automatically: playing → celebration → next round
- **`!myrank` Command** — Viewers type `!myrank` in chat to see their current ranking and score
- **Test Mode** — Simulate TikTok comments from the admin panel without a live connection

## Tech Stack

- **Next.js 14** — React framework (App Router)
- **Socket.IO** — Real-time WebSocket communication
- **Better-SQLite3** — Embedded database for players, rounds, and scores
- **TikTok Live Connector** — TikTok livestream chat integration
- **Tailwind CSS** — Styling
- **TypeScript** — Type safety throughout

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
git clone <your-repo-url>
cd interactive_wordle
npm install
```

### Development

```bash
npm run dev
```

### Production

```bash
npm run build
npm run start
```

### URLs

| Page | URL |
|------|-----|
| Game (OBS overlay) | `http://localhost:3000` |
| Admin Panel | `http://localhost:3000/admin` |
| Leaderboard | `http://localhost:3000/leaderboard` |

## How to Use

### 1. Start the Server

Run `npm run dev` (or `npm run build && npm run start` for production).

### 2. Open the Admin Panel

Go to `http://localhost:3000/admin`.

### 3. Connect to TikTok Live

Enter your TikTok username and click **Connect**. The status indicator turns green when connected.

### 4. Configure Game Settings

- **Language** — English, Malay, or Mix
- **Word Length** — Fixed (single length) or Random (multiple lengths)
- **Timer** — 60s to 300s per round
- **Points per Win** — 1 to 10 points

### 5. Start the Game

Click **Start** to begin the first round. Viewers guess by typing words in the TikTok live chat. The first correct guess wins!

### 6. OBS Setup

Add `http://localhost:3000` as a **Browser Source** in OBS to overlay the game board on your stream.

## Project Structure

```
├── server.ts                     # Custom server (Next.js + Socket.IO)
├── data/
│   ├── words_en.txt              # English word list
│   ├── words_ms.txt              # Malay word list
│   └── wordle.db                 # SQLite database (auto-created)
├── src/
│   ├── lib/
│   │   ├── gameEngine.ts         # Core game logic & state machine
│   │   ├── tiktokService.ts      # TikTok live connection handler
│   │   ├── db.ts                 # Database initialization
│   │   ├── scoring.ts            # Leaderboard & scoring queries
│   │   ├── wordList.ts           # Word loading & selection
│   │   └── types.ts              # TypeScript interfaces
│   ├── app/
│   │   ├── page.tsx              # Game page (OBS overlay)
│   │   ├── admin/page.tsx        # Admin control panel
│   │   ├── leaderboard/page.tsx  # Leaderboard page
│   │   └── api/                  # REST API routes
│   └── components/
│       ├── game/                 # Game UI (board, tiles, timer, etc.)
│       ├── admin/                # Admin UI (controls, settings, etc.)
│       └── leaderboard/          # Leaderboard UI
├── package.json
├── next.config.mjs
├── tailwind.config.ts
└── tsconfig.json
```

## Database

The SQLite database (`data/wordle.db`) is auto-created on first run. It stores players, rounds, and scores. The database file is gitignored.

**Backup/Restore:**

```bash
# Export
sqlite3 data/wordle.db .dump > backup.sql

# Restore on another machine
sqlite3 data/wordle.db < backup.sql
```

## License

Private
