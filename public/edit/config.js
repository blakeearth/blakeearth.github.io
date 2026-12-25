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

// Highlight, quote and video blocks only work in cards
const pageText = (options) => ({
  name: "body",
  label: "Body",
  widget: "richtext",
  editor_components: ["code-block", "image"],
  ...options,
});

const page = (name, label, fields) => ({
  name,
  label,
  file: `src/content/pages/${name}.md`,
  fields: [
    { name: "title", label: "Title" },
    ...fields,
    {
      name: "pattern",
      label: "Banner pattern",
      widget: "select",
      options: [
        { label: "Semicircles", value: "semicircles" },
        { label: "Hexagons and squares", value: "hexagons" },
        { label: "Triangles and circles", value: "triangles" },
      ],
      required: false,
      hint: "If empty, one is picked from the title.",
    },
  ],
});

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

// Blocks for card bodies, from the + menu. Each one is a component of the site.
CMS.registerEditorComponent({
  id: "highlight",
  label: "Highlight",
  icon: "format_quote",
  jsx: { name: "Highlight" },
  fields: [
    {
      name: "highlightId",
      label: "Highlight",
      widget: "relation",
      collection: "highlights",
      value_field: "{{slug}}",
      display_fields: ["text"],
    },
  ],
});

CMS.registerEditorComponent({
  id: "quote",
  label: "Quote",
  icon: "chat",
  jsx: { name: "Quote" },
  fields: [
    words("Quote"),
    { name: "author", label: "Author", required: false },
    { name: "sourceTitle", label: "Source title", required: false },
    { name: "sourceUrl", label: "Source link", type: "url", required: false },
  ],
});

CMS.registerEditorComponent({
  id: "youtube",
  label: "YouTube video",
  icon: "smart_display",
  jsx: { name: "YouTube" },
  fields: [
    {
      name: "title",
      label: "Video title",
      hint: "Screen readers announce this.",
    },
    {
      name: "id",
      label: "Video ID",
      hint: "The part after v= in the video's address, like dQw4w9WgXcQ.",
    },
    {
      name: "start",
      label: "Start at (seconds)",
      widget: "number",
      required: false,
    },
    {
      name: "end",
      label: "End at (seconds)",
      widget: "number",
      required: false,
    },
  ],
});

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
          branch: "main",
        },
    media_folder: "public/images",
    public_folder: "/images",
    editor: { preview: false },
    slug: { clean_accents: true, maxlength: 70, timezone: "local" },
    collections: [
      {
        name: "cards",
        label: "Cards",
        label_singular: "Card",
        icon: "article",
        folder: "src/content/cards",
        extension: "mdx",
        create: true,
        media_folder: "/public/images/cards",
        public_folder: "/images/cards",
        summary: "{{title}}{{draft | ternary(' (draft)', '')}}",
        sortable_fields: {
          fields: ["pubDate", "title"],
          default: { field: "pubDate", direction: "descending" },
        },
        view_filters: [{ label: "Drafts", field: "draft", pattern: true }],
        fields: [
          { name: "title", label: "Title" },
          {
            name: "draft",
            label: "Draft",
            widget: "boolean",
            default: true,
            required: false,
            hint: "Drafts stay off the site, but can be read in the public GitHub repo. Turn this off to publish.",
          },
          { name: "body", label: "Body", widget: "richtext" },
          { name: "description", label: "Description", required: false },
          {
            name: "pubDate",
            label: "Date posted",
            widget: "datetime",
            type: "date",
            default: "{{now}}",
          },
        ],
      },
      {
        // Each page here also needs a route in src/pages
        name: "pages",
        label: "Pages",
        label_singular: "Page",
        icon: "description",
        files: [
          page("home", "Home", [pageText()]),
          page("cards", "Cards", [
            pageText({
              label: "Intro",
              required: false,
              hint: "Shows above the list of cards.",
            }),
          ]),
          page("library", "Library", [
            pageText({ label: "Intro", required: false }),
            {
              name: "shelfNote",
              label: "Above the bookshelf",
              required: false,
            },
            pageText({
              name: "closing",
              label: "Below the tags",
              required: false,
            }),
          ]),
          page("ai-policy", "AI policy", [pageText()]),
        ],
      },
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
        label: "Highlights",
        label_singular: "Highlight",
        icon: "format_quote",
        folder: "src/content/highlights",
        view_filters: [
          { label: "From books", field: "book", pattern: ".+" },
          { label: "From the web", field: "url", pattern: ".+" },
        ],
        fields: [
          words("Highlight"),
          {
            name: "book",
            label: "Book",
            widget: "relation",
            collection: "books",
            value_field: "{{slug}}",
            display_fields: ["title"],
            required: false,
            hint: "For a web page, leave this empty and fill in the next three.",
          },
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
          {
            name: "read",
            label: "Date read",
            widget: "datetime",
            type: "date",
            required: false,
            hint: "Sets its place on the shelf. If empty, the date of its latest highlight is used.",
          },
          { name: "blurb", label: "Blurb", widget: "text", required: false },
          { name: "review", label: "Review", widget: "text", required: false },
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
