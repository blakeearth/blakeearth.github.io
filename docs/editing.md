# Editing blake.earth

The editor is Sveltia CMS, at `/edit/`. Its setup is in `public/edit/config.js`.
Each entry is one file in `src/content/`.

- On blake.earth it signs in to GitHub and saves to `main`, so
  changes go live in about two minutes.
- Anywhere else it's in practice mode: entries stay in that browser.
- Cards marked as drafts stay off the site, but can be read in the public repo.

## Pages

**Pages** holds the words on the home, cards, library and AI policy pages, and
each one's banner pattern. The bookshelf, web highlights, tags and list of cards
fill themselves in. A new page needs a route in `src/pages` first.

## Saving highlights from the iPhone Share menu

There are two shortcuts, made in the Shortcuts app. Both end by opening
`/edit/save/`, which fills in the right form in the editor.

### Save web highlight (Safari)

In the shortcut's details, turn on **Show in Share Sheet** and accept
**Safari web pages** only. Then add two actions:

1. **Run JavaScript on Web Page**, with this script:

   ```js
   const author = document.querySelector('meta[name="author"]');
   completion(encodeURIComponent(JSON.stringify({
     text: String(window.getSelection()).trim(),
     title: document.title,
     url: location.href,
     author: author ? author.content : ""
   })));
   ```

2. **Open URLs**. In its URL field, type `https://blake.earth/edit/save/#`, then
   tap **JavaScript Result** in the bar above the keyboard. It should show as a
   colored bubble right after the `#`, with no space.

This needs **Allow Running Scripts**, in Settings under Apps > Shortcuts > Advanced.

To use it: select a passage in Safari, tap the page's Share button (not the one
in the text menu), then tap Save web highlight.

### Books

The share sheet in Books doesn't offer shortcuts. To use one anyway, copy the
passage first, then run a shortcut with these actions:

1. **Get Clipboard**.
2. **URL Encode**, with **Clipboard** as its text.
3. **Open URLs**. In its URL field, type `https://blake.earth/edit/save/#`, then
   tap **URL Encoded Text** in the bar above the keyboard.

The book is picked for you if the copied text names one on the site. If not,
choose or add it in the form.

## Highlights in cards

Book and web highlights are in one collection. Add either to a card with the
**Highlight** block, and the highlight will list that card under "Mentioned in"
once the card is published.

## The bookshelf

Every entry in **Books** shows on the shelf, newest first by **Date read**. If
that's empty, the date of the book's latest highlight is used. A book with
neither goes last.
