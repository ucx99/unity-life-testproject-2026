# Card Swipe Challenge

A Vue 3 + TypeScript mini-game inspired by the card swipe task from Among Us. The player must drag a keycard through a reader at exactly the right speed — not too fast, not too slow.

---

## How to Play

1. Configure difficulty, max tries, and play time on the start screen, then click **Spiel starten**.
2. A random speed window is generated — the **green zone** on the speed bar shows where your swipe time must land.
3. Click and hold the card, then drag it all the way to the right until it reaches the sensor.
4. If your swipe time falls within the green zone → **success**.
5. Too fast or too slow → **fail**. A needle shows exactly where your speed landed.
6. You lose if you run out of tries or the total time runs out.

> Releasing the card before reaching the sensor snaps it back silently — no try consumed, retry freely.

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- npm v9 or later

### Installation

```bash
git clone <repo-url>
cd unity-life-testproject-2026
npm install
```

### Environment

Copy the example file and adjust as needed:

```bash
cp .env.example .env
```

| Variable | Description | Default |
|---|---|---|
| `ALLOWED_HOST` | Extra hostname the Vite dev server accepts | *(empty — only localhost)* |

### Development

```bash
npm run dev
```

App runs at `http://localhost:5173` (or the hostname set in `ALLOWED_HOST`).

### Production Build

```bash
npm run build
npm run preview   # local preview of the built output
```

Output goes to `dist/`. Serve it with any static file host.

---

## Integration

The game is a self-contained Vue component. Drop it into any Vue 3 project:

```bash
cp -r src/components/CardSwipeGame your-project/src/components/
```

### Basic Usage

```vue
<script setup lang="ts">
import CardSwipeGame from './components/CardSwipeGame/index.vue'
</script>

<template>
  <CardSwipeGame />
</template>
```

### With All Props

```vue
<template>
  <CardSwipeGame
    :difficulty="3"
    :max-tries="5"
    :max-play-time="20"
    @win="handleWin"
    @lose="handleLose"
  />
</template>
```

---

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `difficulty` | `number` | `2` | Size of the allowed speed window. Range: `1` (easy) – `5` (expert). |
| `maxTries` | `number` | `10` | Maximum failed attempts before game over. |
| `maxPlayTime` | `number` | `30` | Total time in seconds. Reaching zero loses the game. |

### Difficulty Reference

| Level | Label | Window size |
|---|---|---|
| 1 | Leicht | ~2.0 s |
| 2 | Normal | ~1.3 s |
| 3 | Schwer | ~0.8 s |
| 4 | Experte | ~0.45 s |
| 5 | Meister | ~0.2 s |

---

## Events

| Event | Payload | Fires when |
|---|---|---|
| `@win` | — | Player swipes the card within the speed window |
| `@lose` | — | Player exhausts all tries or total time runs out |

---

## Game Rules (detailed)

- **Speed window** — generated once per game at start. The same window applies to all retry attempts within that session.
- **Swipe timing** — starts on `pointerdown`, ends when the card reaches the sensor.
- **Incomplete swipe** — releasing before the sensor resets the card with no penalty.
- **Feedback needle** — after each failed attempt, a marker shows exactly where the speed landed.
- **Timer pause** — the countdown pauses during the 2-second feedback window after a failed attempt (fair play).
- **Game over conditions**: failed attempts ≥ `maxTries` or elapsed time ≥ `maxPlayTime`.

---

## Project Structure

```
unity-life-testproject-2026/
├── .env.example               # Environment variable template
├── .gitignore
├── index.html
├── package.json
├── vite.config.ts             # Dev server config (reads ALLOWED_HOST from .env)
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── src/
    ├── main.ts
    ├── style.css              # Global reset + base font
    ├── App.vue                # Root wrapper
    └── components/
        └── CardSwipeGame/
            ├── index.vue          # Orchestrator — screen routing, config state
            ├── types.ts           # Shared types + constants
            ├── useTimer.ts        # Pausable countdown timer composable
            ├── useGameState.ts    # Game logic composable (phases, swipe evaluation)
            ├── CardReader.vue     # Draggable keycard + track component
            ├── ScreenIdle.vue     # Start screen with config sliders
            ├── ScreenPlay.vue     # Active game screen
            └── ScreenResult.vue   # Victory / game-over screen
```

---

## Tech Stack

| Tool | Version | Role |
|---|---|---|
| [Vue 3](https://vuejs.org/) | ^3.5 | UI framework (Composition API, `defineModel`) |
| [TypeScript](https://www.typescriptlang.org/) | ^5.7 | Type safety |
| [Vite](https://vitejs.dev/) | ^6.0 | Build tool & dev server |
| [vue-tsc](https://github.com/vuejs/language-tools) | ^2.2 | TypeScript checking for `.vue` files |

No external UI library, no CSS framework — all styles are scoped per component.

---

## License

See [LICENSE](LICENSE).
