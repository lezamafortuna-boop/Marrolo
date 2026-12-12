// Reusable building blocks for the Marrolo content model.
import {defineArrayMember, defineField, defineType} from 'sanity'
import {BlockElementIcon} from '@sanity/icons/BlockElement'
import {ImageIcon} from '@sanity/icons/Image'
import {LinkIcon} from '@sanity/icons/Link'
import {HOME_SECTIONS} from '../../cms/render.js'

/** Validation: English is required, Spanish missing is only a warning. */
export const requireEnglish = (rule) => [
  rule.custom((v) => (v?.en?.trim() ? true : 'Please write the English text.')),
  rule
    .custom((v) => (!v?.en?.trim() || v?.es?.trim() ? true : 'Spanish text is empty: Spanish visitors will see the English text.'))
    .warning(),
]

// ── Bilingual text ─────────────────────────────────────
export const localeString = defineType({
  name: 'localeString',
  title: 'Text (English / Spanish)',
  type: 'object',
  options: {columns: 2},
  fields: [
    defineField({name: 'en', title: 'English', type: 'string'}),
    defineField({name: 'es', title: 'Español', type: 'string'}),
  ],
  preview: {select: {title: 'en', subtitle: 'es'}},
})

export const localeText = defineType({
  name: 'localeText',
  title: 'Paragraph (English / Spanish)',
  type: 'object',
  fields: [
    defineField({name: 'en', title: 'English', type: 'text', rows: 3}),
    defineField({name: 'es', title: 'Español', type: 'text', rows: 3}),
  ],
  preview: {select: {title: 'en', subtitle: 'es'}},
})

// ── Photo with focal point + description ───────────────
export const photo = defineType({
  name: 'photo',
  title: 'Photo',
  type: 'image',
  icon: ImageIcon,
  options: {hotspot: true},
  fields: [
    defineField({
      name: 'alt',
      title: 'Photo description',
      type: 'string',
      description:
        'Describe the photo in a few words (e.g. "Model in the red No Time 4 Love jacket"). Read aloud to blind visitors and used by Google.',
      validation: (rule) =>
        rule.custom((v, ctx) => (ctx.parent?.asset && !v ? 'A short description helps accessibility and Google.' : true)).warning(),
    }),
  ],
})

// ── Links (only safe destinations) ─────────────────────
const SECTION_TARGETS = [
  {title: 'Top of the homepage', value: 'top'},
  ...HOME_SECTIONS.filter((s) => s.anchor).map((s) => ({title: s.title, value: s.value})),
]

export const link = defineType({
  name: 'link',
  title: 'Link',
  type: 'object',
  icon: LinkIcon,
  fields: [
    defineField({
      name: 'linkType',
      title: 'Where does it go?',
      type: 'string',
      initialValue: 'section',
      options: {
        layout: 'radio',
        direction: 'horizontal',
        list: [
          {title: 'A section of the homepage', value: 'section'},
          {title: 'The portfolio page', value: 'portfolio'},
          {title: 'A web address / email', value: 'url'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'section',
      title: 'Section',
      type: 'string',
      options: {list: SECTION_TARGETS},
      hidden: ({parent}) => parent?.linkType !== 'section',
      validation: (rule) =>
        rule.custom((v, ctx) => (ctx.parent?.linkType === 'section' && !v ? 'Choose a section.' : true)),
    }),
    defineField({
      name: 'url',
      title: 'Web address',
      type: 'url',
      description: 'Full address, e.g. https://instagram.com/marrolo — or mailto:hello@example.com',
      hidden: ({parent}) => parent?.linkType !== 'url',
      validation: (rule) => [
        rule.uri({scheme: ['http', 'https', 'mailto', 'tel']}),
        rule.custom((v, ctx) => (ctx.parent?.linkType === 'url' && !v ? 'Enter the web address.' : true)),
      ],
    }),
  ],
})

export const callToAction = defineType({
  name: 'callToAction',
  title: 'Button',
  type: 'object',
  fields: [
    defineField({name: 'label', title: 'Button text', type: 'localeString'}),
    defineField({name: 'link', title: 'Button destination', type: 'link'}),
  ],
  preview: {select: {title: 'label.en'}},
})

// ── SEO ────────────────────────────────────────────────
export const seo = defineType({
  name: 'seo',
  title: 'Search & sharing',
  type: 'object',
  fields: [
    defineField({
      name: 'title',
      title: 'Page title (Google & browser tab)',
      type: 'string',
      validation: (rule) => rule.max(65).warning('Google usually shows about 60 characters.'),
    }),
    defineField({
      name: 'description',
      title: 'Page description (Google results)',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(160).warning('Google usually shows about 155 characters.'),
    }),
    defineField({
      name: 'shareImage',
      title: 'Sharing image',
      type: 'image',
      description: 'Shown when the page is shared on WhatsApp, Instagram DMs, Facebook, etc. Landscape works best (1200 × 630).',
      options: {hotspot: true},
    }),
  ],
})

// ── Homepage section entry (show / hide / reorder) ─────
export const homeSection = defineType({
  name: 'homeSection',
  title: 'Section',
  type: 'object',
  icon: BlockElementIcon,
  fields: [
    defineField({
      name: 'section',
      title: 'Section',
      type: 'string',
      options: {list: HOME_SECTIONS.map(({title, value}) => ({title, value}))},
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'hidden', title: 'Hide this section', type: 'boolean', initialValue: false}),
  ],
  preview: {
    select: {section: 'section', hidden: 'hidden'},
    prepare: ({section, hidden}) => ({
      title: HOME_SECTIONS.find((s) => s.value === section)?.title || section,
      subtitle: hidden ? 'Hidden' : 'Visible',
    }),
  },
})

// ── Shared fields ──────────────────────────────────────
export const statusField = (what) =>
  defineField({
    name: 'status',
    title: 'Visibility',
    type: 'string',
    initialValue: 'live',
    options: {
      layout: 'radio',
      list: [
        {title: 'Show on the website', value: 'live'},
        {title: 'Hidden (kept, but not shown)', value: 'hidden'},
        {title: 'Archived (moved to the Archive folder)', value: 'archived'},
      ],
    },
    description: `Hidden and archived ${what} disappear from the website after you publish.`,
    validation: (rule) => rule.required(),
  })

/** Hidden field used by the migration script to avoid creating duplicates. */
export const sourceKeyField = defineField({
  name: 'sourceKey',
  title: 'Migration key',
  type: 'string',
  hidden: true,
  readOnly: true,
})

export const photoGallery = (name, title, description, extra = {}) =>
  defineField({
    name,
    title,
    description,
    type: 'array',
    of: [defineArrayMember({type: 'photo'})],
    options: {layout: 'grid'},
    ...extra,
  })

export const objectTypes = [localeString, localeText, photo, link, callToAction, seo, homeSection]
