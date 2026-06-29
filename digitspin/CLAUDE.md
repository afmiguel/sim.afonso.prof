# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

DigitSpin is a static single-page web application — an interactive mechanical counter simulator with multi-digit support using 3D CSS transformations. The entire application lives in a single `index.html` file (HTML + embedded CSS + embedded JavaScript). There is no build system, no package manager, and no external dependencies.

## Running the App

Open `index.html` directly in a browser, or serve it via any HTTP server:

```bash
python3 -m http.server 8080
# or
npx serve .
```

The `.htaccess` file configures Apache for directory indexing and WASM MIME types (if deployed to Apache).

## Architecture

The entire application is `index.html` (~346 lines), structured in three inline sections:

- **CSS** (lines 5–131): Styles and 3D transform definitions
- **HTML** (lines 133–175): Layout — language selector, prism display, controls panel
- **JavaScript** (lines 176–343): All logic

### Global State

```javascript
let currentLang        // 'pt-BR' or 'en-US'
let currentNumFaces    // current base (2–20)
let currentNumDigits   // number of digit columns
let angleDeg           // degrees per face rotation
let prismStates        // array of {rotation, symbolIndex} per digit
```

### Core JavaScript Functions

- **`setupPrisms(numberOfFaces)`** — Main setup called on load and on base change. Computes digit count (`Math.floor(Math.log(999) / Math.log(base)) + 1`), scales face dimensions to fit within `MAX_DISPLAY_WIDTH` (450px), and rebuilds the entire DOM structure of prisms and faces.
- **`updateDecimalDisplay()`** — Reads `prismStates`, computes the decimal value, converts to words (via language-specific functions), and updates the UI.
- **`resetCounter()`** — Resets all prism rotations to 0 with a forced reflow for smooth CSS transitions.
- **`updateUIText(lang)`** — Swaps all `data-i18n` attribute text for the selected language.
- **`numeroParaExtensoPT()` / `numberToWordsEN()`** — Convert integers 0–999 to Portuguese / English words.

### 3D Rendering Model

Each digit is a CSS 3D prism (rotated `<div>` container with `transform-style: preserve-3d`). Individual faces are positioned with `rotateX(angle) translateZ(radius)` where:

```
radius = (faceHeight / 2) / tan(angleDeg / 2 * π/180)
```

Symbols 0–9 use digits; bases above 10 use letters A–F etc. (up to base 20).

### Special Cases

- **Base-2 (binary)**: perspective toggle is disabled (two faces = flat 180° rotation).
- **Responsive scaling**: if the computed total width exceeds 450px, face dimensions scale down to a minimum of 35% of ideal size.
- **Max digit indicator**: a red dot marks the highest symbol on each digit column.
