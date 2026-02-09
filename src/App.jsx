import { useState, useRef, useCallback, useEffect } from "react";
import { fisherYatesShuffle } from "./utils";

// ============ CONFIG (customize copy, default image, effects) ============
// Puzzle image: the app uses the image in public/ — same image when she clicks your link.
// To use YOUR photo: put your image in public/ as puzzle-image.jpg (or .png), then set defaultImageUrl to '/puzzle-image.jpg' below.
const CONFIG = {
  secretCode: "22.75",
  welcomeMessages: [
    "Hey Sloumtii! 👋",
    "Welcome...",
    "I have something special for you 💕",
    "Let's begin!",
  ],
  welcomeDelayMs: 1800,
  landingTitle: "Will you be my Valentine?",
  gateTitle: "Hmm... you must do a test first 😉",
  gateSubtitle: "This image is your puzzle — complete it to pass the test!",
  finalMessageDefault:
    "You did it! You passed the test — You will be my valentine forever! 💕",
  flowersMessage: "Here are some flowers for you 🌸",
  oopsMessage: "Oops, you have allergies... my bad 😅",
  heartMessage: "Here is my heart instead ❤️",
  noButtonTooltips: ["Nope!", "Try again!", "Shy button — it moved!"],
  noButtonKeyboardMessage:
    "Shy button — use your pointer to try to click it! 😉",
  tipText: "Tip: Try to click 'No' — it's shy 😉",
  puzzleSizePx: 360,
  letterButtonLabel: "💌 A letter for you",
  letterButtonHint: "Click to open",
  celebrateModalTitle: "Let's Celebrate!",
  celebrateModalBody:
    "Isleeeeeeem ya isleem, N7ebbek barcha barcha barcha wlbarcha 3amerha latofa. I've loved you since day one, I love you today, and I will love you forever akbidti l8alya. 7obi w7obek fsme met3aleg ya na5dhik ya nhar y8aleg. Wana met2eked eno 3maer chi 7aja ma8atefrre9na wena wenti nejmou n3ichou a7ssen 3icha wankono as3ed 3illaaa. Kanb8ik bzeeeef asloumti 🙃❤️",
  celebrateModalSongText:
    "This song feels like it was written for you — every word tells our story. Just like the song says, ‘you may not be perfect in the world’s eyes, but you’re perfect for me,’ and honestly, to me, you’ve always been the most perfect girl I’ve ever met. I’m incredibly proud of you — EVERY SINGLE DAY.",
  celebrateModalSongHint:
    "Click the link below and listen with your heart — it's our song. 💕",
  celebrateModalSongUrl:
    "https://music.youtube.com/watch?v=ORrFJ63nlcA&si=pdcEQHFXyXwGw2Kw",
  celebrateModalSongLabel: "Listen to Perfect – Ed Sheeran 🎵",
  celebrateModalVideoUrl: "https://www.youtube.com/embed/SOJpE1KMUbo",
  celebrateModalVideoCaption:
    "And here is the song that you like so much — enjoy it with all your heart ✨💕",
  defaultImageUrl: "/WhatsApp Image 2026-02-02 at 23.44.16.jpeg",
  gifFlowers: "Take This Rose GIF.gif",
  gifOops: "White Cat Omg Sticker by Snooze Kittens.gif",
  gifHeart: "My Heart Love GIF by PlayDappTown.gif",
  gifCodeHeart: "cute.gif     ",
  gifCodeLove: "cute.gif",
  games: [
    { id: "hearts-memory", label: "💕 Hearts Memory" },
    { id: "heart-sequence", label: "💗 Heart Sequence" },
  ],
  // Success celebration — replace with your own GIFs (put in public/)
  gifGameSuccess: "/Dance Dancing GIF.gif",
  gifGameParty: "/kuromi-dance-melody-dance.gif",
};

// ============ VIEWS ============
const VIEWS = {
  CODE: "code",
  WELCOME: "welcome",
  LANDING: "landing",
  GATE: "gate",
  PUZZLE: "puzzle",
  SOLVED: "solved",
  GAME_HEARTS_MEMORY: "game-hearts-memory",
  GAME_HEART_SEQUENCE: "game-heart-sequence",
};

// ============ SOUND & HAPTIC ============
function playChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1);
    osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.5);
  } catch (_) {}
}

function playTick() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.08);
  } catch (_) {}
}

function playSuccessMove() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);
      const start = t + i * 0.06;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.12, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.01, start + 0.22);
      osc.start(start);
      osc.stop(start + 0.25);
    });
  } catch (_) {}
}

function playLose() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(200, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.18);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.2);
  } catch (_) {}
}

function hapticLight() {
  if (navigator.vibrate) navigator.vibrate(10);
}

// ============ CODE GATE ============
function CodeGate({ secretCode, onUnlock, gifCodeHeart, gifCodeLove }) {
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (String(input).trim() === secretCode) {
      playTick();
      hapticLight();
      onUnlock();
    } else {
      setError(true);
      setInput("");
    }
  };

  return (
    <section className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none flex justify-around items-center opacity-40">
        {gifCodeHeart && (
          <img
            src={gifCodeHeart}
            alt=""
            className="w-28 h-28 object-contain animate-pulse"
          />
        )}
        {gifCodeLove && (
          <img
            src={gifCodeLove}
            alt=""
            className="w-24 h-24 object-contain animate-pulse"
            style={{ animationDelay: "0.5s" }}
          />
        )}
        {gifCodeHeart && (
          <img
            src={gifCodeHeart}
            alt=""
            className="w-20 h-20 object-contain animate-pulse"
            style={{ animationDelay: "1s" }}
          />
        )}
      </div>
      <div className="w-full max-w-sm rounded-2xl bg-white/95 shadow-xl p-6 border-2 border-rose-200 relative z-10 animate-fade-in">
        <div className="flex justify-center gap-2 mb-4 items-center">
          <span className="text-3xl">🔐</span>
          {gifCodeHeart && (
            <img
              src={gifCodeHeart}
              alt=""
              className="w-16 h-16 object-contain"
            />
          )}
        </div>
        <p className="text-center text-rose-800 font-medium mb-1">
          Enter the secret code
        </p>
        <p className="text-center text-rose-600 text-sm mb-4">
          to unlock something special 💕
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setError(false);
            }}
            placeholder="Your code..."
            className="w-full rounded-xl border-2 border-rose-200 px-4 py-3 text-center text-rose-900 focus:ring-2 focus:ring-rose-300 focus:border-rose-300 transition-all"
            autoFocus
          />
          {error && (
            <p className="text-red-500 text-sm text-center flex items-center justify-center gap-1">
              <span>❌</span> Wrong code — try again!
            </p>
          )}
          <button
            type="submit"
            className="py-3 rounded-xl bg-gradient-to-r from-rose-400 to-rose-500 text-white font-medium hover:from-rose-500 hover:to-rose-600 hover:scale-[1.02] active:scale-100 transition-all shadow-lg shadow-rose-200/50"
          >
            Unlock ✨
          </button>
        </form>
      </div>
    </section>
  );
}

