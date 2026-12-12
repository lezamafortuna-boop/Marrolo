import {defineArrayMember, defineField, defineType} from 'sanity'
import {HomeIcon} from '@sanity/icons/Home'
import {HOME_SECTIONS} from '../../cms/render.js'
import {photoGallery} from './objects.js'

const text = (name, title, description) => defineField({name, title, description, type: 'localeString'})
const para = (name, title, description) => defineField({name, title, description, type: 'localeText'})

export const homePage = defineType({
  name: 'homePage',
  title: 'Homepage',
  type: 'document',
  icon: HomeIcon,
  groups: [
    {name: 'top', title: 'Top of page', default: true},
    {name: 'layout', title: 'Show / hide / reorder'},
    {name: 'collections', title: 'Collections'},
    {name: 'lovers', title: 'Marrolo Lovers'},
    {name: 'amores', title: 'The Amores'},
    {name: 'lookbook', title: 'Lookbook'},
    {name: 'store', title: 'On-demand callout'},
    {name: 'merch', title: 'Merch'},
    {name: 'seo', title: 'Google & sharing'},
  ],
  fields: [
    // ── Top of page ──
    defineField({
      name: 'hero',
      title: 'Hero (the first screen)',
      type: 'object',
      group: 'top',
      options: {collapsible: false},
      fields: [
        defineField({
          name: 'image',
          title: 'Hero photo',
          type: 'photo',
          description: 'Full-screen background photo. Click the crop icon to set the focal point so faces stay visible on phones.',
        }),
        text('eyebrow', 'Small line above the logo'),
        para('text', 'Hero description'),
        defineField({name: 'primaryCta', title: 'Main button', type: 'callToAction'}),
        defineField({name: 'secondaryCta', title: 'Second button', type: 'callToAction'}),
        defineField({
          name: 'ticker',
          title: 'Moving ticker phrases',
          description: 'The short phrases that scroll along the bottom of the hero.',
          type: 'array',
          of: [defineArrayMember({type: 'localeString'})],
        }),
      ],
    }),
    para('statement', 'Brand statement', 'The large sentence right below the hero.'),

    // ── Layout ──
    defineField({
      name: 'sections',
      title: 'Homepage sections',
      description:
        'Drag to reorder. Open a section and tick "Hide this section" to hide it. The hero always stays at the top. Sections removed from this list are hidden.',
      type: 'array',
      group: 'layout',
      of: [defineArrayMember({type: 'homeSection'})],
      initialValue: HOME_SECTIONS.map((s, i) => ({_key: `s${i}`, _type: 'homeSection', section: s.value, hidden: false})),
      validation: (rule) =>
        rule.custom((items) => {
          const seen = new Set()
          for (const item of items || []) {
            if (seen.has(item.section)) return 'Each section can only appear once.'
            seen.add(item.section)
          }
          return true
        }),
    }),

    // ── Collections ──
    defineField({
      name: 'collectionsSection',
      title: 'Collections section',
      type: 'object',
      group: 'collections',
      fields: [
        text('eyebrow', 'Small label'),
        text('heading', 'Heading'),
        defineField({
          name: 'featuredCollections',
          title: 'Featured collections',
          description:
            'The collections shown on the homepage, in this order (drag to reorder). Leave empty to show every visible collection.',
          type: 'array',
          of: [
            defineArrayMember({
              type: 'reference',
              to: [{type: 'collection'}],
              options: {filter: 'coalesce(status, "live") != "archived"'},
            }),
          ],
          validation: (rule) => rule.unique(),
        }),
      ],
    }),

    // ── Lovers ──
    defineField({
      name: 'loversSection',
      title: 'Marrolo Lovers section',
      type: 'object',
      group: 'lovers',
      fields: [
        text('eyebrow', 'Small label'),
        text('heading', 'Heading'),
        photoGallery('photos', 'Photos', 'Drag to reorder. Each photo is one slide.'),
      ],
    }),

    // ── Amores ──
    defineField({
      name: 'amoresSection',
      title: 'The Amores section',
      type: 'object',
      group: 'amores',
      fields: [
        text('eyebrow', 'Small label'),
        text('heading', 'Heading'),
        defineField({
          name: 'principles',
          title: 'Principles',
          description: 'Numbered automatically in this order.',
          type: 'array',
          of: [
            defineArrayMember({
              type: 'object',
              name: 'principle',
              fields: [
                defineField({name: 'name', title: 'Name', type: 'string', validation: (r) => r.required()}),
                para('description', 'Description'),
              ],
              preview: {select: {title: 'name', subtitle: 'description.en'}},
            }),
          ],
        }),
      ],
    }),

    // ── Lookbook ──
    defineField({
      name: 'lookbookSection',
      title: 'Lookbook section',
      type: 'object',
      group: 'lookbook',
      fields: [
        text('eyebrow', 'Small label'),
        text('heading', 'Heading'),
        defineField({
          name: 'looks',
          title: 'Looks',
          type: 'array',
          of: [
            defineArrayMember({
              type: 'object',
              name: 'look',
              fields: [
                defineField({name: 'image', title: 'Photo', type: 'photo', validation: (r) => r.required()}),
                text('caption', 'Caption'),
                defineField({
                  name: 'size',
                  title: 'Size in the grid',
                  type: 'string',
                  initialValue: 'regular',
                  options: {
                    layout: 'radio',
                    direction: 'horizontal',
                    list: [
                      {title: 'Regular', value: 'regular'},
                      {title: 'Tall', value: 'tall'},
                      {title: 'Wide', value: 'wide'},
                    ],
                  },
                }),
              ],
              preview: {select: {title: 'caption.en', subtitle: 'size', media: 'image'}},
            }),
          ],
        }),
      ],
    }),

    // ── Store callout ──
    defineField({
      name: 'storeSection',
      title: 'On-demand callout',
      type: 'object',
      group: 'store',
      fields: [
        text('eyebrow', 'Small label'),
        text('heading', 'Heading'),
        defineField({name: 'cta', title: 'Button', type: 'callToAction'}),
      ],
    }),

    // ── Merch ──
    defineField({
      name: 'merchSection',
      title: 'Merch section',
      description: 'The merch pieces themselves are managed under "Merch" in the main menu.',
      type: 'object',
      group: 'merch',
      fields: [
        text('eyebrow', 'Small label'),
        text('heading', 'Heading'),
        text('note', 'Note next to the heading'),
        defineField({name: 'cta', title: 'Button', type: 'callToAction'}),
        para('footer', 'Line next to the button'),
        text('defaultName', 'Default piece name', 'Used for merch pieces that have no name of their own.'),
        text('defaultCategory', 'Default category label', 'Small label above each piece name.'),
        text('madeToOrderLabel', '"Made to order" label'),
      ],
    }),

    defineField({name: 'seo', title: 'Google & sharing', type: 'seo', group: 'seo'}),
  ],
  preview: {prepare: () => ({title: 'Homepage'})},
})
