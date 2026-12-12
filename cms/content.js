// Shared by the build (Node) and the Studio preview pane (browser).
// Fetches raw documents and resolves references in JS, so the same
// resolver works for the live API, the drafts preview, and offline snapshots.

export const API_VERSION = '2025-02-19'

export const SINGLETON_IDS = {
  home: 'homePage',
  about: 'aboutPage',
  contact: 'contactInfo',
  navigation: 'navigation',
  settings: 'siteSettings',
  portfolio: 'portfolioPage',
}

export const CONTENT_QUERY = `{
  "singletons": *[_id in $singletonIds],
  "collections": *[_type == "collection"],
  "merch": *[_type == "merchItem"],
  "projects": *[_type == "portfolioProject"]
}`

export const QUERY_PARAMS = {singletonIds: Object.values(SINGLETON_IDS)}

const isLive = (doc) => doc && (doc.status ?? 'live') === 'live'

/**
 * Turn raw documents into the shape the renderer needs.
 * Unpublished / hidden / archived / missing references are dropped.
 */
export function resolveContent(raw) {
  const byId = new Map()
  const all = [
    ...(raw.singletons || []),
    ...(raw.collections || []),
    ...(raw.merch || []),
    ...(raw.projects || []),
  ]
  for (const doc of all) byId.set(doc._id.replace(/^drafts\./, ''), doc)

  const single = (key) => byId.get(SINGLETON_IDS[key]) || null
  const deref = (refs) =>
    (refs || []).map((r) => r && byId.get(r._ref)).filter(isLive)

  const home = single('home')
  const portfolio = single('portfolio')
  const liveCollections = (raw.collections || []).filter(isLive)

  // Featured collections, in the order the owner arranged them.
  // If none are picked, fall back to every live collection.
  let collections = deref(home?.collectionsSection?.featuredCollections)
  if (!home?.collectionsSection?.featuredCollections?.length) collections = liveCollections

  let projects = deref(portfolio?.projects)
  if (!portfolio?.projects?.length) projects = (raw.projects || []).filter(isLive)

  const merch = (raw.merch || [])
    .filter(isLive)
    .filter((m) => m.photos?.some((p) => p?.asset))

  return {
    home,
    about: single('about'),
    contact: single('contact'),
    navigation: single('navigation'),
    settings: single('settings'),
    portfolio,
    collections,
    projects,
    merch,
  }
}

/** Is there anything at all to render? (empty dataset => keep the static site) */
export function hasContent(content) {
  return Boolean(
    content.home || content.about || content.contact || content.navigation ||
      content.settings || content.portfolio,
  )
}
