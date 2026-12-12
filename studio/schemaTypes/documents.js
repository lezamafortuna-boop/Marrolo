// Repeatable content: collections, merch pieces, portfolio projects.
import {defineField, defineType} from 'sanity'
import {BasketIcon} from '@sanity/icons/Basket'
import {ImagesIcon} from '@sanity/icons/Images'
import {ProjectsIcon} from '@sanity/icons/Projects'
import {photoGallery, requireEnglish, sourceKeyField, statusField} from './objects.js'

const STATUS_LABEL = {live: '', hidden: 'Hidden', archived: 'Archived'}

export const collection = defineType({
  name: 'collection',
  title: 'Collection',
  type: 'document',
  icon: ImagesIcon,
  fields: [
    defineField({name: 'name', title: 'Collection name', type: 'string', validation: (r) => r.required()}),
    statusField('collections'),
    defineField({name: 'description', title: 'Description', type: 'localeText', validation: requireEnglish}),
    defineField({
      name: 'coverImage',
      title: 'Cover photo',
      type: 'photo',
      description: 'The first photo shown on the collection card.',
      validation: (r) => r.required(),
    }),
    photoGallery(
      'gallery',
      'More photos',
      'Optional. When there are more photos, the card becomes a slideshow (cover photo first). Drag to reorder.',
    ),
    sourceKeyField,
  ],
  orderings: [{title: 'Name', name: 'nameAsc', by: [{field: 'name', direction: 'asc'}]}],
  preview: {
    select: {title: 'name', media: 'coverImage', status: 'status', gallery: 'gallery'},
    prepare: ({title, media, status, gallery}) => ({
      title,
      media,
      subtitle: [STATUS_LABEL[status || 'live'], `${1 + (gallery?.length || 0)} photos`].filter(Boolean).join(' · '),
    }),
  },
})

const AVAILABILITY = [
  {title: 'Made to order', value: 'made_to_order'},
  {title: 'Available now', value: 'available'},
  {title: 'Sold out', value: 'sold_out'},
]

export const merchItem = defineType({
  name: 'merchItem',
  title: 'Merch piece',
  type: 'document',
  icon: BasketIcon,
  fields: [
    photoGallery('photos', 'Photos', 'The first photo is the one shown on the website.', {
      validation: (r) => r.min(1).error('Add at least one photo.'),
    }),
    defineField({
      name: 'name',
      title: 'Name',
      type: 'localeString',
      description: 'Optional. If empty, the default name from Homepage → Merch is used.',
    }),
    defineField({
      name: 'category',
      title: 'Category label',
      type: 'localeString',
      description: 'Optional, e.g. "Hoodie". If empty, the default label from Homepage → Merch is used.',
    }),
    defineField({
      name: 'availability',
      title: 'Availability',
      type: 'string',
      initialValue: 'made_to_order',
      options: {layout: 'radio', direction: 'horizontal', list: AVAILABILITY},
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'price',
      title: 'Price',
      type: 'number',
      description: 'Optional. Leave empty to show no price (customers request pieces through the contact section).',
      validation: (r) => r.min(0).precision(2),
    }),
    defineField({
      name: 'currency',
      title: 'Currency',
      type: 'string',
      initialValue: 'CAD',
      options: {layout: 'radio', direction: 'horizontal', list: ['CAD', 'USD', 'MXN']},
      hidden: ({parent}) => typeof parent?.price !== 'number',
    }),
    defineField({
      name: 'collection',
      title: 'Collection',
      type: 'reference',
      to: [{type: 'collection'}],
      description: 'Optional: which collection this piece belongs to.',
    }),
    defineField({
      name: 'featured',
      title: 'Featured',
      type: 'boolean',
      initialValue: false,
      description: 'Featured pieces are shown first in the merch carousel.',
    }),
    statusField('pieces'),
    sourceKeyField,
  ],
  preview: {
    select: {name: 'name.en', media: 'photos.0', availability: 'availability', price: 'price', currency: 'currency', status: 'status', featured: 'featured'},
    prepare: ({name, media, availability, price, currency, status, featured}) => ({
      title: name || 'Merch piece (default name)',
      media,
      subtitle: [
        featured ? '★ Featured' : '',
        AVAILABILITY.find((a) => a.value === availability)?.title,
        typeof price === 'number' ? `${price} ${currency || 'CAD'}` : '',
        STATUS_LABEL[status || 'live'],
      ].filter(Boolean).join(' · '),
    }),
  },
})

export const portfolioProject = defineType({
  name: 'portfolioProject',
  title: 'Portfolio project',
  type: 'document',
  icon: ProjectsIcon,
  fields: [
    defineField({name: 'title', title: 'Title', type: 'localeString', validation: requireEnglish}),
    defineField({
      name: 'slug',
      title: 'Web address name',
      type: 'slug',
      description: 'Used in links like portfolio.html#ready-to-love. Click "Generate". Avoid changing it once published: existing links would stop jumping to this project.',
      options: {source: 'title.en', maxLength: 64},
      validation: (r) => r.required(),
    }),
    defineField({name: 'eyebrow', title: 'Small label', type: 'localeString', description: 'e.g. Fashion Runway'}),
    defineField({
      name: 'sidebarLabel',
      title: 'Sidebar label',
      type: 'localeString',
      description: 'Optional shorter name for the sidebar. Uses the title if empty.',
    }),
    photoGallery('photos', 'Photos', 'Shown two at a time in a slideshow. Drag to reorder.'),
    statusField('projects'),
    sourceKeyField,
  ],
  preview: {
    select: {title: 'title.en', media: 'photos.0', status: 'status', photos: 'photos'},
    prepare: ({title, media, status, photos}) => ({
      title,
      media,
      subtitle: [STATUS_LABEL[status || 'live'], `${photos?.length || 0} photos`].filter(Boolean).join(' · '),
    }),
  },
})
