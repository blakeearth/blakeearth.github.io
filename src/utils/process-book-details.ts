import { readdir, readFile, writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import fetch from 'node-fetch';
import path from 'path';
import cliProgress from 'cli-progress';

interface BookEntry {
    title: string;
    olid?: string;
    author?: string;
    rating?: string;
    blurb?: string;
    review?: string;
    read?: string;
}

/** Reads every entry in a folder of src/content, keyed by file name */
async function readEntries(name: string): Promise<[string, any][]> {
    const dir = `src/content/${name}`;
    const files = (await readdir(dir)).filter((file) => file.endsWith('.json'));
    return Promise.all(
        files.map(async (file): Promise<[string, any]> => [
            file.replace(/\.json$/, ''),
            JSON.parse(await readFile(`${dir}/${file}`, 'utf8')),
        ])
    );
}

/** Open Library drops connections now and then, so try a few times */
async function fetchReliably(url: string) {
    for (let attempt = 1; ; attempt++) {
        try {
            const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
            if (!response.ok) throw new Error(`${response.status} from ${url}`);
            return response;
        } catch (error) {
            if (attempt === 4) throw error;
            await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
        }
    }
}

// Parse command line arguments
const args = process.argv.slice(2);
const isDevMode = args.includes('--dev');

const emptyDetails = {
    title: 'Unknown Title',
    subtitle: '',
    author: 'Unknown Author',
    coverImage: { small: null, medium: null, large: null },
    publishDate: null,
    publishers: [],
    subjects: [],
    pageCount: null,
    url: null
};

async function processBookDetails() {
    console.log(`Running in ${isDevMode ? 'development' : 'production'} mode`);

    const books: Record<string, BookEntry> = Object.fromEntries(await readEntries('books'));
    const highlights = await readEntries('highlights');
    const bookIds = [
        ...new Set([...Object.keys(books), ...highlights.flatMap(([, h]): string[] => h.book || [])]),
    ];

    // Create a new progress bar instance
    const progressBar = new cliProgress.SingleBar(
        {},
        cliProgress.Presets.shades_classic
    );

    // Start the progress bar
    progressBar.start(bookIds.length, 0);

    // Fetch details for each unique OLID
    const bookDetailsMap: Record<string, object> = {};

    async function processBook(id: string) {
        try {
            // Leave out empty fields so they don't replace what OpenLibrary knows
            const book = Object.fromEntries(
                Object.entries(books[id] ?? {}).filter(([, value]) => value)
            ) as unknown as BookEntry;
            // A book added on a phone may not have its OLID yet
            const details = book.olid
                ? await fetchBookDetails(book.olid, { title: book.title, author: book.author })
                : { ...emptyDetails };
            bookDetailsMap[id] = { ...details, ...book };
        } catch (error) {
            console.error(`Failed to fetch details for book ${id}`, error);
        }

        // Increment the progress bar
        progressBar.increment();
    }

    // A few at a time, so a long shelf doesn't hold up the build
    const queue = [...bookIds];
    await Promise.all(
        Array.from({ length: 4 }, async () => {
            for (let id = queue.shift(); id; id = queue.shift()) await processBook(id);
        })
    );

    // Stop the progress bar
    progressBar.stop();

    // Write book details to a JSON file
    await writeFile(
        'src/data/books.json',
        // In the same order every time, whichever finished first
        JSON.stringify(Object.fromEntries(bookIds.map((id) => [id, bookDetailsMap[id]])), null, 2)
    );
}

/** The copy of a cover saved by an earlier build, if there is one */
function savedCover(olid: string, size: string): string | null {
    const file = `/images/covers/${olid}-${size}.jpg`;
    return existsSync(`./public${file}`) ? file : null;
}

async function handleCoverImage(imageUrl: string | undefined, olid: string, size: string): Promise<string | null> {
    if (!imageUrl) {
        return null;
    }

    // In dev mode, return the original URL
    if (isDevMode) {
        return imageUrl;
    }

    // For production, we'll save to the public directory so Astro copies it to dist
    const directory = './public/images/covers';
    const extension = path.extname(imageUrl) || '.jpg'; // Default to .jpg if no extension
    const filename = `${olid}-${size}${extension}`;
    const filePath = `${directory}/${filename}`;

    try {
        const response = await fetchReliably(imageUrl);
        if (!response.headers.get('content-type')?.startsWith('image/')) {
            throw new Error(`Not an image: ${imageUrl}`);
        }
        const buffer = await response.arrayBuffer();

        // Create directory if it doesn't exist
        await mkdir(directory, { recursive: true });

        // Save the image
        await writeFile(filePath, Buffer.from(buffer));

        return `/images/covers/${filename}`;
    } catch (error) {
        console.error(`Error downloading cover image for OLID ${olid}:`, error);
        // An older copy is better than none
        return existsSync(filePath) ? `/images/covers/${filename}` : null;
    }
}

/** Work IDs end in W and have no cover or publisher, so use one of the work's editions */
async function findEdition(olid: string): Promise<string> {
    if (!olid.endsWith('W')) return olid;
    const response = await fetchReliably(`https://openlibrary.org/works/${olid}/editions.json?limit=50`);
    const { entries = [] } = (await response.json()) as { entries?: any[] };
    const isEnglish = (e: any) => e.languages?.some((l: any) => l.key === '/languages/eng');
    const hasCover = (e: any) => e.covers?.some((id: number) => id > 0);
    const edition =
        entries.find((e) => isEnglish(e) && hasCover(e)) ?? entries.find(hasCover) ?? entries[0];
    return edition ? edition.key.replace('/books/', '') : olid;
}

export async function fetchBookDetails(id: string, fallbackData?: any) {
    let olid = id;
    try {
        olid = await findEdition(id);
        const bookResponse = await fetchReliably(`https://openlibrary.org/api/books?bibkeys=OLID:${olid}&format=json&jscmd=data`);
        const bookData = await bookResponse.json();

        const fullKey = `OLID:${olid}`;
        const bookDetails = bookData[fullKey];

        if (!bookDetails) {
            throw new Error(`No book details found for OLID: ${olid}`);
        }

        const processedDetails = {
            title: fallbackData?.title || 'Unknown Title',
            subtitle: bookDetails.subtitle || fallbackData?.subtitle || '',
            author: bookDetails.authors?.[0]?.name || fallbackData?.author || 'Unknown Author',
            coverImage: {
                small: await handleCoverImage(bookDetails.cover?.small, olid, 'small'),
                medium: await handleCoverImage(bookDetails.cover?.medium, olid, 'medium'),
                large: await handleCoverImage(bookDetails.cover?.large, olid, 'large')
            },
            publishDate: bookDetails.publish_date || fallbackData?.publishDate || null,
            publishers: bookDetails.publishers?.map(p => p.name) || fallbackData?.publishers || [],
            subjects: bookDetails.subjects?.map(s => s.name) || fallbackData?.subjects || [],
            pageCount: bookDetails.number_of_pages || fallbackData?.pageCount || null,
            url: bookDetails.url || fallbackData?.url || null
        };

        return processedDetails;
    } catch (error) {
        console.error(`Error fetching book details for OLID ${olid}:`, error);

        // Use fallback data if available
        if (fallbackData) {
            return {
                title: fallbackData.title || 'Unknown Title',
                subtitle: fallbackData.subtitle || '',
                author: fallbackData.author || 'Unknown Author',
                coverImage: {
                    small: savedCover(olid, 'small'),
                    medium: savedCover(olid, 'medium'),
                    large: savedCover(olid, 'large')
                },
                publishDate: fallbackData.publishDate || null,
                publishers: fallbackData.publishers || [],
                subjects: fallbackData.subjects || [],
                pageCount: fallbackData.pageCount || null,
                url: fallbackData.url || null
            };
        }

        // Completely fallback default if no fallback data
        return { ...emptyDetails };
    }
}

processBookDetails();
