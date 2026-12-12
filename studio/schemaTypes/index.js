import {objectTypes} from './objects.js'
import {homePage} from './homePage.js'
import {aboutPage, contactInfo, navigation, portfolioPage, siteSettings} from './pages.js'
import {collection, merchItem, portfolioProject} from './documents.js'

export const schemaTypes = [
  ...objectTypes,
  homePage,
  aboutPage,
  contactInfo,
  navigation,
  siteSettings,
  portfolioPage,
  collection,
  merchItem,
  portfolioProject,
]

/** Types that exist exactly once, with a fixed document ID. */
export const SINGLETON_TYPES = ['homePage', 'aboutPage', 'contactInfo', 'navigation', 'siteSettings', 'portfolioPage']
