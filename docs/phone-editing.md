# Editing blake.earth from a phone

The editor is Sveltia CMS, at `/edit/`. Its setup is in `public/edit/config.js`.
Each entry is one JSON file in `src/content/`.

- On blake.earth it signs in to GitHub and saves to the `sveltia-trial` branch.
- Anywhere else it's in practice mode: entries stay in that browser.

## "Save to blake.earth" in the iPhone Share menu

In the Shortcuts app, make a new shortcut named **Save to blake.earth**. In its
details, turn on **Show in Share Sheet** and accept **Safari web pages** only.
Then add these actions, in order:

1. **Run JavaScript on Web Page**, with this script:

   ```js
   const q = new URLSearchParams();
   q.set("text", String(window.getSelection()).trim());
   q.set("title", document.title);
   q.set("url", location.href);
   const author = document.querySelector('meta[name="author"]');
   if (author) q.set("author", author.content);
   completion("https://blake.earth/edit/#/collections/quotes/new?" +
     q.toString().replace(/\+/g, "%20"));
   ```

2. **Open URLs**, with the JavaScript result.

This needs **Allow Running Scripts**, in Settings under Apps > Shortcuts > Advanced.

To use it: select a passage in Safari, tap the page's Share button (not the one
in the text menu), then tap Save to blake.earth.

## Bringing over anything added in Tina

Run `npx tsx src/utils/migrate-tina-content.ts`. It only adds what's missing.