// ============ WELCOME SEQUENCE ============
function WelcomeSequence({ messages, delayMs, onComplete }) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (index >= messages.length) {
      onComplete();
      return;
    }
    const hide = setTimeout(() => setVisible(false), delayMs - 300);
    const next = setTimeout(() => {
      setIndex((i) => i + 1);
      setVisible(true);
    }, delayMs);
    return () => {
      clearTimeout(hide);
      clearTimeout(next);
    };
  }, [index, messages.length, delayMs, onComplete]);

  if (index >= messages.length) return null;
  const current = messages[index];
  const nameMatch = current.match(/^(.*?)(SLOUUMTI+)(.*)$/i);
  return (
    <section className="min-h-screen flex items-center justify-center p-4">
      <p
        className={`text-2xl sm:text-3xl text-rose-900 font-medium transition-opacity duration-500 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        style={{ fontFamily: '"Great Vibes", cursive' }}
      >
        {nameMatch ? (
          <>
            {nameMatch[1]}
            <span
              style={{ fontFamily: '"Poppins", sans-serif', fontWeight: 600 }}
            >
              {nameMatch[2]}
            </span>
            {nameMatch[3]}
          </>
        ) : (
          current
        )}
      </p>
    </section>
  );
}

// ============ LANDING: No-button dodge logic ============
// We store position as { x, y } in % of card. On mouse move, if cursor is within a small radius of the No button, move the button to a new random position inside the card (with padding so it stays fully visible). Keyboard focus on No does NOT move the button; we show a cheeky message instead.

function Landing({ onYes, noButtonTooltips, tipText, landingTitle, soundOn }) {
  const cardRef = useRef(null);
  const titleRef = useRef(null);
  const yesButtonRef = useRef(null);
  const tipRef = useRef(null);
  const hintRef = useRef(null);
  const noPosRef = useRef({ x: 55, y: 55 });
  const [dodgeMode, setDodgeMode] = useState(false);
  const [noPos, setNoPosState] = useState({ x: 55, y: 55 });
  const setNoPos = (v) => {
    noPosRef.current = typeof v === "function" ? v(noPosRef.current) : v;
    setNoPosState(noPosRef.current);
  };
  const [tooltipIndex, setTooltipIndex] = useState(0);
  const [noJustMoved, setNoJustMoved] = useState(false);
  const [dodgeCount, setDodgeCount] = useState(0);
  const [hintIndex, setHintIndex] = useState(0);
  const lastMoveRef = useRef(0);
  const lastCursorRef = useRef({ x: 0, y: 0 });
  const DODGE_RADIUS = 110;
  const MOVE_COOLDOWN = 120;
  const NO_BTN_W = 100;
  const NO_BTN_H = 40;
  const margin = Math.max(NO_BTN_W, NO_BTN_H) / 2;
  const gridStep = 8;
  const FLY_DISTANCE = 125;

  const FUN_HINTS = [
    "This No button is just running laps at this point 🙂",
    "Meanwhile, the Yes button is calmly waiting right there 🙂",
    "Honestly, the Yes button looks like the smarter choice 🙂",
  ];

  const moveNoButton = useCallback(
    (cursorX, cursorY, overrideNoCenter) => {
      if (!cardRef.current || !titleRef.current || !yesButtonRef.current)
        return;
      const card = cardRef.current.getBoundingClientRect();
      const title = titleRef.current.getBoundingClientRect();
      const yes = yesButtonRef.current.getBoundingClientRect();
      const tip = tipRef.current?.getBoundingClientRect?.() ?? null;
      const hint = hintRef.current?.getBoundingClientRect?.() ?? null;
      const PAD = 6;
      const PAD_HINT_TIP = 10;
      const PAD_HINT = 22;
      const expand = (r, p) => ({
        left: r.left - p,
        right: r.right + p,
        top: r.top - p,
        bottom: r.bottom + p,
      });
      const overlaps = (no, other) =>
        no.left < other.right &&
        no.right > other.left &&
        no.top < other.bottom &&
        no.bottom > other.top;

      const messagesZone =
        hintIndex > 0 &&
        (() => {
          const z = {
            left: card.left,
            right: card.right,
            top: title.bottom,
            bottom: yes.top,
          };
          return {
            left: z.left - PAD_HINT,
            right: z.right + PAD_HINT,
            top: z.top - PAD_HINT,
            bottom: z.bottom,
          };
        })();

      const pos = overrideNoCenter ?? noPosRef.current;
      const noCenterX = card.left + (card.width * pos.x) / 100;
      const noCenterY = card.top + (card.height * pos.y) / 100;
      let dx = noCenterX - cursorX;
      let dy = noCenterY - cursorY;
      let len = Math.hypot(dx, dy);
      if (len < 8) {
        dx = dx >= 0 ? 1 : -1;
        dy = dy >= 0 ? 1 : -1;
        len = Math.hypot(dx, dy);
        dx /= len;
        dy /= len;
      } else {
        dx /= len;
        dy /= len;
      }

      const validSpots = [];
      for (let mult = 4; mult >= 1; mult--) {
        const dist = FLY_DISTANCE * mult;
        const tryX = noCenterX + dx * dist;
        const tryY = noCenterY + dy * dist;
        for (let ox = -gridStep; ox <= gridStep; ox += gridStep) {
          for (let oy = -gridStep; oy <= gridStep; oy += gridStep) {
            const cx = tryX + ox;
            const cy = tryY + oy;
            if (cx < card.left + margin || cx > card.right - margin) continue;
            if (cy < card.top + margin || cy > card.bottom - margin) continue;
            const noRect = {
              left: cx - NO_BTN_W / 2,
              right: cx + NO_BTN_W / 2,
              top: cy - NO_BTN_H / 2,
              bottom: cy + NO_BTN_H / 2,
            };
            if (
              !overlaps(noRect, expand(title, PAD)) &&
              !overlaps(noRect, expand(yes, PAD)) &&
              (!messagesZone || !overlaps(noRect, messagesZone)) &&
              (!tip || !overlaps(noRect, expand(tip, PAD_HINT_TIP))) &&
              (!hint || !overlaps(noRect, expand(hint, PAD_HINT)))
            ) {
              validSpots.push({ cx, cy });
            }
          }
        }
        if (validSpots.length > 0) break;
      }

      const tryGrid = (step) => {
        const out = [];
        for (
          let cx = card.left + margin;
          cx <= card.right - margin;
          cx += step
        ) {
          for (
            let cy = card.top + margin;
            cy <= card.bottom - margin;
            cy += step
          ) {
            const noRect = {
              left: cx - NO_BTN_W / 2,
              right: cx + NO_BTN_W / 2,
              top: cy - NO_BTN_H / 2,
              bottom: cy + NO_BTN_H / 2,
            };
            if (
              !overlaps(noRect, expand(title, PAD)) &&
              !overlaps(noRect, expand(yes, PAD)) &&
              (!messagesZone || !overlaps(noRect, messagesZone)) &&
              (!tip || !overlaps(noRect, expand(tip, PAD_HINT_TIP))) &&
              (!hint || !overlaps(noRect, expand(hint, PAD_HINT)))
            ) {
              out.push({ cx, cy });
            }
          }
        }
        return out;
      };
      if (validSpots.length === 0) {
        validSpots.push(...tryGrid(gridStep));
      }
      if (validSpots.length === 0) {
        validSpots.push(...tryGrid(6));
      }
      if (validSpots.length === 0) return;
      const distFromCursor = (s) => Math.hypot(s.cx - cursorX, s.cy - cursorY);
      const chosen = validSpots.reduce((best, s) =>
        distFromCursor(s) > distFromCursor(best) ? s : best
      );
      const cxPct = ((chosen.cx - card.left) / card.width) * 100;
      const cyPct = ((chosen.cy - card.top) / card.height) * 100;
      setNoPos({ x: cxPct, y: cyPct });
      setTooltipIndex((i) => (i + 1) % noButtonTooltips.length);
      setNoJustMoved(true);
      setDodgeCount((prev) => {
        const next = prev + 1;
        if (next >= 8 && hintIndex === 0) {
          setHintIndex(1);
        } else if (next >= 16 && hintIndex === 1) {
          setHintIndex(2);
        }
        return next;
      });
      setTimeout(() => setNoJustMoved(false), 250);
    },
    [noButtonTooltips.length, hintIndex]
  );

  const handleMouseMove = useCallback(
    (e) => {
      lastCursorRef.current = { x: e.clientX, y: e.clientY };
      if (!dodgeMode) return;
      const now = Date.now();
      if (now - lastMoveRef.current < MOVE_COOLDOWN) return;
      if (!cardRef.current) return;
      const pos = noPosRef.current;
      const rect = cardRef.current.getBoundingClientRect();
      const noCenterX = rect.left + (rect.width * pos.x) / 100;
      const noCenterY = rect.top + (rect.height * pos.y) / 100;
      const dist = Math.hypot(e.clientX - noCenterX, e.clientY - noCenterY);
      if (dist < DODGE_RADIUS) {
        lastMoveRef.current = now;
        moveNoButton(e.clientX, e.clientY);
      }
    },
    [dodgeMode, moveNoButton]
  );

  const handleNoHover = useCallback(
    (e) => {
      const btn = e?.currentTarget;
      const card = cardRef.current;
      let initialPos = noPosRef.current;
      if (btn && card) {
        const cardRect = card.getBoundingClientRect();
        const btnRect = btn.getBoundingClientRect();
        const cx =
          (((btnRect.left + btnRect.right) / 2 - cardRect.left) /
            cardRect.width) *
          100;
        const cy =
          (((btnRect.top + btnRect.bottom) / 2 - cardRect.top) /
            cardRect.height) *
          100;
        initialPos = { x: cx, y: cy };
        setNoPos(initialPos);
      }
      setDodgeMode(true);
      lastMoveRef.current = 0;
      if (e?.clientX != null && e?.clientY != null) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() =>
            moveNoButton(e.clientX, e.clientY, initialPos)
          );
        });
      }
    },
    [moveNoButton]
  );

  useEffect(() => {
    if (dodgeMode && hintIndex > 0) {
      const { x, y } = lastCursorRef.current;
      requestAnimationFrame(() => {
        moveNoButton(x, y);
      });
    }
  }, [hintIndex, dodgeMode, moveNoButton]);

  return (
    <section
      className="min-h-screen flex flex-col items-center justify-center p-4"
      onMouseMove={handleMouseMove}
      aria-label="Valentine proposal"
    >
      <div
        ref={cardRef}
        className="relative w-full max-w-md min-h-[280px] rounded-3xl bg-white/90 shadow-xl shadow-rose-200/50 p-8 sm:p-10 border border-rose-100"
      >
        <h1
          ref={titleRef}
          className="text-3xl sm:text-4xl text-center text-rose-900 mb-8"
          style={{ fontFamily: '"Great Vibes", cursive' }}
        >
          {landingTitle}
        </h1>
        {dodgeMode && hintIndex > 0 && (
          <p
            key={hintIndex}
            ref={hintRef}
            className="mb-3 text-center text-rose-600 text-sm font-medium px-2 hint-reveal"
          >
            {FUN_HINTS[hintIndex - 1]} 🙂
            {hintIndex === 2 && (
              <span className="block mt-1 text-rose-400 text-base">↓</span>
            )}
          </p>
        )}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <button
            ref={yesButtonRef}
            type="button"
            onClick={() => {
              if (soundOn) playTick();
              hapticLight();
              onYes();
            }}
            className="px-8 py-3 rounded-xl bg-gradient-to-r from-rose-400 to-rose-500 text-white font-medium shadow-lg shadow-rose-300/50 hover:from-rose-500 hover:to-rose-600 hover:scale-105 active:scale-100 transition-all focus:outline-none focus:ring-2 focus:ring-rose-400 focus:ring-offset-2"
            aria-label="Yes, I will be your Valentine"
          >
            Yes
          </button>
          {!dodgeMode ? (
            <button
              type="button"
              onMouseEnter={handleNoHover}
              className="px-6 py-2.5 rounded-xl bg-gray-200 text-gray-600 font-medium hover:bg-gray-300 transition-colors"
              title={noButtonTooltips[0]}
              aria-label="No (shy button)"
            >
              No
            </button>
          ) : null}
        </div>
        {dodgeMode && (
          <span
            role="presentation"
            className={`absolute px-6 py-2.5 rounded-xl bg-gray-200 text-gray-600 font-medium pointer-events-none select-none no-btn-dodge ${
              noJustMoved ? "animate-bounce-soft" : ""
            }`}
            style={{
              left: `${noPos.x}%`,
              top: `${noPos.y}%`,
              transform: "translate(-50%, -50%) translateZ(0)",
              transition:
                "left 0.45s cubic-bezier(0.22, 1, 0.36, 1), top 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            title={noButtonTooltips[tooltipIndex]}
            aria-hidden="true"
          >
            No
          </span>
        )}
        <p ref={tipRef} className="mt-6 text-center text-sm text-rose-500/90">
          {tipText}
        </p>
      </div>
    </section>
  );
}

// ============ GATE: Grid size only (image is fixed from project) ============
function Gate({
  gateTitle,
  gateSubtitle,
  finalMessageDefault,
  defaultImageUrl,
  onStart,
  soundOn,
}) {
  const [gridSize, setGridSize] = useState(3);

  const handleStart = () => {
    if (soundOn) {
      playTick();
      hapticLight();
    }
    onStart({
      imageUrl: defaultImageUrl,
      gridSize,
      finalMessage: finalMessageDefault,
    });
  };

  return (
    <section className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white/90 shadow-xl shadow-rose-200/50 p-6 sm:p-8 border border-rose-100">
        <h2 className="text-xl sm:text-2xl font-semibold text-center text-rose-900 mb-2">
          {gateTitle}
        </h2>
        <p className="text-center text-rose-700/90 text-sm sm:text-base mb-6">
          {gateSubtitle}
        </p>

        {defaultImageUrl && (
          <div className="mt-3 rounded-xl overflow-hidden border-2 border-rose-200 bg-rose-50/50 flex items-center justify-center min-h-[200px]">
            <img
              src={defaultImageUrl}
              alt="Your puzzle image"
              className="max-w-full max-h-[280px] w-auto h-auto object-contain"
            />
          </div>
        )}

        <label className="block text-sm font-medium text-rose-800 mt-4 mb-3">
          Grid size
        </label>
        <div
          className="flex gap-2"
          role="radiogroup"
          aria-label="Puzzle grid size"
        >
          {[2, 3, 4].map((n) => (
            <label
              key={n}
              className={`flex-1 flex items-center justify-center py-3 px-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                gridSize === n
                  ? "border-rose-400 bg-rose-100 text-rose-800 shadow-md shadow-rose-200/50"
                  : "border-rose-200 bg-white/80 text-rose-600 hover:border-rose-300 hover:bg-rose-50/80"
              }`}
              style={{ fontFamily: '"Cormorant Garamond", serif' }}
            >
              <input
                type="radio"
                name="gridSize"
                checked={gridSize === n}
                onChange={() => setGridSize(n)}
                className="sr-only"
                aria-label={`${n} by ${n} grid`}
              />
              <span className="font-semibold text-lg">
                {n}×{n}
              </span>
            </label>
          ))}
        </div>

        <button
          type="button"
          onClick={handleStart}
          className="mt-6 w-full py-3 rounded-xl bg-gradient-to-r from-rose-400 to-rose-500 text-white font-medium shadow-lg shadow-rose-300/50 hover:from-rose-500 hover:to-rose-600 hover:scale-[1.02] active:scale-100 transition-all focus:outline-none focus:ring-2 focus:ring-rose-400 focus:ring-offset-2"
          aria-label="Start the puzzle test"
        >
          Start the test
        </button>
      </div>
    </section>
  );
}

// ============ PUZZLE: Tile grid with drag and tap-to-swap ============
function PuzzleBoard({
  imageUrl,
  gridSize,
  puzzleSizePx,
  onSolved,
  finalMessage,
  soundOn,
}) {
  const N = gridSize;
  const total = N * N;
  const [tileOrder, setTileOrder] = useState(() =>
    fisherYatesShuffle(Array.from({ length: total }, (_, i) => i))
  );
  const [draggingIndex, setDraggingIndex] = useState(null);
  const dragOverIndexRef = useRef(null);
  const hasFiredSolvedRef = useRef(false);

  const correctOrder = Array.from({ length: total }, (_, i) => i);
  const isSolved =
    tileOrder.length === correctOrder.length &&
    tileOrder.every((v, i) => v === correctOrder[i]);

  const [showSolvedReveal, setShowSolvedReveal] = useState(false);

  useEffect(() => {
    if (isSolved && !hasFiredSolvedRef.current) {
      hasFiredSolvedRef.current = true;
      setShowSolvedReveal(true);
      if (soundOn) playChime();
      const t = setTimeout(() => {
        onSolved({ finalMessage });
      }, 1200);
      return () => clearTimeout(t);
    }
  }, [isSolved, soundOn, onSolved, finalMessage]);

  const swap = useCallback(
    (i, j) => {
      if (i === j) return;
      if (soundOn) {
        playTick();
        hapticLight();
      }
      setTileOrder((prev) => {
        const next = [...prev];
        [next[i], next[j]] = [next[j], next[i]];
        return next;
      });
    },
    [soundOn]
  );

  const handleDragStart = (e, index) => {
    setDraggingIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(index));
    e.dataTransfer.setDragImage(new Image(), 0, 0);
  };
  const handleDragOver = (e, index) => {
    e.preventDefault();
    dragOverIndexRef.current = index;
  };
  const handleDragEnd = () => {
    setDraggingIndex(null);
  };
  const handleDrop = (e, dropIndex) => {
    e.preventDefault();
    const from = draggingIndex;
    if (from != null && from !== dropIndex) swap(from, dropIndex);
    setDraggingIndex(null);
  };

  const shuffleTiles = () => {
    setTileOrder(
      fisherYatesShuffle(Array.from({ length: total }, (_, i) => i))
    );
  };

  const tileSizePct = 100 / N;
  const bgSize = N * 100;

  return (
    <section className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="flex flex-col items-center gap-4 max-w-[min(360px,calc(100vw-2rem))]">
        <p className="text-rose-800 font-medium text-center">
          Complete the image by dragging the tiles into the right order.
        </p>
        <p className="text-rose-600 text-sm text-center -mt-2">
          Drag a tile and drop it onto another tile to swap their positions.
          Keep swapping until the image is complete.
        </p>
        <p className="text-rose-800 text-sm">
          Pieces correct: {tileOrder.filter((v, i) => v === i).length} / {total}
        </p>
        <div
          className={`relative rounded-xl overflow-hidden border-2 shadow-xl bg-rose-50/50 w-[min(360px,calc(100vw-2rem))] aspect-square max-w-full transition-all duration-700 ${
            showSolvedReveal
              ? "border-rose-400 shadow-rose-300/50 scale-[1.02]"
              : "border-rose-200"
          }`}
          style={{ maxWidth: puzzleSizePx }}
          role="img"
          aria-label={`Puzzle grid ${N} by ${N}, drag tiles to swap`}
        >
          {tileOrder.map((pieceId, index) => {
            const row = Math.floor(pieceId / N);
            const col = pieceId % N;
            const bgX = N > 1 ? (col * 100) / (N - 1) : 0;
            const bgY = N > 1 ? (row * 100) / (N - 1) : 0;
            const isDragging = draggingIndex === index;
            return (
              <div
                key={`${index}-${tileOrder[index]}`}
                draggable
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                onDrop={(e) => handleDrop(e, index)}
                className="absolute border border-rose-200/80 cursor-grab active:cursor-grabbing transition-transform duration-150 touch-none bg-rose-100"
                style={{
                  width: `${tileSizePct}%`,
                  height: `${tileSizePct}%`,
                  left: `${(index % N) * tileSizePct}%`,
                  top: `${Math.floor(index / N) * tileSizePct}%`,
                  backgroundImage: imageUrl
                    ? `url("${encodeURI(imageUrl).replace(/"/g, "%22")}")`
                    : undefined,
                  backgroundRepeat: "no-repeat",
                  backgroundSize: `${bgSize}% ${bgSize}%`,
                  backgroundPosition: `${bgX}% ${bgY}%`,
                  zIndex: isDragging ? 20 : 1,
                  transform: isDragging ? "scale(1.08)" : "scale(1)",
                  boxShadow: isDragging
                    ? "0 10px 25px -5px rgb(0 0 0 / 0.15)"
                    : undefined,
                }}
                role="button"
                aria-label={`Tile ${index + 1}, drag to swap`}
              />
            );
          })}
        </div>
        <div className="flex flex-wrap gap-2 justify-center">
          <button
            type="button"
            onClick={shuffleTiles}
            className="px-4 py-2 rounded-lg bg-rose-100 text-rose-800 font-medium hover:bg-rose-200 focus:outline-none focus:ring-2 focus:ring-rose-300"
            aria-label="Shuffle tiles"
          >
            Shuffle
          </button>
          <button
            type="button"
            onClick={() => onSolved({ finalMessage, giveUp: true })}
            className="px-4 py-2 rounded-lg bg-gray-200 text-gray-600 font-medium hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
            aria-label="Give up and see the message"
          >
            Give Up
          </button>
        </div>
      </div>
    </section>
  );
}

