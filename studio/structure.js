import {ArchiveIcon} from '@sanity/icons/Archive'
import {BasketIcon} from '@sanity/icons/Basket'
import {CogIcon} from '@sanity/icons/Cog'
import {EnvelopeIcon} from '@sanity/icons/Envelope'
import {HomeIcon} from '@sanity/icons/Home'
import {ImagesIcon} from '@sanity/icons/Images'
import {MenuIcon} from '@sanity/icons/Menu'
import {ProjectsIcon} from '@sanity/icons/Projects'
import {UserIcon} from '@sanity/icons/User'
import {API_VERSION} from '../cms/content.js'
import {PreviewPane} from './PreviewPane.jsx'

const PREVIEW_PAGE = {
  homePage: 'home',
  aboutPage: 'home',
  contactInfo: 'home',
  navigation: 'home',
  siteSettings: 'home',
  collection: 'home',
  merchItem: 'home',
  portfolioPage: 'portfolio',
  portfolioProject: 'portfolio',
}

const withPreview = (S, schemaType) => {
  const page = PREVIEW_PAGE[schemaType]
  if (!page) return S.document().views([S.view.form()])
  return S.document().views([
    S.view.form().title('Edit'),
    S.view.component(PreviewPane).options({page}).title('Preview'),
  ])
}

export const defaultDocumentNode = (S, {schemaType}) => withPreview(S, schemaType)

const singleton = (S, type, title, icon) =>
  S.listItem()
    .title(title)
    .id(type)
    .icon(icon)
    .child(withPreview(S, type).schemaType(type).documentId(type).title(title))

const activeList = (S, type, title, icon) =>
  S.listItem()
    .title(title)
    .id(type)
    .icon(icon)
    .child(
      S.documentList()
        .title(title)
        .schemaType(type)
        .apiVersion(API_VERSION)
        .filter('_type == $type && coalesce(status, "live") != "archived"')
        .params({type}),
    )

const archivedList = (S, type, title) =>
  S.listItem()
    .title(title)
    .id(`archived-${type}`)
    .child(
      S.documentList()
        .title(title)
        .schemaType(type)
        .apiVersion(API_VERSION)
        .filter('_type == $type && status == "archived"')
        .params({type}),
    )

export const structure = (S) =>
  S.list()
    .title('Marrolo website')
    .items([
      singleton(S, 'homePage', 'Homepage', HomeIcon),
      singleton(S, 'aboutPage', 'About the Designer', UserIcon),
      activeList(S, 'collection', 'Collections', ImagesIcon),
      activeList(S, 'merchItem', 'Merch', BasketIcon),
      S.listItem()
        .title('Portfolio')
        .id('portfolio')
        .icon(ProjectsIcon)
        .child(
          S.list()
            .title('Portfolio')
            .items([
              singleton(S, 'portfolioPage', 'Portfolio page', ProjectsIcon),
              activeList(S, 'portfolioProject', 'Projects', ImagesIcon),
            ]),
        ),
      S.divider(),
      singleton(S, 'contactInfo', 'Contact Information', EnvelopeIcon),
      singleton(S, 'navigation', 'Navigation', MenuIcon),
      singleton(S, 'siteSettings', 'Website Settings', CogIcon),
      S.divider(),
      S.listItem()
        .title('Archive')
        .id('archive')
        .icon(ArchiveIcon)
        .child(
          S.list()
            .title('Archive')
            .items([
              archivedList(S, 'collection', 'Archived collections'),
              archivedList(S, 'merchItem', 'Archived merch'),
              archivedList(S, 'portfolioProject', 'Archived projects'),
            ]),
        ),
    ])
