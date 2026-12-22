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
}

/** Newest first; entries from the same day go by file name, latest first */
export const newestFirst = <T extends { id: string; date?: Date }>(a: T, b: T) =>
    (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0) || (a.id < b.id ? 1 : -1);

/** Every highlight, from books and from the web, newest first */
export async function getHighlights(): Promise<Highlight[]> {
    const books = new Map((await getCollection("books")).map((b) => [b.id, b.data]));

    const fromBooks = (await getCollection("highlights")).map(({ id, data }) => {
        const book = books.get(data.book);
        return {
            ...data,
            id,
            author: book?.author,
            sourceTitle: book?.title,
            sourceUrl: `/library/highlights/books/${data.book}`,
            cover: book?.coverImage?.medium,
        };
    });

    const fromWeb = (await getCollection("quotes")).map(({ id, data }) => ({
        id,
        text: data.text,
        tags: data.tags,
        date: data.date,
        author: data.author,
        sourceTitle: data.title,
        sourceUrl: data.url,
    }));

    return [...fromBooks, ...fromWeb].sort(newestFirst);
}