// ============ SOLVED: Hearts + confetti + message ============
function SolvedView({
  finalMessage,
  onCelebrate,
  onBack,
  flowersMessage,
  oopsMessage,
  heartMessage,
  gifFlowers,
  gifOops,
  gifHeart,
  letterButtonLabel,
  letterButtonHint,
  celebrateModalTitle,
  celebrateModalBody,
  celebrateModalSongText,
  celebrateModalSongHint,
  celebrateModalSongUrl,
  celebrateModalSongLabel,
  celebrateModalVideoUrl,
  celebrateModalVideoCaption,
  games,
  onPlayGame,
}) {
  const [showLetter, setShowLetter] = useState(false);
  const [letterAnimated, setLetterAnimated] = useState(false);
  const [hearts, setHearts] = useState([]);
  const confettiRef = useRef(null);

  useEffect(() => {
    const count = 40;
    const newHearts = Array.from({ length: count }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 2,
      duration: 3 + Math.random() * 2,
      size: 12 + Math.random() * 16,
    }));
    setHearts(newHearts);
  }, []);

  useEffect(() => {
    if (confettiRef.current) return;
    const container = document.createElement("div");
    container.className =
      "fixed inset-0 pointer-events-none overflow-hidden z-30";
    container.setAttribute("aria-hidden", "true");
    document.body.appendChild(container);
    const colors = ["#f43f5e", "#fb7185", "#fbcfe8", "#fde68a", "#d4a574"];
    for (let i = 0; i < 80; i++) {
      const el = document.createElement("div");
      el.style.cssText = `
        position: absolute;
        width: 8px;
        height: 8px;
        background: ${colors[i % colors.length]};
        left: ${Math.random() * 100}vw;
        top: -10px;
        animation: confetti-fall ${4 + Math.random() * 3}s linear forwards;
        animation-delay: ${Math.random() * 0.5}s;
        transform: rotate(${Math.random() * 360}deg);
        border-radius: ${Math.random() > 0.5 ? "50%" : "0"};
      `;
      container.appendChild(el);
    }
    confettiRef.current = container;
    return () => {
      if (confettiRef.current && confettiRef.current.parentNode) {
        confettiRef.current.parentNode.removeChild(confettiRef.current);
      }
    };
  }, []);

  return (
    <section className="min-h-screen flex flex-col items-center justify-center p-4 relative">
      <div
        className="fixed inset-0 pointer-events-none overflow-hidden"
        aria-hidden="true"
      >
        {hearts.map((h) => (
          <div
            key={h.id}
            className="absolute animate-float-up text-rose-400"
            style={{
              left: `${h.left}%`,
              bottom: "-20px",
              width: h.size,
              height: h.size,
              animationDelay: `${h.delay}s`,
              animationDuration: `${h.duration}s`,
            }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="w-full h-full"
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </div>
        ))}
      </div>

      <div className="relative z-10 max-w-md rounded-2xl bg-white/95 shadow-xl shadow-rose-200/50 p-6 border border-rose-100 text-center">
        <p
          className="text-xl sm:text-2xl text-rose-900 font-medium leading-relaxed mb-4 animate-text-reveal"
          style={{ fontFamily: '"Great Vibes", cursive' }}
        >
          {finalMessage}
        </p>
        {flowersMessage && (
          <div className="space-y-4">
            <div
              className="animate-text-reveal"
              style={{
                animationDelay: "0.1s",
                opacity: 0,
                animationFillMode: "forwards",
              }}
            >
              <p
                className="text-lg sm:text-xl text-rose-800 mb-1.5"
                style={{
                  fontFamily: '"Cormorant Garamond", serif',
                  fontStyle: "italic",
                }}
              >
                {flowersMessage}
              </p>
              {gifFlowers && (
                <img
                  src={gifFlowers}
                  alt=""
                  className="mx-auto w-20 h-20 sm:w-24 sm:h-24 object-contain rounded-xl"
                />
              )}
            </div>
            <div
              className="animate-text-reveal"
              style={{
                animationDelay: "0.25s",
                opacity: 0,
                animationFillMode: "forwards",
              }}
            >
              <p
                className="text-base sm:text-lg text-rose-600 mb-1.5"
                style={{
                  fontFamily: '"Cormorant Garamond", serif',
                  fontStyle: "italic",
                }}
              >
                {oopsMessage}
              </p>
              {gifOops && (
                <img
                  src={gifOops}
                  alt=""
                  className="mx-auto w-16 h-16 sm:w-20 sm:h-20 object-contain rounded-xl"
                />
              )}
            </div>
            <div
              className="animate-text-reveal"
              style={{
                animationDelay: "0.4s",
                opacity: 0,
                animationFillMode: "forwards",
              }}
            >
              <p
                className="text-lg sm:text-xl text-rose-800 font-medium mb-1.5"
                style={{
                  fontFamily: '"Cormorant Garamond", serif',
                  fontStyle: "italic",
                }}
              >
                {heartMessage}
              </p>
              {gifHeart && (
                <img
                  src={gifHeart}
                  alt=""
                  className="mx-auto w-20 h-20 sm:w-24 sm:h-24 object-contain rounded-xl"
                />
              )}
            </div>
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-2 justify-center items-center mt-5 pt-2">
          <button
            type="button"
            onClick={() => {
              playTick();
              hapticLight();
              setShowLetter(true);
              setTimeout(() => setLetterAnimated(true), 50);
            }}
            className="letter-btn px-8 py-4 hover:scale-105 active:scale-100 transition-transform focus:outline-none focus:ring-2 focus:ring-rose-300 focus:ring-offset-2 text-rose-800 font-medium"
            style={{ fontFamily: '"Cormorant Garamond", serif' }}
            aria-label="Open your letter"
          >
            <span className="relative z-10 block text-center text-xl">
              {letterButtonLabel || "💌 A letter for you"}
            </span>
            <span className="relative z-10 block text-center text-sm text-rose-600 mt-0.5 italic">
              {letterButtonHint || "Click to open"}
            </span>
          </button>
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-3 rounded-xl bg-rose-100 text-rose-800 font-medium hover:bg-rose-200 focus:outline-none focus:ring-2 focus:ring-rose-300 focus:ring-offset-2 text-lg"
            style={{ fontFamily: '"Cormorant Garamond", serif' }}
            aria-label="Back to start"
          >
            Back
          </button>
        </div>
      </div>

      {showLetter && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/35 letter-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="celebrate-title"
          onClick={(e) => e.target === e.currentTarget && setShowLetter(false)}
        >
          <div
            className={`letter-paper parchment-scroll p-6 max-w-md max-h-[90vh] overflow-y-auto ${
              letterAnimated ? "letter-emerge" : "opacity-0"
            }`}
            style={{ transformOrigin: "center bottom" }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3
              id="celebrate-title"
              className="text-xl font-semibold text-rose-900 mb-4"
              style={{ fontFamily: '"Great Vibes", cursive' }}
            >
              {celebrateModalTitle}
            </h3>
            <div className="letter-content">
              <p
                className="text-rose-800 mb-4 whitespace-pre-line text-[16px]"
                style={{ lineHeight: "28px" }}
              >
                {celebrateModalBody}
              </p>
              {celebrateModalSongText && (
                <p
                  className="text-rose-700 mb-3 text-[16px]"
                  style={{ lineHeight: "28px" }}
                >
                  {celebrateModalSongText}
                </p>
              )}
              {celebrateModalSongHint && (
                <p className="text-rose-600 text-sm mb-3">
                  {celebrateModalSongHint}
                </p>
              )}
              {celebrateModalSongUrl && (
                <a
                  href={celebrateModalSongUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block px-5 py-3 rounded-xl bg-gradient-to-r from-rose-400 to-rose-500 text-white font-medium hover:from-rose-500 hover:to-rose-600 shadow-md shadow-rose-200/50 transition-all"
                >
                  {celebrateModalSongLabel || "Listen here"}
                </a>
              )}
            </div>
            {celebrateModalVideoUrl && (
              <div className="mb-4">
                <p className="text-rose-700 text-sm mb-2 font-medium">
                  {celebrateModalVideoCaption}
                </p>
                <div className="aspect-video rounded-xl overflow-hidden shadow-lg shadow-rose-200/30">
                  <iframe
                    src={celebrateModalVideoUrl}
                    title="Celebration video"
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full"
                  />
                </div>
              </div>
            )}
            {games && games.length > 0 && (
              <div className="pt-4 border-t border-rose-200/60">
                <p className="text-rose-700 text-sm font-medium mb-2">
                  Play a little game together 💕
                </p>
                <div className="flex flex-wrap gap-2">
                  {games.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        setShowLetter(false);
                        onPlayGame?.(g.id);
                      }}
                      className="px-4 py-2 rounded-xl bg-rose-100 text-rose-800 text-sm font-medium hover:bg-rose-200 transition-colors"
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={() => setShowLetter(false)}
              className="w-full mt-4 py-3 rounded-xl bg-gradient-to-r from-rose-400 to-rose-500 text-white font-medium hover:from-rose-500 hover:to-rose-600 shadow-md transition-all"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

// ============ GAME SUCCESS CELEBRATION (permanent confetti backdrop) ============
function GameSuccessCelebration() {
  const confettiRef = useRef(null);

  useEffect(() => {
    const colors = ["#f43f5e", "#fda4af", "#fb7185", "#ec4899", "#f472b6"];
    const el = confettiRef.current;
    if (!el) return;
    for (let i = 0; i < 60; i++) {
      const span = document.createElement("span");
      span.style.cssText = `
        position:absolute;width:10px;height:10px;
        background:${colors[i % colors.length]};
        left:${Math.random() * 100}vw;top:-20px;
        animation:confetti-fall ${2.5 + Math.random() * 1.5}s linear forwards;
        animation-delay:${Math.random() * 0.3}s;
        border-radius:${Math.random() > 0.5 ? "50%" : "2px"};
      `;
      el.appendChild(span);
    }
  }, []);

  return (
    <div
      className="fixed inset-0 z-40 overflow-hidden pointer-events-none"
      aria-hidden="true"
    >
      <div ref={confettiRef} className="absolute inset-0" />
    </div>
  );
}

// ============ GAME 1: Hearts Memory ============
const HEARTS_EMOJIS = ["❤️", "💕", "💗", "💖", "🌸", "💝", "🌹", "💘"];
function HeartsMemoryGame({ onBack, soundOn, gifGameSuccess, gifGameParty }) {
  const pairs = [...HEARTS_EMOJIS, ...HEARTS_EMOJIS];
  const [cards, setCards] = useState(() =>
    fisherYatesShuffle(
      pairs.map((v, i) => ({ id: i, emoji: v, flipped: false, matched: false }))
    )
  );
  const [flipped, setFlipped] = useState([]);
  const [moves, setMoves] = useState(0);
  const [hasWon, setHasWon] = useState(false);
  const lockRef = useRef(false);

  const handleFlip = (idx) => {
    if (lockRef.current || cards[idx].flipped || cards[idx].matched) return;
    if (flipped.length === 0) {
      if (soundOn) playTick();
      setFlipped([idx]);
      setCards((c) =>
        c.map((x, i) => (i === idx ? { ...x, flipped: true } : x))
      );
    } else if (flipped.length === 1 && flipped[0] !== idx) {
      setFlipped([...flipped, idx]);
      setCards((c) =>
        c.map((x, i) =>
          i === idx || i === flipped[0] ? { ...x, flipped: true } : x
        )
      );
      setMoves((m) => m + 1);
      lockRef.current = true;
      const idxA = flipped[0];
      const idxB = idx;
      const emojiA = cards[idxA].emoji;
      const emojiB = cards[idxB].emoji;
      setTimeout(() => {
        if (emojiA === emojiB) {
          setCards((c) =>
            c.map((x, i) =>
              i === idxA || i === idxB ? { ...x, matched: true } : x
            )
          );
          if (soundOn) playSuccessMove();
        } else {
          if (soundOn) playLose();
          setCards((c) =>
            c.map((x, i) =>
              i === idxA || i === idxB ? { ...x, flipped: false } : x
            )
          );
        }
        setFlipped([]);
        lockRef.current = false;
      }, 600);
    }
  };

  const allMatched = cards.every((c) => c.matched);

  useEffect(() => {
    if (allMatched && !hasWon) {
      setHasWon(true);
      if (soundOn) setTimeout(() => playChime(), 400);
    }
  }, [allMatched, hasWon, soundOn]);

  return (
    <section className="min-h-screen flex flex-col items-center justify-center p-4 relative">
      {allMatched && <GameSuccessCelebration />}
      <div className="relative z-50 flex flex-col items-center">
        <div className="text-center mb-4">
          <h2 className="text-xl font-semibold text-rose-900">
            💕 Hearts Memory
          </h2>
          <p className="text-rose-600 text-sm">
            Match the pairs! Moves: {moves}
          </p>
        </div>
        <div className="grid grid-cols-4 gap-2 max-w-xs">
          {cards.map((card, i) => (
            <button
              key={card.id}
              type="button"
              onClick={() => handleFlip(i)}
              className="w-14 h-14 rounded-xl bg-rose-100 border-2 border-rose-200 flex items-center justify-center text-2xl transition-all hover:bg-rose-200 disabled:opacity-100"
              disabled={card.matched}
            >
              {card.flipped || card.matched ? card.emoji : "❓"}
            </button>
          ))}
        </div>
        {allMatched && (
          <div className="mt-6 text-center flex flex-col items-center gap-4">
            <div className="flex items-center justify-center gap-3">
              {gifGameSuccess && (
                <img
                  src={gifGameSuccess}
                  alt=""
                  className="w-20 h-20 object-contain rounded-xl"
                />
              )}
              <div className="flex flex-col items-center">
                <p
                  className="text-rose-800 font-semibold text-xl"
                  style={{ fontFamily: '"Great Vibes", cursive' }}
                >
                  Party time!
                </p>
                <p className="text-rose-600 text-sm mt-0.5">
                  All pairs matched! 💕
                </p>
              </div>
              {gifGameParty && (
                <img
                  src={gifGameParty}
                  alt=""
                  className="w-20 h-20 object-contain rounded-xl"
                />
              )}
            </div>
            <p className="text-rose-500 text-sm">🎉 🎊 ✨</p>
          </div>
        )}
        <button
          type="button"
          onClick={onBack}
          className="mt-6 px-6 py-2.5 rounded-xl bg-rose-200 text-rose-800 font-medium hover:bg-rose-300 focus:outline-none focus:ring-2 focus:ring-rose-400 relative z-50"
        >
          Back
        </button>
      </div>
    </section>
  );
}

// ============ GAME 2: Heart Sequence (Simon-style) ============
const SEQUENCE_EMOJIS = ["❤️", "💕", "💗", "💖"];
function HeartSequenceGame({ onBack, soundOn, gifGameSuccess, gifGameParty }) {
  const [sequence, setSequence] = useState([]);
  const [userInput, setUserInput] = useState([]);
  const [phase, setPhase] = useState("idle"); // idle | show | play | win | lose
  const [score, setScore] = useState(0);
  const lockRef = useRef(false);

  const addToSequence = useCallback(() => {
    const next =
      SEQUENCE_EMOJIS[Math.floor(Math.random() * SEQUENCE_EMOJIS.length)];
    setSequence((s) => [...s, next]);
  }, []);

  const startGame = () => {
    const first =
      SEQUENCE_EMOJIS[Math.floor(Math.random() * SEQUENCE_EMOJIS.length)];
    setSequence([first]);
    setUserInput([]);
    setScore(0);
    setPhase("show");
  };

  useEffect(() => {
    if (phase !== "show" || sequence.length === 0 || lockRef.current) return;
    lockRef.current = true;
    let i = 0;
    const iv = setInterval(() => {
      if (i >= sequence.length) {
        clearInterval(iv);
        setPhase("play");
        setUserInput([]);
        lockRef.current = false;
        return;
      }
      setUserInput(sequence.slice(0, i + 1));
      i++;
    }, 650);
    return () => clearInterval(iv);
  }, [phase, sequence]);

  const WIN_LEVEL = 5;

  const handleEmojiClick = (emoji) => {
    if (phase !== "play") return;
    const expected = sequence[userInput.length];
    if (emoji !== expected) {
      if (soundOn) playLose();
      setPhase("lose");
      return;
    }
    if (soundOn) playSuccessMove();
    const next = [...userInput, emoji];
    setUserInput(next);
    if (next.length === sequence.length) {
      const newScore = score + 1;
      setScore(newScore);
      if (newScore >= WIN_LEVEL) {
        setPhase("win");
        if (soundOn) setTimeout(() => playChime(), 400);
      } else {
        setPhase("show");
        addToSequence();
      }
    }
  };

  const won = phase === "win";

  return (
    <section className="min-h-screen flex flex-col items-center justify-center p-4 relative">
      {won && <GameSuccessCelebration />}
      <div className="relative z-50 flex flex-col items-center">
        <div className="text-center mb-4">
          <h2 className="text-xl font-semibold text-rose-900">
            💗 Heart Sequence
          </h2>
          <p className="text-rose-600 text-sm">
            {phase === "idle" && "Watch the sequence, then repeat it!"}
            {phase === "show" && "Watch carefully..."}
            {phase === "play" && `Your turn! Level ${score + 1}`}
            {phase === "lose" && `Game over! You reached level ${score + 1}`}
            {phase === "win" && "Amazing! You did it! 💕"}
          </p>
        </div>
        {phase === "idle" && (
          <button
            type="button"
            onClick={startGame}
            className="px-8 py-4 rounded-xl bg-rose-500 text-white font-medium hover:bg-rose-600 text-lg"
          >
            Start
          </button>
        )}
        {(phase === "show" || phase === "play" || phase === "win") && (
          <div className="flex flex-wrap justify-center gap-4 max-w-xs">
            {SEQUENCE_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => handleEmojiClick(emoji)}
                disabled={phase !== "play"}
                className={`w-16 h-16 rounded-xl flex items-center justify-center text-3xl transition-all ${
                  phase === "play"
                    ? "bg-rose-100 border-2 border-rose-300 hover:bg-rose-200 hover:scale-110"
                    : "bg-rose-50 border-2 border-rose-200"
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
        {(phase === "show" || phase === "play") && (
          <div className="mt-6 flex justify-center gap-2 flex-wrap min-h-[3rem]">
            {userInput.map((e, i) => (
              <span key={i} className="text-2xl">
                {e}
              </span>
            ))}
          </div>
        )}
        {phase === "lose" && (
          <button
            type="button"
            onClick={startGame}
            className="mt-4 px-6 py-3 rounded-xl bg-rose-500 text-white font-medium hover:bg-rose-600"
          >
            Try again
          </button>
        )}
        {phase === "win" && (
          <div className="mt-6 text-center flex flex-col items-center gap-4">
            <div className="flex items-center justify-center gap-3">
              {gifGameSuccess && (
                <img
                  src={gifGameSuccess}
                  alt=""
                  className="w-20 h-20 object-contain rounded-xl"
                />
              )}
              <div className="flex flex-col items-center">
                <p
                  className="text-rose-800 font-semibold text-xl"
                  style={{ fontFamily: '"Great Vibes", cursive' }}
                >
                  Party time!
                </p>
                <p className="text-rose-600 text-sm mt-0.5">
                  You reached level 5! 💕
                </p>
              </div>
              {gifGameParty && (
                <img
                  src={gifGameParty}
                  alt=""
                  className="w-20 h-20 object-contain rounded-xl"
                />
              )}
            </div>
            <p className="text-rose-500 text-sm">🎉 🎊 ✨</p>
          </div>
        )}
        <button
          type="button"
          onClick={onBack}
          className="mt-6 px-6 py-2.5 rounded-xl bg-rose-200 text-rose-800 font-medium hover:bg-rose-300 focus:outline-none focus:ring-2 focus:ring-rose-400 relative z-50"
        >
          Back
        </button>
      </div>
    </section>
  );
}

// ============ ROOT APP ============
export default function App() {
  const [view, setView] = useState(VIEWS.CODE);
  const [puzzleState, setPuzzleState] = useState(null);
  const [soundOn, setSoundOn] = useState(true);
  const [transitionKey, setTransitionKey] = useState(0);

  useEffect(() => {
    const on = view !== VIEWS.CODE;
    document.body.classList.toggle("valentine-cursor", on);
    document.body.classList.toggle("bg-hearts", on);
    document.documentElement.classList.toggle("bg-hearts", on);
  }, [view]);

  useEffect(() => {
    document.body.classList.toggle("code-gate-page", view === VIEWS.CODE);
    return () => document.body.classList.remove("code-gate-page");
  }, [view]);

  const goTo = (v) => {
    setTransitionKey((k) => k + 1);
    setView(v);
  };

  const handleUnlock = () => goTo(VIEWS.WELCOME);
  const handleWelcomeDone = () => goTo(VIEWS.LANDING);
  const handleYes = () => goTo(VIEWS.GATE);
  const handleStart = (state) => {
    setPuzzleState(state);
    goTo(VIEWS.PUZZLE);
  };
  const handleSolved = ({ finalMessage }) => {
    setPuzzleState((prev) =>
      prev ? { ...prev, finalMessage } : { finalMessage }
    );
    goTo(VIEWS.SOLVED);
  };
  const handleBack = () => {
    setPuzzleState(null);
    goTo(VIEWS.LANDING);
  };

  const handlePlayGame = (id) => {
    if (id === "hearts-memory") goTo(VIEWS.GAME_HEARTS_MEMORY);
    else if (id === "heart-sequence") goTo(VIEWS.GAME_HEART_SEQUENCE);
  };

  const handleBackFromGame = () => goTo(VIEWS.SOLVED);

  return (
    <div
      key={transitionKey}
      className="page-enter page-enter-active min-h-screen w-full overflow-hidden"
    >
      {view === VIEWS.CODE && (
        <CodeGate
          secretCode={CONFIG.secretCode}
          onUnlock={handleUnlock}
          gifCodeHeart={CONFIG.gifCodeHeart}
          gifCodeLove={CONFIG.gifCodeLove}
        />
      )}
      {view === VIEWS.WELCOME && (
        <WelcomeSequence
          messages={CONFIG.welcomeMessages}
          delayMs={CONFIG.welcomeDelayMs}
          onComplete={handleWelcomeDone}
        />
      )}
      {view === VIEWS.LANDING && (
        <Landing
          onYes={handleYes}
          noButtonTooltips={CONFIG.noButtonTooltips}
          tipText={CONFIG.tipText}
          landingTitle={CONFIG.landingTitle}
          soundOn={soundOn}
        />
      )}
      {view === VIEWS.GATE && (
        <Gate
          gateTitle={CONFIG.gateTitle}
          gateSubtitle={CONFIG.gateSubtitle}
          finalMessageDefault={CONFIG.finalMessageDefault}
          defaultImageUrl={CONFIG.defaultImageUrl}
          onStart={handleStart}
          soundOn={soundOn}
        />
      )}
      {view === VIEWS.PUZZLE && puzzleState && (
        <PuzzleBoard
          imageUrl={puzzleState.imageUrl}
          gridSize={puzzleState.gridSize}
          puzzleSizePx={CONFIG.puzzleSizePx}
          onSolved={handleSolved}
          finalMessage={puzzleState.finalMessage}
          soundOn={soundOn}
        />
      )}
      {view === VIEWS.SOLVED && puzzleState && (
        <SolvedView
          finalMessage={puzzleState.finalMessage || CONFIG.finalMessageDefault}
          onCelebrate={() => {}}
          onBack={handleBack}
          flowersMessage={CONFIG.flowersMessage}
          oopsMessage={CONFIG.oopsMessage}
          heartMessage={CONFIG.heartMessage}
          gifFlowers={CONFIG.gifFlowers}
          gifOops={CONFIG.gifOops}
          gifHeart={CONFIG.gifHeart}
          celebrateModalTitle={CONFIG.celebrateModalTitle}
          celebrateModalBody={CONFIG.celebrateModalBody}
          celebrateModalSongText={CONFIG.celebrateModalSongText}
          celebrateModalSongHint={CONFIG.celebrateModalSongHint}
          celebrateModalSongUrl={CONFIG.celebrateModalSongUrl}
          celebrateModalSongLabel={CONFIG.celebrateModalSongLabel}
          celebrateModalVideoUrl={CONFIG.celebrateModalVideoUrl}
          celebrateModalVideoCaption={CONFIG.celebrateModalVideoCaption}
          letterButtonLabel={CONFIG.letterButtonLabel}
          letterButtonHint={CONFIG.letterButtonHint}
          games={CONFIG.games}
          onPlayGame={handlePlayGame}
        />
      )}
      {view === VIEWS.GAME_HEARTS_MEMORY && (
        <HeartsMemoryGame
          onBack={handleBackFromGame}
          soundOn={soundOn}
          gifGameSuccess={CONFIG.gifGameSuccess}
          gifGameParty={CONFIG.gifGameParty}
        />
      )}
      {view === VIEWS.GAME_HEART_SEQUENCE && (
        <HeartSequenceGame
          onBack={handleBackFromGame}
          soundOn={soundOn}
          gifGameSuccess={CONFIG.gifGameSuccess}
          gifGameParty={CONFIG.gifGameParty}
        />
      )}

      {/* Global sound toggle */}
      {(view === VIEWS.PUZZLE || view === VIEWS.SOLVED) && (
        <div className="fixed top-4 right-4 z-50">
          <label className="flex items-center gap-2 text-sm text-rose-700 bg-white/90 rounded-lg px-3 py-2 shadow border border-rose-100">
            <input
              type="checkbox"
              checked={soundOn}
              onChange={(e) => setSoundOn(e.target.checked)}
              className="rounded text-rose-500 focus:ring-rose-400"
              aria-label="Toggle sound effects"
            />
            Sound
          </label>
        </div>
      )}
    </div>
  );
}
