import { getCollection } from "astro:content";

export interface Highlight {
    id: string;
    text: string;
    tags: string[];
    date: Date;
    author?: string;
    sourceTitle?: string;
    sourceUrl?: string;
    /** Only for highlights from books */
    book?: string;
    cover?: string | null;
    /** Where this highlight sits in the library */
    libraryUrl: string;
    /** Published cards that include this highlight, newest first */
    mentions: { title: string; url: string }[];
}

/** Newest first; entries from the same day go by file name, latest first */
export const newestFirst = <T extends { id: string; date?: Date }>(a: T, b: T) =>
    (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0) || (a.id < b.id ? 1 : -1);

/** The highlights each published card includes, by ID or by some of their text */
async function getCardReferences() {
    const cards = await getCollection("cards", ({ data }) => data.draft !== true);
    return cards
        .sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime())
        .map(({ id, data, body = "" }) => {
            const blocks = (body.match(/<Highlight\b[^>]*>/g) ?? []).join("\n");
            const values = (name: string) =>
                [...blocks.matchAll(new RegExp(`\\b${name}=(["'])(.*?)\\1`, "g"))].map((m) => m[2]);
            return {
                card: { title: data.title, url: `/cards/${id}/` },
                ids: values("highlightId"),
                texts: values("searchText"),
            };
        });
}

/** Every highlight, from books and from the web, newest first */
export async function getHighlights(): Promise<Highlight[]> {
    const books = new Map((await getCollection("books")).map((b) => [b.id, b.data]));
    const references = await getCardReferences();

    return (await getCollection("highlights"))
        .map(({ id, data: { text, tags, date, book: bookId, title, url, author } }) => {
            const book = bookId ? books.get(bookId) : undefined;
            const page = bookId ? `/library/highlights/books/${bookId}/` : "/library/highlights/web/";
            const libraryUrl = `${page}#${id}`;
            const source = bookId
                ? {
                      book: bookId,
                      author: book?.author,
                      sourceTitle: book?.title,
                      sourceUrl: libraryUrl,
                      cover: book?.coverImage?.medium,
                  }
                : { author, sourceTitle: title, sourceUrl: url };

            return {
                id,
                text,
                tags,
                date,
                ...source,
                libraryUrl,
                mentions: references
                    .filter(({ ids, texts }) => ids.includes(id) || texts.some((t) => text.includes(t)))
                    .map(({ card }) => card),
            };
        })
        .sort(newestFirst);
}

/** A book gets its own page once there's something to put on it */
export const hasPage = (book: { rating?: string; blurb?: string }, highlightCount: number) =>
    Boolean(highlightCount || book.rating || book.blurb);
