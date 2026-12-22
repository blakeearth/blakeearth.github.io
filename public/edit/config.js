// Sveltia CMS setup: https://sveltiacms.app/en/docs
// Each form asks for the words first, then the source, then tags and date.

const date = {
  name: "date",
  label: "Date",
  widget: "datetime",
  default: "{{now}}",
};

const tags = {
  name: "tags",
  label: "Tags",
  widget: "relation",
  collection: "tags",
  value_field: "{{slug}}",
  display_fields: ["name"],
  multiple: true,
  required: false,
};

const words = (label) => ({ name: "text", label, widget: "text" });

const dated = {
  extension: "json",
  format: "json",
  create: true,
  identifier_field: "text",
  slug: "{{year}}-{{month}}-{{day}}-{{hour}}{{minute}}{{second}}-{{fields.text}}",
  summary: "{{text}}",
  sortable_fields: {
    fields: ["date"],
    default: { field: "date", direction: "descending" },
  },
};

CMS.init({
  config: {
    load_config_file: false,
    app_title: "blake.earth",
    site_url: "https://blake.earth",
    backend: window.PRACTICE
      ? { name: "test-repo" }
      : {
          name: "github",
          repo: "blakeearth/blakeearth.github.io",
          branch: "sveltia-trial",
        },
    media_folder: "public/images",
    public_folder: "/images",
    editor: { preview: false },
    slug: { clean_accents: true, maxlength: 70, timezone: "local" },
    collections: [
      {
        ...dated,
        name: "lyrics",
        label: "Lyrics",
        label_singular: "Lyric",
        icon: "music_note",
        folder: "src/content/lyrics",
        fields: [
          words("Lyric"),
          { name: "attribution", label: "Song and artist" },
          { name: "emoji", label: "Emoji", required: false },
          { ...date, required: false },
        ],
      },
      {
        ...dated,
        name: "highlights",
        label: "Book highlights",
        label_singular: "Book highlight",
        icon: "menu_book",
        folder: "src/content/highlights",
        fields: [
          words("Highlight"),
          {
            name: "book",
            label: "Book",
            widget: "relation",
            collection: "books",
            value_field: "{{slug}}",
            display_fields: ["title"],
          },
          tags,
          date,
        ],
      },
      {
        ...dated,
        name: "quotes",
        label: "Web highlights",
        label_singular: "Web highlight",
        icon: "format_quote",
        folder: "src/content/quotes",
        fields: [
          words("Highlight"),
          { name: "title", label: "Page title", required: false },
          { name: "url", label: "Link", type: "url", required: false },
          { name: "author", label: "Author", required: false },
          tags,
          date,
        ],
      },
      {
        ...dated,
        name: "updates",
        label: "Site updates",
        label_singular: "Site update",
        icon: "campaign",
        folder: "src/content/updates",
        fields: [words("Update"), { ...date, required: false }],
      },
      {
        name: "books",
        label: "Books",
        label_singular: "Book",
        icon: "auto_stories",
        folder: "src/content/books",
        extension: "json",
        format: "json",
        create: true,
        slug: "{{fields.olid | default('{{fields.title}}')}}",
        fields: [
          { name: "title", label: "Title" },
          { name: "author", label: "Author", required: false },
          {
            name: "olid",
            label: "Open Library ID",
            required: false,
            hint: "Looks like OL60774976M, from the book's page on openlibrary.org. It brings in the cover. You can add it later.",
          },
          {
            name: "rating",
            label: "Rating",
            required: false,
          },
          { name: "blurb", label: "Blurb", widget: "text", required: false },
        ],
      },
      {
        name: "tags",
        label: "Tags",
        label_singular: "Tag",
        icon: "sell",
        folder: "src/content/tags",
        extension: "json",
        format: "json",
        create: true,
        identifier_field: "name",
        slug: "{{fields.name}}",
        fields: [{ name: "name", label: "Tag" }],
      },
    ],
  },
});
