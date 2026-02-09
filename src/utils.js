/**
 * Fisher-Yates shuffle — produces a uniformly random permutation.
 * Used to shuffle puzzle tile indices so the puzzle is solvable.
 */
export function fisherYatesShuffle(array) {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Default placeholder image as data URL (romantic gradient with heart).
 * Replace this or set DEFAULT_IMAGE_URL in App to use your own default.
 */
export const DEFAULT_IMAGE_DATA_URL =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#fce7f3"/>
          <stop offset="100%" style="stop-color:#fbcfe8"/>
        </linearGradient>
        <linearGradient id="heart" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style="stop-color:#f43f5e"/>
          <stop offset="100%" style="stop-color:#e11d48"/>
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill="url(#bg)"/>
      <path fill="url(#heart)" d="M200 320 C80 240 60 160 60 120 C60 80 90 50 130 50 C160 50 185 70 200 95 C215 70 240 50 270 50 C310 50 340 80 340 120 C340 160 320 240 200 320 Z"/>
      <text x="200" y="380" text-anchor="middle" fill="#9f1239" font-family="sans-serif" font-size="20">Our puzzle</text>
    </svg>`
  );
