const VALUES: Record<string, number> = { "★": 1, "¾": 0.75, "⯨": 0.5, "½": 0.5, "¼": 0.25 };

/** Ratings are stored as "★★★★⯨", which screen readers can't read as a number */
export function readRating(stored = "") {
  return {
    // Few fonts have the half star that ratings are stored with
    text: stored.replace("⯨", "½"),
    stars: [...stored].reduce((total, char) => total + (VALUES[char] ?? 0), 0),
  };
}
