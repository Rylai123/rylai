# Valentine Puzzle — Project Tree

```
gf/
│
├── index.html                    # Entry HTML, loads fonts (Great Vibes, Poppins, Cormorant Garamond)
│
├── package.json                  # Dependencies: react, react-dom | vite, tailwind, postcss, autoprefixer
├── package-lock.json
│
├── vite.config.js                # Vite build config, React plugin
├── tailwind.config.js            # Tailwind theme (rose colors, animations)
├── postcss.config.js             # PostCSS (tailwind, autoprefixer)
│
├── README.md
├── PROJECT-TREE.md               # This file
│
├── src/
│   ├── main.jsx                  # React entry: creates root, mounts App
│   ├── App.jsx                   # Main app (~1678 lines): all views, state, components, CONFIG
│   ├── index.css                 # Tailwind base + custom styles, animations, letter-paper, etc.
│   └── utils.js                  # Utilities (e.g. fisherYatesShuffle, placeholder image)
│
├── public/                       # Static assets (served as-is)
│   ├── heart.svg                 # Favicon
│   ├── puzzle-image.svg          # Fallback puzzle image
│   ├── letter-paper.png          # Letter background (optional)
│   ├── cute.gif                  # Code gate / game GIFs
│   ├── cute-blinking.gif
│   ├── Dance Dancing GIF.gif
│   ├── kuromi-dance-melody-dance.gif
│   ├── Take This Rose GIF.gif
│   ├── My Heart Love GIF by PlayDappTown.gif
│   ├── White Cat Omg Sticker by Snooze Kittens.gif
│   └── WhatsApp Image 2026-02-02 at 23.44.16.jpeg  # Main puzzle image
│
├── dist/                         # Production build (npm run build)
│   ├── index.html
│   ├── assets/
│   │   ├── index-*.js            # Bundled JS
│   │   └── index-*.css           # Bundled CSS
│   └── [same static files as public/]
│
└── node_modules/                 # Dependencies (3300+ files)
    ├── react/
    ├── react-dom/
    ├── vite/
    ├── tailwindcss/
    ├── @vitejs/plugin-react/
    ├── postcss/
    ├── autoprefixer/
    └── ...
```

## Component / View Flow (inside App.jsx)

```
VIEWS
├── CODE          → CodeGate (secret code input)
├── WELCOME       → WelcomeSequence (fade messages)
├── LANDING       → Landing ("Will you be my Valentine?", No button dodge)
├── GATE          → Gate (puzzle grid size picker)
├── PUZZLE        → PuzzleBoard (drag-and-drop image puzzle)
├── SOLVED        → SolvedView (hearts, confetti, flowers/oops/heart, letter button)
├── GAME_HEARTS_MEMORY   → HeartsMemoryGame (match pairs)
└── GAME_HEART_SEQUENCE  → HeartSequenceGame (Simon-style)
```

## Key Files Summary

| File            | Purpose                                                                                          |
| --------------- | ------------------------------------------------------------------------------------------------ |
| `src/App.jsx`   | All views, CONFIG, audio (playTick, playChime, playSuccessMove, playLose), No-button dodge logic |
| `src/index.css` | Tailwind, gradients, animations (gradient-shift, pageChargeIn, letterEmerge, etc.)               |
| `src/utils.js`  | fisherYatesShuffle, placeholder image                                                            |
| `index.html`    | HTML shell, Google Fonts, favicon                                                                |
| `public/`       | Images and GIFs used by the app                                                                  |
