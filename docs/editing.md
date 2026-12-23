# Editing blake.earth

The editor is Sveltia CMS, at `/edit/`. Its setup is in `public/edit/config.js`.
Each entry is one file in `src/content/`.

- On blake.earth it signs in to GitHub and saves to `main`, so
  changes go live in about two minutes.
- Anywhere else it's in practice mode: entries stay in that browser.
- Cards marked as drafts stay off the site, but can be read in the public repo.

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

### Save book highlight (Books)

In the shortcut's details, turn on **Show in Share Sheet** and accept **Text**
only. Then add two actions:

1. **URL Encode**, with **Shortcut Input** as its text.
2. **Open URLs**. In its URL field, type `https://blake.earth/edit/save/#`, then
   tap **URL Encoded Text** in the bar above the keyboard.

To use it: select a passage in Books, tap Share in the text menu, then tap Save
book highlight. The book is picked for you if its title matches one on the site.
If not, choose or add it in the form.

Text shared from other apps opens as a web highlight.
