import { file, glob } from 'astro/loaders';
import buttonData from '../src/data/buttons/buttons.json';
import webgardenData from '../src/data/webgardens/webgardens.json';
import { defineCollection, z } from 'astro:content';

/** One JSON file per entry; the file name is the ID, with its capitals kept */
const entries = (name: string) =>
	glob({
		base: `./src/content/${name}`,
		pattern: '*.json',
		generateId: ({ entry }) => entry.replace(/\.json$/, ''),
	});

// The editor may save an empty field as "" or null
const optionalText = z.string().nullish().transform((value) => value || undefined);
// The editor saves local times without a zone; reading them as UTC keeps the day
const date = z.string().transform((value, ctx) => {
	const parsed = new Date(value.includes('T') && !value.endsWith('Z') ? `${value}Z` : value);
	if (Number.isNaN(parsed.getTime())) ctx.addIssue({ code: 'custom', message: `Not a date: ${value}` });
	return parsed;
});
const optionalDate = z.preprocess((value) => value || undefined, date.optional());
const tags = z.array(z.string()).nullish().transform((value) => (value ?? []).filter(Boolean));

const cards = defineCollection({
	loader: glob({ base: './src/content/cards', pattern: '**/*.{md,mdx}' }),
	schema: z.object({
		title: z.string(),
		description: optionalText,
		pubDate: z.coerce.date(),
		draft: z.boolean().optional(),
	}),
});

const PATTERNS = {
	semicircles: 'animated-pattern.svg',
	hexagons: 'animated-pattern-2.svg',
	triangles: 'animated-pattern-3.svg',
};

const pages = defineCollection({
	loader: glob({ base: './src/content/pages', pattern: '*.md' }),
	schema: z.object({
		title: z.string(),
		// Without one, the banner picks a pattern from the title
		pattern: z.preprocess((value) => value || undefined, z.enum(['semicircles', 'hexagons', 'triangles']).optional())
			.transform((name) => name && PATTERNS[name]),
		// Library only
		shelfNote: optionalText,
		closing: optionalText,
	}),
});

const lyricStatuses = defineCollection({
	loader: entries('lyrics'),
	schema: z.object({
		emoji: optionalText,
		text: z.string(),
		date: optionalDate,
		attribution: z.string(),
	})
});

const siteUpdates = defineCollection({
	loader: entries('updates'),
	schema: z.object({
		text: z.string(),
		date: optionalDate,
	})
});

// Each comes from a book, or from a page with its own title, link and author
const highlights = defineCollection({
	loader: entries('highlights'),
	schema: z.object({
		text: z.string(),
		book: optionalText,
		title: optionalText,
		url: optionalText,
		author: optionalText,
		tags,
		date,
	})
});

// Written by src/utils/process-book-details.ts from src/content/books
const books = defineCollection({
	loader: file("src/data/books.json"),
	schema: z.object({
		title: z.string(),
		subtitle: z.string().nullable(),
		author: z.string(),
		coverImage: z.object({
			small: z.string().nullable(),
			medium: z.string().nullable(),
			large: z.string().nullable()
		}).nullable(),
		blurb: z.string().optional(),
		review: z.string().optional(),
		rating: z.string().optional(),
		read: optionalDate,
		publishDate: z.string().nullable(),
		publishers: z.array(z.string()).nullable(),
		subjects: z.array(z.string()).nullable(),
		pageCount: z.number().nullable(),
		url: z.string().nullable(),
	})
});

const buttons = defineCollection({
	loader: () => {
		const response = buttonData.buttons;
		return response.map((b, index) => { return { ...b, id: index.toString() } });
	},
	schema: z.object({
		image: z.string(),
		alt: z.string(),
		linkUrl: z.string(),
	})
});

const webgardens = defineCollection({
	loader: () => {
		const response = webgardenData.webgardens;
		return response.map((w, index) => { return { ...w, id: index.toString() } });
	},
	schema: z.object({
		src: z.string(),
		name: z.string(),
	})
});

export const collections = { cards, pages, lyricStatuses, siteUpdates, highlights, books, buttons, webgardens };
