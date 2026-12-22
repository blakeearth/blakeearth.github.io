/**
 * Splits Tina's list files (src/data/<name>/*.json) into one file per entry in
 * src/content/. Safe to run again: it only adds entries that aren't there yet,
 * so anything added in Tina during the Sveltia trial can be brought across.
 *
 *   npx tsx src/utils/migrate-tina-content.ts
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const read = (path: string) => JSON.parse(readFileSync(path, "utf8"));
const slugify = (text: string, max = 50) =>
    text
        .normalize("NFKD")
        .toLowerCase()
        .replace(/['’]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .slice(0, max)
        .replace(/^-+|-+$/g, "");

/** Drops empty values so the files only hold what was filled in */
const clean = (entry: Record<string, unknown>) =>
    Object.fromEntries(Object.entries(entry).filter(([, v]) => v !== "" && v != null));

function save(collection: string, id: string, entry: Record<string, unknown>) {
    const dir = `src/content/${collection}`;
    mkdirSync(dir, { recursive: true });
    const path = `${dir}/${id}.json`;
    if (existsSync(path)) return 0;
    writeFileSync(path, JSON.stringify(clean(entry), null, 2) + "\n");
    return 1;
}

/** Entries already migrated, by their text, so a rerun doesn't add them twice */
function existingTexts(collection: string) {
    const dir = `src/content/${collection}`;
    if (!existsSync(dir)) return new Set<string>();
    return new Set(readdirSync(dir).map((file) => read(`${dir}/${file}`).text as string));
}

/**
 * Names dated entries 2025-10-16-01-first-words, counting up from the oldest.
 * The number keeps entries from the same day in order.
 */
function saveDated(collection: string, entries: { text: string; date?: string }[]) {
    const known = existingTexts(collection);
    const perDay: Record<string, number> = {};
    let added = 0;
    for (const entry of entries) {
        const day = entry.date?.slice(0, 10);
        const key = day ?? "undated";
        perDay[key] = (perDay[key] ?? 0) + 1;
        if (known.has(entry.text)) continue;
        const id = `${key}-${String(perDay[key]).padStart(2, "0")}-${slugify(entry.text)}`;
        added += save(collection, id, { ...entry, date: day });
    }
    return added;
}

const oldestFirst = (a: { timestamp: string }, b: { timestamp: string }) =>
    new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();

const { books } = read("src/data/books/books.json");
const { highlights } = read("src/data/highlights/highlights.json");
const { tags } = read("src/data/tags/tags.json");
const { lyric_statuses } = read("src/data/lyric_statuses/lyric-statuses.json");
const { site_updates } = read("src/data/site_updates/site-updates.json");

let added = 0;
// Book files keep their OLID as the name, because it's in the page address
for (const { title, olid, rating, blurb } of books) {
    added += save("books", olid, { title, olid, rating, blurb });
}
const usedTags = highlights.flatMap((h: any) => h.tag ?? []);
for (const tag of new Set<string>([...tags, ...usedTags])) {
    if (tag) added += save("tags", tag, { name: tag });
}
added += saveDated(
    "highlights",
    [...highlights].reverse().sort(oldestFirst).map((h: any) => ({
        text: h.text,
        book: h.source,
        tags: (h.tag ?? []).filter(Boolean),
        date: h.timestamp,
    }))
);
// Tina added new lyrics and updates at the end, so these are already oldest first
added += saveDated("lyrics", lyric_statuses);
added += saveDated("updates", site_updates);
console.log(`Added ${added} entries`);
