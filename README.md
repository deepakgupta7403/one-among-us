# 🕵️ One Among Us

> **Blend in. Don't get exposed.**
> A desi social deduction party game — like Mr. White / Imposter, but with Bollywood, biryani, IPL, and meme energy.

[![Made with React](https://img.shields.io/badge/React-18-61dafb)](https://react.dev) [![Vite](https://img.shields.io/badge/Vite-5-646cff)](https://vitejs.dev) [![Tailwind](https://img.shields.io/badge/Tailwind-3-38bdf8)](https://tailwindcss.com) [![Firebase](https://img.shields.io/badge/Firebase-RTDB-ffca28)](https://firebase.google.com)

---

## ✨ What is this?

A social-deduction party game with **three roles**:

- **🙂 Civilians** — get the *real* secret word. Find and vote out the infiltrators.
- **🥷 Undercover** — get a *similar-but-different* word. Blend in.
- **🎭 Mr. White** — get **no word** at all. Improvise. If voted out, you get one last guess at the civilian word — guess right and you win solo.

Players take turns giving one-word clues → free-form discussion → vote out a suspect → repeat.

**Example pairs:** Mumbai/Pune · Butter Chicken/Paneer Tikka · SRK/Salman · Maggi/Yippee · Vada Pav/Pav Bhaji.

Best with **3–20 players**, mobile-first, designed for desi parties and gaming-café vibes.

Heavily inspired by [Yanstar Studio's *Undercover*](https://www.yanstarstudio.com/undercover-how-to-play).

---

## 🎮 Features

- 🚪 **No login required** — just pick a nickname and play (a stable per-browser ID is generated locally)
- ⚡ **Realtime multiplayer** via Firebase Realtime Database (`onValue` listeners)
- 🎨 **Neon-Bollywood UI** — glassmorphism, gradients, Framer Motion everywhere
- 🎯 **8 word packs:** Bollywood, Food, IPL, Memes, Cities, Festivals, Brands, College Life
- 🎭 **Three roles** — Civilian / Undercover / Mr. White, with proper scoring (2 / 10 / 6)
- 🃏 **9 optional special roles** — Goddess of Justice, Lovers, Mr. Meme, Revenger, Duelists, Ghost, Falafel Vendor, Boomerang, Joy Fool
- 🕒 **Clues → Discussion → Voting → Reveal** flow with countdowns at each step
- 🗳️ **Mr. White's last-chance guess** modal, Goddess tiebreaks, Revenger counter-elim — all wired
- 🏆 **Persistent scoreboard** across rounds
- 💬 **Emoji reactions** that float across the screen
- 📱 **WhatsApp share + copy code** built in
- 🔁 **Host migration** when host disconnects
- 🔄 **Reconnect handling** via Firebase presence + `onDisconnect`
- 🔊 **WebAudio SFX** (no audio assets needed)
- 🛣️ **HashRouter** → drop-in GitHub Pages compatible

---

## 🚀 Quick start (local)

```bash
# 1. Install deps
npm install

# 2. Configure Firebase (see "Firebase setup" below)
cp .env.example .env
# edit .env with your project keys

# 3. Run dev server
npm run dev
```

Open <http://localhost:5173>. To test multiplayer locally, open a second incognito window.

---

## 🔥 Firebase setup

1. Go to <https://console.firebase.google.com/> and **create a project**.
2. Enable **Realtime Database** (not Firestore — though either could work, RTDB is faster + cheaper for this game's update pattern). Start in **test mode** or paste the rules from `firebase.rules.json` (open read/write to `rooms/*` with field-length validators):

```json
{
  "rules": {
    "rooms": {
      "$code": {
        ".read": true,
        ".write": true
      }
    }
  }
}
```

> No Firebase Authentication step is needed. Each browser generates its own stable local player ID; the game uses it only as a slot identifier, not as a credential. If you want to lock this down later, switch to Anonymous Auth and tighten rules to `auth != null`.

3. In Project Settings → "Your apps" → register a **Web app** and copy the config keys into `.env`:

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://your-project-default-rtdb.firebaseio.com
VITE_FIREBASE_PROJECT_ID=your-project
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=000000000000
VITE_FIREBASE_APP_ID=1:000000000000:web:xxxx
```

---

## 🌐 Deploy to GitHub Pages

The app uses **HashRouter** so it works on any static host with no special routing config.

### One-time setup

1. Push this repo to GitHub.
2. Edit two places to match your repo name (`one-among-us` by default):
   - `vite.config.js` → `base: '/your-repo-name/'`
   - `package.json` → `"homepage": "https://USERNAME.github.io/your-repo-name"`
3. Make sure `.env` is filled in (Vite reads it at build time).

### Deploy

```bash
npm run deploy
```

That builds to `dist/` and pushes it to the `gh-pages` branch using the `gh-pages` package. Then in your repo's **Settings → Pages**, set the source to the `gh-pages` branch (`/` root). First publish takes ~1 minute.

Your game is live at `https://USERNAME.github.io/your-repo-name/`.

### Custom subpath / root deploy

If you deploy at the **root** of a domain (e.g. via Cloudflare Pages, Netlify, or a `USERNAME.github.io` user-site), set:

```bash
VITE_BASE=/ npm run build
```

---

## 🗂️ Project structure

```
one-among-us/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── firebase.rules.json          # example RTDB security rules
├── .env.example                  # copy → .env
└── src/
    ├── main.jsx
    ├── App.jsx                   # HashRouter + lazy routes
    ├── index.css                 # Tailwind layers + globals
    │
    ├── firebase/
    │   └── config.js             # Firebase init (RTDB only, no auth)
    │
    ├── store/
    │   └── gameStore.js          # Zustand local UI state
    │
    ├── hooks/
    │   ├── useAuth.js            # local-only player ID (no Firebase Auth)
    │   ├── useRoom.js            # realtime room subscription
    │   └── useCountdown.js
    │
    ├── data/
    │   ├── wordPacks.json        # all word pairs
    │   ├── wordPacks.js          # accessor + random pair
    │   └── funMessages.js        # Hinglish flavor strings
    │
    ├── utils/
    │   ├── helpers.js            # pure helpers (codes, share, etc.)
    │   ├── roles.js              # ROLE / SPECIAL constants, assignment, win-check, scoring
    │   ├── gameLogic.js          # all RTDB writes — startRound, vote, resolve, etc.
    │   ├── sounds.js             # WebAudio SFX (zero assets)
    │   └── clsx.js
    │
    ├── components/
    │   ├── AnimatedBackground.jsx
    │   ├── Button.jsx
    │   ├── CountdownTimer.jsx
    │   ├── DiscussionPanel.jsx     # talk-it-out phase
    │   ├── GlowCard.jsx
    │   ├── LoadingScreen.jsx
    │   ├── Modal.jsx
    │   ├── MrWhiteGuessPanel.jsx   # Mr. White's last-chance guess
    │   ├── PlayerCard.jsx
    │   ├── ReactionBar.jsx
    │   ├── RevealCard.jsx
    │   ├── RevengePanel.jsx        # Revenger picks a target
    │   ├── RoomCodeDisplay.jsx
    │   ├── Scoreboard.jsx
    │   ├── TiebreakPanel.jsx       # Goddess picks on tie
    │   ├── ToastNotification.jsx
    │   ├── VendorPanel.jsx         # Falafel Vendor's pre-round picks
    │   └── VoteCard.jsx
    │
    └── pages/
        ├── HomePage.jsx          # create / join
        ├── LobbyPage.jsx         # players + settings + word packs
        ├── GameRoomPage.jsx      # clue → vote → reveal loop
        ├── ResultsPage.jsx
        ├── JoinRedirectPage.jsx  # /join/CODE → /room/CODE
        └── NotFoundPage.jsx
```

---

## 🗃️ Firebase data model (`/rooms/{code}`)

```jsonc
{
  "code": "AB23K",
  "hostId": "uid",
  "createdAt": <serverTimestamp>,
  "status": "lobby" | "playing" | "ended",
  "phase":  "lobby" | "vendor_pick" | "clues" | "discussion" | "voting"
          | "tiebreak" | "mrwhite_guess" | "revenge" | "reveal" | "scoreboard" | "ended",
  "round": 1,
  "settings": {
    "pack": "bollywood",
    "clueSeconds": 20, "discussionSeconds": 45, "voteSeconds": 30, "clueRounds": 2,
    "undercoverCount": 1, "mrWhiteCount": 1,
    "specialRoles": { "goddessOfJustice": true, "lovers": false, ... }
  },

  "words": { "civilian": "Mumbai", "undercover": "Pune", "packName": "Indian Cities" },

  // Assigned at startRound:
  "loverPair":   ["uid", "uid"] | null,
  "duelistPair": ["uid", "uid"] | null,
  "mrMemeUid":   "uid" | null,
  "firstEliminationUid": "uid" | null,

  // Active blocking decision (Goddess/MrWhite/Revenger/Vendor):
  "pending": { "type": "...", "who": "uid", ... } | null,

  "turnIndex": 0, "turnOrder": ["uid1", ...],
  "phaseEndsAt": 1735000000000,

  "players": {
    "uid": {
      "name": "FilmyBoss42", "emoji": "🦊",
      "joinedAt": ..., "lastSeen": ...,
      "score": 4, "eliminated": false,
      "role": "civilian" | "undercover" | "mrwhite",
      "specials": ["goddessOfJustice", "lovers", ...],
      "shield": false, "cursed": false, "boomerangUsed": false
    }
  },
  "clues":     { "uid": { "text": "spicy", "ts": ... } },
  "votes":     { "voterUid": "targetUid" },
  "reactions": { "uid": { "emoji": "😂", "ts": ... } },
  "lastResult": {
    "winner": "civilian" | "infiltrator" | "mrwhite" | null,
    "reason": "...",
    "summary": { "tally": { "uid": 3 }, "eliminated": ["uid"], "notes": ["..."] }
  }
}
```

---

## 🎯 Game flow

1. **Home** → create room or join with a 5-letter code.
2. **Lobby** → host picks a word pack, role counts (auto-suggested per player count), timers, and any special-role toggles. 3+ needed to start.
3. *(Optional)* **Vendor pick** → if Falafel Vendor is on, the Vendor secretly hands out a Shield + a Curse.
4. **Clue phase** → each alive player takes a turn (timer per turn). Civilians know the real word, Undercover knows the decoy, Mr. White has to bluff completely.
5. **Discussion phase** → free-form (voice / in-person) accusations + defenses. Host can skip.
6. **Voting** → tap who you think is the infiltrator. Tally is live.
7. **Special triggers** → in order: Boomerang reflection → Shield absorb → Curse mute → Goddess tiebreak → Mr. White's last-guess → Revenger picks → Lovers cascade → Duelist swap → Joy Fool bonus.
8. **Reveal** → cards flip, role + word + summary of triggers, scores updated.
9. **Next** → if no winner yet, continue to the next clue round with the same words. If someone won, host can start a fresh round or end.

### Win conditions

- **Civilians win** when *all* Undercover and Mr. White players are eliminated.
- **Infiltrators win** when Civilians are reduced to one player.
- **Mr. White wins solo** by correctly guessing the civilian word after being voted out.

### Scoring

| Result | Points |
|---|---|
| Civilian on civilian-win round | **+2** |
| Undercover on infiltrator-win round | **+10** |
| Mr. White on infiltrator-win round | **+6** |
| Mr. White correct guess | **+6** (solo) |
| Joy Fool eliminated first | **+4** bonus |
| Duelist whose rival is voted out | **+2** |
| Duelist voted out first | **−2** |

---

## 🃏 Special roles

All optional. Toggle them in the lobby. Each one needs a minimum player count.

| Role | Min | What it does |
|---|---|---|
| ⚖️ **Goddess of Justice** | 4 | Breaks vote ties — she alone picks who's eliminated. |
| 💞 **The Lovers** | 5 | Two linked players. If one is voted out, the other is dragged down too. |
| 🤡 **Mr. Meme** | 4 | Each clue round, a random player is the Meme — should describe their word with **gestures only** (in-person play). |
| 🗡️ **The Revenger** | 5 | When eliminated, immediately picks one other player to also eliminate. |
| ⚔️ **The Duelists** | 5 | Two rivals. The one voted out first loses 2 points; the survivor gains 2. |
| 👻 **The Ghost** | 4 | Continues voting and reacting even after being eliminated. |
| 🌯 **The Falafel Vendor** | 4 | At the start of each round, secretly grants one player a **Shield** (absorbs one elimination) and another a **Curse** (vote doesn't count that round). |
| 🪃 **The Boomerang** | 4 | The first time votes against them would eliminate them, the votes reflect onto the heaviest voter instead. Single-use. |
| 🃏 **The Joy Fool** | 4 | If they happen to be the *very first* elimination of the game, they score **+4** bonus. |

The trigger chain in `resolveVoting` runs these in a deterministic order so cascades don't deadlock.

---

## 🛠️ Tech choices & gotchas

- **Zustand** for local UI state, **Firebase RTDB** for authoritative state. Don't duplicate game state in zustand — read from the room snapshot.
- **`runTransaction` is used for turn advancement and vote resolution** so two clients can't both move the round forward.
- **Host migration** runs on the *client side*: any client that sees a missing host transacts `hostId` to the oldest remaining player. Works without a backend.
- **No audio assets shipped** — `src/utils/sounds.js` synthesizes everything with WebAudio so the deploy stays tiny.
- **HashRouter** avoids the GitHub Pages SPA-fallback dance.
- **No Firebase Auth.** A stable per-browser UID is generated with `crypto.randomUUID()` and saved in `localStorage`, so a player who refreshes mid-game keeps their slot. Trade-off: anyone with a room code can write to it — fine for a casual party game, not for ranked play.

---

## 🤝 Contributing word packs

The easiest way to extend the game is to add to `src/data/wordPacks.json`. Each pack is a list of `[civilian, imposter]` arrays (you can even use triplets and the game will pick two at random). Keep pairs that are *similar but obviously distinguishable to insiders* — that's the sweet spot.

```json
"newpack": {
  "id": "newpack",
  "name": "Anime",
  "emoji": "🎌",
  "tagline": "Sasta otaku mode",
  "pairs": [
    ["Naruto", "Bleach"],
    ["Goku", "Vegeta"]
  ]
}
```

---

## 📜 License

MIT — go wild. Mention the project if you fork it for a party 🙏

---

> Bhai pakda gaya. 😂
