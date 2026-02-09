# Valentine Puzzle — Single-Page Interactive Site

A playful single-page Valentine site: proposal card → image puzzle → celebration with hearts and confetti. Built with **React**, **Vite**, and **Tailwind CSS**. Runs entirely client-side (no server required).

---

## How to run

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

**Build for production (e.g. Netlify/Vercel):**

```bash
npm run build
```

The output is in `dist/`. Deploy that folder as a static site.

---

## How to change copy and text

All user-facing strings are in **`src/App.jsx`** at the top, in the `CONFIG` object:

| Key                       | What it controls                                                                      |
| ------------------------- | ------------------------------------------------------------------------------------- |
| `landingTitle`            | Main question: "Will you be my Valentine?"                                            |
| `gateTitle`               | Gate screen title, e.g. "Hmm... you must do a test first 😉"                          |
| `gateSubtitle`            | Gate subtitle (upload + puzzle explanation)                                           |
| `finalMessageDefault`     | Default message after solving: "You did it! ..."                                      |
| `noButtonTooltips`        | Tooltips when the "No" button moves (e.g. "Nope!", "Try again!")                      |
| `noButtonKeyboardMessage` | Message when "No" is focused via keyboard                                             |
| `tipText`                 | Hint under the buttons, e.g. "Tip: Try to click 'No' — it's shy 😉"                   |
| `celebrateModalTitle`     | Title of the "Celebrate" modal                                                        |
| `celebrateModalBody`      | Body text / link / instructions in the Celebrate modal (e.g. GIF, playlist, surprise) |

Edit these values to customize wording. The gate screen also has an optional **"Final message (optional)"** textarea so the person playing can leave the default or type their own message before starting the puzzle.

---

## Puzzle image (the one in the project)

**The puzzle always uses the image that’s in the project.** When your girlfriend clicks the link you send, she gets that same image — no upload needed.

- **By default:** The app uses `public/puzzle-image.svg` (a romantic placeholder). It’s already in the repo.
- **To use YOUR photo (e.g. a photo of you two):**
  1. Put your image in the `public/` folder.
  2. Name it `puzzle-image.jpg` (or `puzzle-image.png`).
  3. In `src/App.jsx`, set `defaultImageUrl` to `'/puzzle-image.jpg'` (or `'/puzzle-image.png'`).

If you keep the default SVG, you can still replace `public/puzzle-image.svg` with your photo and rename it to `puzzle-image.jpg`, then set `defaultImageUrl: '/puzzle-image.jpg'` in `src/App.jsx`.

She can still upload a different image on the gate screen if she wants; otherwise she just picks the grid size and clicks **Start the test**.

---

## Where to toggle effects (hearts / sounds)

- **Sound (chime on solve):**  
  There is a **Sound** checkbox in the top-right when the puzzle or solved view is visible. It turns the solve chime on or off.

- **Hearts:**  
  Floating hearts are rendered in the solved view in `SolvedView` in `src/App.jsx`. Look for the `hearts` state and the loop that maps over `hearts` to render each SVG. You can change count, size range, or remove the effect by not rendering that block.

- **Confetti:**  
  Confetti is created in a `useEffect` in `SolvedView` that appends DOM nodes to `document.body`. The animation is defined in `src/index.css` as `@keyframes confetti-fall`. To disable confetti, remove or comment out that `useEffect` (and optionally the keyframes in CSS).

---

## Send by email — she just clicks the link

1. **Set your image** (see [Puzzle image](#puzzle-image-the-one-in-the-project) above): put your photo in `public/` and set `defaultImageUrl` in `src/App.jsx`.
2. **Deploy** the site (see [Deploy](#deploy-netlify--vercel) below): e.g. push to GitHub and connect to Netlify or Vercel. You get a URL like `https://your-valentine.netlify.app`.
3. **Send that URL by email** to your girlfriend. When she clicks the link, the site opens and runs with your image — she sees the proposal, clicks Yes, sees the puzzle with your photo, and can start right away.

No server or login; one link and it runs.

---

## Tech notes

- **Puzzle:** Tile order is an array of indices; correct order is `[0,1,...,N²-1]`. Shuffle uses Fisher–Yates in `src/utils.js`. Solved when `tileOrder` equals the sorted indices.
- **No-button dodge:** On mouse move, if the cursor is within a radius of the "No" button, the button’s position is updated to a random point inside the card (with padding). Movement is throttled. When "No" is focused by keyboard, the button does not move; a message tells the user to use the pointer.
- **Swap mode:** The "Swap mode: Off/On" button toggles tap-to-select then tap-to-swap (two taps to swap two tiles), for accessibility and mobile.
- **Drag and drop:** Uses HTML5 drag-and-drop; touch devices can use tap-to-swap or swap mode.

---

## Deploy (Netlify / Vercel)

- **Netlify:** Connect the repo (or drag-and-drop the `dist/` folder), build command `npm run build`, publish directory `dist`.
- **Vercel:** Connect the repo; build command `npm run build`, output directory `dist`.

The app is static; no server or API is required. After deploy, use the URL they give you as the link to send by email.
