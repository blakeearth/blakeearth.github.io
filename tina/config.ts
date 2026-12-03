import { defineConfig } from "tinacms";
import tags from '../src/data/tags/tags.json'
import books from '../src/data/books/books.json'

// Your hosting provider likely exposes this as an environment variable
const branch =
  process.env.GITHUB_BRANCH ||
  process.env.VERCEL_GIT_COMMIT_REF ||
  process.env.HEAD ||
  "main";



export default defineConfig({
  branch,
  clientId: process.env.TINA_PUBLIC_CLIENT_ID, // Get this from tina.io
  token: process.env.TINA_TOKEN, // Get this from tina.io
  search: {
    tina: {
      stopwordLanguages: ['eng'],
      indexerToken: process.env.TINA_SEARCH_TOKEN
    },
    maxSearchIndexFieldLength: 999999,
  },
  build: {
    outputFolder: "admin",
    publicFolder: "public",
  },
  media: {
    tina: {
      mediaRoot: "images",
      publicFolder: "public",
    },
  },
  schema: {
    collections: [
      {
        name: "tags",
        label: "Tags",
        path: "src/data/tags",
        format: "json",
        ui: {
          allowedActions: {
            create: false,
            delete: false,
          },
        },
        fields: [
          {
            name: "tags",
            list: true,
            addItemBehavior: 'prepend',
            label: "Tags",
            type: "string",
            required: true,
          },
        ],
      },
      {
        name: "books",
        label: "Books",
        path: "src/data/books",
        format: "json",
        ui: {
          allowedActions: {
            create: false,
            delete: false,
          },
        },
        fields: [
          {
            name: "books",
            label: "Books",
            list: true,
            addItemBehavior: 'prepend',
            type: "object",
            ui: {
              itemProps: (values) => ({
                label: values?.title,
              }),
            },
            fields: [
              {
                name: "title",
                label: "Title",
                type: "string",
              },
              {
                name: "blurb",
                label: "Blurb",
                type: "string",
              },
              {
                name: "rating",
                label: "Rating",
                type: "string",
              },
              {
                name: "olid",
                label: "OLID",
                type: "string",
                required: true,
              },
            ],
          },
        ],
      },
      {
        name: 'highlights',
        label: 'Highlights',
        path: 'src/data/highlights',
        format: 'json',
        ui: {
          allowedActions: {
            create: false,
            delete: false,
          },
        },
        fields: [
          {
            name: "highlights",
            list: true,
            addItemBehavior: 'prepend',
            label: "Highlights",
            type: "object",
            required: true,
            ui: {
              itemProps: (values) => ({
                label: values?.text,
              }),
            },
            fields: [
              {
                name: "text",
                label: "Text",
                type: "string",
                required: true,
              },
              {
                name: "timestamp",
                label: "Date Highlighted",
                type: "datetime",
                required: true,
              },
              {
                name: "source",
                label: "Source",
                type: "string",
                required: true,
                options: books.books.sort((a, b) => a.title.localeCompare(b.title)).map((book) => { return { value: book.olid, label: book.title } })
              },
              {
                name: "tag",
                label: "Tag",
                type: "string",
                list: true,
                options: tags.tags.sort().map(tag => { return { value: tag, label: tag } })
              },
            ],
          },
        ],
      },
      {
        name: "lyric_statuses",
        label: "Lyric Statuses",
        path: "src/data/lyric_statuses",
        format: 'json',
        ui: {
          allowedActions: {
            create: false,
            delete: false,
          },
        },
        fields: [
          {
            name: "lyric_statuses",
            label: "Lyric Statuses",
            list: true,
            addItemBehavior: 'prepend',
            type: "object",
            ui: {
              itemProps: (values) => ({
                label: values?.text,
              }),
            },
            fields: [
              {
                name: "emoji",
                label: "Emoji",
                type: "string",
                required: true
              },
              {
                name: "text",
                label: "Text",
                type: "string",
                required: true,
              },
              {
                name: "date",
                label: "Date",
                type: "datetime",
              },
              {
                name: "attribution",
                label: "Attribution",
                type: "string",
                required: true,
              }
            ]
          },
        ],
      },
      {
        name: "site_updates",
        label: "Site Updates",
        path: "src/data/site_updates",
        format: 'json',
        ui: {
          allowedActions: {
            create: false,
            delete: false,
          },
        },
        fields: [
          {
            name: "site_updates",
            label: "Site Updates",
            list: true,
            addItemBehavior: 'prepend',
            type: "object",
            ui: {
              itemProps: (values) => ({
                label: values?.text,
              }),
            },
            fields: [
              {
                name: "text",
                label: "Text",
                type: "string",
                required: true,
              },
              {
                name: "date",
                label: "Date",
                type: "datetime",
                required: true,
              },
            ]
          },
        ],
      },
      {
        name: "webgardens",
        label: "Webgardens",
        path: "src/data/webgardens",
        format: "json",
        ui: {
          allowedActions: {
            create: false,
            delete: false,
          },
        },
        fields: [
          {
            name: "webgardens",
            label: "Webgardens",
            list: true,
            addItemBehavior: "prepend",
            type: "object",
            ui: {
              itemProps: (values) => ({
                label: values?.name,
              }),
            },
            fields: [
              {
                name: "src",
                label: "Source URL",
                type: "string",
                required: true,
              },
              {
                name: "name",
                label: "Name",
                type: "string",
                required: true,
              },
            ],
          },
        ],
      },
      {
        name: "buttons",
        label: "Buttons",
        path: "src/data/buttons",
        format: "json",
        ui: {
          allowedActions: {
            create: false,
            delete: false,
          },
        },
        fields: [
          {
            name: "buttons",
            label: "Buttons",
            list: true,
            addItemBehavior: "prepend",
            type: "object",
            ui: {
              itemProps: (values) => ({
                label: values?.alt,
              }),
            },
            fields: [
              {
                name: "image",
                label: "Image",
                type: "image",
                required: true,
              },
              {
                name: "alt",
                label: "Alt Text",
                type: "string",
                required: true,
              },
              {
                name: "linkUrl",
                label: "Link URL",
                type: "string",
                required: true,
              },
            ],
          },
        ],
      },
      {
        name: "cards",
        label: "Cards",
        path: "src/content/cards",
        format: 'mdx',
        fields: [
          {
            type: "string",
            name: "title",
            label: "Title",
            isTitle: true,
            required: true,
          },
          {
            type: "string",
            name: "description",
            label: "Description",
            required: false,
          },
          {
            type: "datetime",
            name: "pubDate",
            label: "Date Posted",
            required: true,
          },
          {
            name: 'draft',
            label: 'Draft',
            type: 'boolean',
            required: true,
            description: 'Drafts will be saved but not publicly visible.',
          },
          {
            type: "rich-text",
            label: "Body",
            name: "body",
            isBody: true,
            templates: [
              {
                name: "Highlight",
                label: "Highlight",
                fields: [{
                  name: "highlightId",
                  type: "string"
                }]
              },
              {
                name: "Quote",
                label: "Quote",
                fields: [
                  {
                    name: "text",
                    label: "Quote Text",
                    type: "string",
                    required: true,
                  },
                  {
                    name: "author",
                    label: "Author",
                    type: "string",
                    required: true,
                  },
                  {
                    name: "sourceTitle",
                    label: "Source Title",
                    type: "string",
                    required: true,
                  },
                  {
                    name: "sourceUrl",
                    label: "Source URL",
                    type: "string",
                    required: true,
                  },
                  {
                    name: "date",
                    label: "Date",
                    type: "datetime",
                    required: false,
                  },
                  {
                    name: "dateLabel",
                    label: "Date Label",
                    type: "string",
                    required: false,
                    description: "e.g., 'Highlighted', 'Published', 'Written'. Defaults to 'Highlighted'",
                  },
                  {
                    name: "tags",
                    label: "Tags",
                    type: "string",
                    list: true,
                    required: false,
                  },
                  {
                    name: "coverImageUrl",
                    label: "Cover Image URL",
                    type: "string",
                    required: false,
                  },
                  {
                    name: "coverImageAlt",
                    label: "Cover Image Alt Text",
                    type: "string",
                    required: false,
                  },
                  {
                    name: "coverImageLinkUrl",
                    label: "Cover Image Link URL",
                    type: "string",
                    required: false,
                  },
                ]
              },
              {
                name: "YouTube",
                label: "YouTube Video",
                fields: [
                  {
                    name: "id",
                    label: "YouTube Video ID",
                    type: "string",
                    required: true,
                    description: "The video ID from the YouTube URL (e.g., 'dQw4w9WgXcQ')",
                  },
                  {
                    name: "title",
                    label: "Video Title",
                    type: "string",
                    required: false,
                    description: "Accessible title for the video (defaults to 'YouTube video')",
                  },
                  {
                    name: "start",
                    label: "Start Time (seconds)",
                    type: "number",
                    required: false,
                    description: "Start the video at a specific time in seconds",
                  },
                  {
                    name: "end",
                    label: "End Time (seconds)",
                    type: "number",
                    required: false,
                    description: "End the video at a specific time in seconds",
                  },
                  {
                    name: "autoplay",
                    label: "Autoplay",
                    type: "boolean",
                    required: false,
                    description: "Auto-play the video when the page loads",
                  },
                  {
                    name: "mute",
                    label: "Mute",
                    type: "boolean",
                    required: false,
                    description: "Mute the video by default",
                  },
                  {
                    name: "controls",
                    label: "Show Controls",
                    type: "boolean",
                    required: false,
                    description: "Show video controls (defaults to true)",
                  },
                ]
              }
            ],
          }
        ],
      },
    ],
  },
});