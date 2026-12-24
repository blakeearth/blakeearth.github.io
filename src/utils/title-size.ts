import { readFileSync } from 'fs';
import { create } from 'fontkitten';

const font = create(readFileSync('public/fonts/AbrilFatface-Regular.woff2')) as any;

/** Width of a line of text in the title font, in ems, with a little to spare */
const measure = (text: string): number =>
    (font
        .glyphsForString(text)
        .reduce((sum: number, glyph: any) => sum + glyph.advanceWidth, 0) /
        font.unitsPerEm) *
    1.02;

/** Length of the longest line when words are split as evenly as possible */
function longestLine(words: string[], lines: number): number {
    if (lines === 1) return measure(words.join(' '));
    let best = Infinity;
    for (let i = 1; i <= words.length - lines + 1; i++) {
        const first = measure(words.slice(0, i).join(' '));
        if (first >= best) break;
        best = Math.min(best, Math.max(first, longestLine(words.slice(i), lines - 1)));
    }
    return best;
}

/**
 * CSS font size that fits a title in its box at any width, so it never has to
 * be measured in the browser. For each number of lines, the size is limited by
 * the box's height or width; the number of lines that allows the largest wins.
 * The box's inner size comes from --title-height and --title-width.
 */
export function titleSize(title: string): string {
    const fixedLines = title.trim().split('\n');
    const words = title.trim().split(/\s+/);
    const options =
        fixedLines.length > 1
            ? [[fixedLines.length, Math.max(...fixedLines.map(measure))]]
            : Array.from({ length: Math.min(words.length, 5) }, (_, i) => [
                  i + 1,
                  longestLine(words, i + 1),
              ]);
    const sizes = options.map(
        ([lines, width]) =>
            `min(var(--title-height) / ${(lines * 1.2).toFixed(1)}, var(--title-width) / ${width.toFixed(2)})`
    );
    return `min(15cqw, max(${sizes.join(', ')}))`;
}
