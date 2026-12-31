# 🎉 Desi Game Night (2025–2026 Edition)

A zero-backend, mobile-friendly, TV/projector-ready party game hub featuring **5 playable games**, **cookie-based persistence**, **Admin role controls**, **private turn-by-turn answers (zero peeking)**, a **common Scoreboard button**, and **per-game Help (`?`) guides**.

## What’s Built In
- **Starts Clean (0 Players) + Cookie Persistence** — On first visit, the lobby starts with 0 players and a one-tap prompt to add your crew. Names, avatars, scores, Admin status, turn order, and mute preference persist in browser cookies (`document.cookie`, 365-day `max-age`, `SameSite=Lax`, compact payload under 4KB) with graceful fallback if cookies are blocked.
- **First Player = Admin Role** — The first player added automatically gets the 👑 **Admin** badge and controls for resetting scores, removing players, and skipping turns. Removing the Admin automatically promotes the next player in order.
- **Private Answers (No Peeking)** — Pass-the-device privacy curtains lock each player's selection immediately:
  - **Trivia**: All players privately lock in their answer for the same question before the answer reveal — only scores update, never exposing who picked which option.
  - **Impostor**: Secret word/role cards and private accusations hide behind curtains until reveal.
  - **Most Likely To / NHIE**: Players vote or answer privately and see only "Ready" chips until results tally.
  - **Hot Take Dial**: Clue-giver peeks privately, hides target, and players lock guesses behind a curtain before reveal.
- **Always-Accessible Scoreboard (`🏆 Scores`) & Per-Game Help (`?`)** — Open the live leaderboard or any game’s concise rules modal from anywhere without losing your round state.

## Games Included
1. **Desi Meme & Bollywood Trivia (2025–2026)** — 25 verified, real-world questions (2025 Memes, 2026 Memes, Bollywood, Mixed) with 20s timer, streak bonuses, and punchy explanations.
2. **Heads Up / Act It Out** — 60s timer, Bollywood Movies / Desi Situations / Slang & Memes decks, tap, keyboard (`←` Pass, `→`/`Space` Got It), and optional mobile tilt controls.
3. **Impostor / Undercover (Desi Edition)** — Social deduction for 3+ players across 5 desi categories with optional hint and private voting.
4. **Most Likely To / Never Have I Ever** — 4 party packs (*Chill*, *Chaotic*, *Desi Household*, *Late Night*) with private voting and reveal.
5. **Wavelength / Hot Take Dial** — Draggable semicircular dial with Psychic Peek, optional TV clue banner, and automatic bullseye scoring.

## Project Structure
```text
├── index.html   # App shell, Scoreboard, Players & Help modals
├── styles.css   # Dark-mode neon party theme (zero build step)
├── data.js      # 25 grounded trivia questions, Help guides & decks
├── app.js       # Cookie storage, Admin role, privacy curtains & 5 games
└── README.md    # This guide
```

## Deploy to GitHub Pages (2 minutes)
1. Create a new public repository on GitHub (e.g., `desi-game-night`).
2. Push all files from this folder to the root of `main`:
   ```bash
   git init
   git add .
   git commit -m "Launch Desi Game Night v2"
   git branch -M main
   git remote add origin https://github.com/<your-username>/desi-game-night.git
   git push -u origin main
   ```
3. Go to **Settings → Pages** in your repository.
4. Under **Build and deployment → Source**, pick **Deploy from a branch** → **`main`** → **`/ (root)`**, then click **Save**.
5. Open `https://<your-username>.github.io/desi-game-night/` on your phone, laptop, or TV browser!

## Run Locally
Open `index.html` in any modern browser — no `npm install`, backend, or build step required.
*(Note: Some browsers restrict `document.cookie` on `file://` URLs; host via GitHub Pages or `python3 -m http.server` for full cookie persistence.)*

