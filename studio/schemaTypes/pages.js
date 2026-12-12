// Single-instance pages and settings (one of each, edited in place).
import {defineArrayMember, defineField, defineType} from 'sanity'
import {CogIcon} from '@sanity/icons/Cog'
import {EnvelopeIcon} from '@sanity/icons/Envelope'
import {MenuIcon} from '@sanity/icons/Menu'
import {ProjectsIcon} from '@sanity/icons/Projects'
import {UserIcon} from '@sanity/icons/User'
import {photoGallery, requireEnglish} from './objects.js'

const text = (name, title, description) => defineField({name, title, description, type: 'localeString'})
const para = (name, title, description) => defineField({name, title, description, type: 'localeText'})

export const aboutPage = defineType({
  name: 'aboutPage',
  title: 'About the Designer',
  type: 'document',
  icon: UserIcon,
  fields: [
    text('eyebrow', 'Small label'),
    text('heading', 'Heading'),
    photoGallery(
      'photos',
      'Studio photos',
      'The fanned photo stack. Three photos look best. Drag to reorder.',
    ),
    defineField({
      name: 'paragraphs',
      title: 'Story paragraphs',
      description: 'Each item is one paragraph. Drag to reorder.',
      type: 'array',
      of: [defineArrayMember({type: 'localeText'})],
    }),
    text('closingLine', 'Closing line', 'The short line in bold after the story.'),
    defineField({name: 'link', title: 'Link below the story', type: 'callToAction'}),
  ],
  preview: {prepare: () => ({title: 'About the Designer'})},
})

export const contactInfo = defineType({
  name: 'contactInfo',
  title: 'Contact Information',
  type: 'document',
  icon: EnvelopeIcon,
  fields: [
    text('eyebrow', 'Small label'),
    text('heading', 'Heading'),
    para('description', 'Description'),
    defineField({
      name: 'email',
      title: 'Email address',
      type: 'string',
      validation: (rule) => rule.email(),
    }),
    defineField({
      name: 'links',
      title: 'Social & other links',
      description: 'Shown after the email address, in this order.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'contactLink',
          fields: [
            defineField({name: 'label', title: 'Label', type: 'string', description: 'e.g. Instagram', validation: (r) => r.required()}),
            defineField({name: 'link', title: 'Destination', type: 'link', validation: (r) => r.required()}),
          ],
          preview: {select: {title: 'label', subtitle: 'link.url'}},
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Contact Information'})},
})

export const navigation = defineType({
  name: 'navigation',
  title: 'Navigation',
  type: 'document',
  icon: MenuIcon,
  fields: [
    defineField({
      name: 'items',
      title: 'Menu links',
      description:
        'The links in the top menu, in this order. Links to hidden homepage sections are left out automatically.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'navItem',
          fields: [
            defineField({name: 'label', title: 'Label', type: 'localeString', validation: requireEnglish}),
            defineField({name: 'link', title: 'Destination', type: 'link', validation: (r) => r.required()}),
          ],
          preview: {select: {title: 'label.en', subtitle: 'label.es'}},
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Navigation'})},
})

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Website Settings',
  type: 'document',
  icon: CogIcon,
  fields: [
    defineField({name: 'footerName', title: 'Footer: brand name', type: 'string'}),
    text('footerTagline', 'Footer: tagline'),
    defineField({name: 'copyright', title: 'Footer: copyright', type: 'string', description: 'e.g. © 2026'}),
    defineField({
      name: 'defaultShareImage',
      title: 'Default sharing image',
      type: 'image',
      description: 'Used when a page is shared and has no sharing image of its own. Landscape (1200 × 630) works best.',
      options: {hotspot: true},
    }),
  ],
  preview: {prepare: () => ({title: 'Website Settings'})},
})

export const portfolioPage = defineType({
  name: 'portfolioPage',
  title: 'Portfolio page',
  type: 'document',
  icon: ProjectsIcon,
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'seo', title: 'Google & sharing'},
  ],
  fields: [
    {...text('heroEyebrow', 'Small label above the title'), group: 'content'},
    {...text('heading', 'Page title'), group: 'content'},
    {...text('sidebarEyebrow', 'Sidebar label'), group: 'content'},
    defineField({
      name: 'projects',
      title: 'Portfolio projects',
      description: 'The projects shown, in this order (drag to reorder). Leave empty to show every visible project.',
      type: 'array',
      group: 'content',
      of: [
        defineArrayMember({
          type: 'reference',
          to: [{type: 'portfolioProject'}],
          options: {filter: 'coalesce(status, "live") != "archived"'},
        }),
      ],
      validation: (rule) => rule.unique(),
    }),
    defineField({name: 'seo', title: 'Google & sharing', type: 'seo', group: 'seo'}),
  ],
  preview: {prepare: () => ({title: 'Portfolio page'})},
})
