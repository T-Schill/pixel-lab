// Remembers the best score in the browser, even after the game is closed.

const storageName = "deck-the-roofs-best";

// Some browsers don't let a page save things. "try" means: if this goes wrong,
// don't stop the game, do what "catch" says instead.
export function loadBestScore(): number {
  try {
    return Number(localStorage.getItem(storageName)) || 0;
  } catch {
    return 0;
  }
}

export function saveBestScore(score: number) {
  try {
    localStorage.setItem(storageName, String(score));
  } catch {
    // It can't be saved. That's fine, the game still works.
  }
}
