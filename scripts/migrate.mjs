#!/usr/bin/env node
// Moves the content currently hardcoded in index.html, portfolio.html and
// script.js into Sanity, so the website looks exactly the same afterwards.
//
//   npm run migrate:dry            # no network: prints the plan, writes migration-snapshot.json
//   npm run migrate                # creates whatever does not exist yet (safe to re-run)
//   npm run migrate -- --force     # also REPLACES existing documents (backs them up first)
//
// Needs (in .env, never committed): SANITY_STUDIO_PROJECT_ID, SANITY_STUDIO_DATASET,
// SANITY_WRITE_TOKEN (an "Editor" API token; revoke it after migrating).

import {createReadStream, existsSync} from 'node:fs'
import {mkdir, readFile, writeFile} from 'node:fs/promises'
import {randomUUID} from 'node:crypto'
import path from 'node:path'
import vm from 'node:vm'
import {fileURLToPath} from 'node:url'
import {parseHTML} from 'linkedom'
import {createClient} from '@sanity/client'
import {API_VERSION, SINGLETON_IDS} from '../cms/content.js'
import {HOME_SECTIONS} from '../cms/render.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const DRY = args.includes('--dry-run')
const FORCE = args.includes('--force')

for (const file of ['.env', '.env.local']) {
  if (existsSync(path.join(root, file))) process.loadEnvFile(path.join(root, file))
}

const log = (...m) => console.log('[migrate]', ...m)
const warnings = []
const warn = (m) => {
  warnings.push(m)
  console.warn('[migrate] WARNING:', m)
}

// ── Read the current site ──────────────────────────────
const read = (f) => readFile(path.join(root, f), 'utf8')
const [indexHtml, portfolioHtml, scriptJs] = await Promise.all([read('index.html'), read('portfolio.html'), read('script.js')])
const home = parseHTML(indexHtml).document
const folio = parseHTML(portfolioHtml).document

const trMatch = /const translations = (\{[\s\S]*?\n\});/.exec(scriptJs)
if (!trMatch) throw new Error('Could not find the translations object in script.js')
const tr = vm.runInNewContext(`(${trMatch[1]})`)

const merchMatch = /const merchImages = \[([\s\S]*?)\]/.exec(scriptJs)
const merchFiles = merchMatch ? [...merchMatch[1].matchAll(/"([^"]+)"/g)].map((m) => `assets/merch/${m[1]}`) : []

// ── Value helpers ──────────────────────────────────────
const key = () => randomUUID().replace(/-/g, '').slice(0, 12)
const clean = (s) => (s || '').replace(/\s+/g, ' ').trim()

/** Localized value from a translation key (falls back to the element's text). */
const ls = (k, fallback) => {
  const en = clean(tr.en[k] ?? fallback)
  if (!en) return undefined // never publish empty placeholders
  return {_type: 'localeString', en, es: clean(tr.es[k]) || en}
}
const lt = (k, fallback) => {
  const v = ls(k, fallback)
  return v && {...v, _type: 'localeText'}
}
const lsOf = (node) => {
  if (!node) return undefined
  const k = node.getAttribute('data-i18n')
  return k ? ls(k, node.textContent) : ls('__none__', node.textContent)
}
const withKey = (o) => o && {_key: key(), ...o}
const compact = (arr) => arr.filter(Boolean)

const photo = (src, alt) => {
  const rel = decodeURI(src || '')
  if (!rel || !existsSync(path.join(root, rel))) {
    warn(`image not found, skipped: ${rel || '(empty)'}`)
    return null
  }
  return {_type: 'photo', ...(alt ? {alt: clean(alt)} : {}), asset: {_type: 'reference', _ref: `@@file:${rel}`}}
}
const photoOf = (img) => img && photo(img.getAttribute('src'), img.getAttribute('alt'))
const docRef = (sourceKey) => ({_type: 'reference', _ref: `@@doc:${sourceKey}`})

const sectionLink = (section) => ({_type: 'link', linkType: 'section', section})
const hrefToLink = (href) => {
  if (!href) return undefined
  if (/portfolio\.html$/.test(href)) return {_type: 'link', linkType: 'portfolio'}
  const anchor = /#([\w-]+)$/.exec(href)?.[1]
  if (anchor) {
    if (anchor === 'top') return sectionLink('top')
    const s = HOME_SECTIONS.find((x) => x.anchor === anchor)
    return s ? sectionLink(s.value) : undefined
  }
  if (/^(https?:|mailto:|tel:)/.test(href)) return {_type: 'link', linkType: 'url', url: href}
  return undefined
}
const button = (node) => node && {_type: 'callToAction', label: lsOf(node), link: hrefToLink(node.getAttribute('href'))}

const $ = (d, s) => d.querySelector(s)
const $$ = (d, s) => [...d.querySelectorAll(s)]
const meta = (d, name) => clean($(d, `meta[name="${name}"]`)?.getAttribute('content'))

// ── Repeatable documents ───────────────────────────────
const collections = $$(home, '.collection-card').map((card) => {
  const name = clean($(card, 'h3')?.textContent)
  const photos = compact($$(card, 'img').map(photoOf))
  return {
    _type: 'collection',
    sourceKey: `collection:${name}`,
    name,
    status: 'live',
    description: lt($(card, 'p[data-i18n]')?.getAttribute('data-i18n')),
    coverImage: photos[0],
    gallery: photos.slice(1).map(withKey),
  }
})

const merch = compact(
  merchFiles.map((file) => {
    const p = photo(file)
    return p && {
      _type: 'merchItem',
      sourceKey: `merch:${path.basename(file)}`,
      photos: [withKey(p)],
      availability: 'made_to_order',
      featured: false,
      status: 'live',
    }
  }),
)

const projects = $$(folio, '.portfolio-section').map((section) => {
  const id = section.getAttribute('id')
  const h2 = $(section, 'h2')
  const sidebar = $(folio, `.sidebar-link[href="#${id}"]`)
  return {
    _type: 'portfolioProject',
    sourceKey: `project:${id}`,
    title: lsOf(h2),
    slug: {_type: 'slug', current: id},
    eyebrow: lsOf($(section, '.eyebrow')),
    sidebarLabel: lsOf(sidebar),
    photos: compact($$(section, 'img').map(photoOf)).map(withKey),
    status: 'live',
  }
})

// ── Singletons ─────────────────────────────────────────
const homePage = {
  _id: SINGLETON_IDS.home,
  _type: 'homePage',
  hero: {
    image: photo($(home, '.hero-media img')?.getAttribute('src'), 'Marrolo hero photo'),
    eyebrow: ls('hero.eyebrow'),
    text: lt('hero.kicker'),
    primaryCta: button($(home, '[data-i18n="hero.cta.primary"]')),
    secondaryCta: button($(home, '[data-i18n="hero.cta.secondary"]')),
    ticker: compact($$(home, '.ticker span').map((s) => withKey(lsOf(s)))),
  },
  statement: lt('intro.statement'),
  sections: HOME_SECTIONS.map((s) => ({_key: key(), _type: 'homeSection', section: s.value, hidden: false})),
  collectionsSection: {
    eyebrow: ls('collections.eyebrow'),
    heading: ls('collections.heading'),
    featuredCollections: collections.map((c) => withKey(docRef(c.sourceKey))),
  },
  loversSection: {
    eyebrow: ls('amores.eyebrow'),
    heading: ls('amores.heading'),
    photos: compact($$(home, '.amores-carousel img').map(photoOf)).map(withKey),
  },
  amoresSection: {
    eyebrow: ls('philosophy.eyebrow'),
    heading: ls('philosophy.heading'),
    principles: $$(home, '.principle').map((p) =>
      withKey({_type: 'principle', name: clean($(p, 'h3')?.textContent), description: lt($(p, 'p')?.getAttribute('data-i18n'))}),
    ),
  },
  lookbookSection: {
    eyebrow: ls('lookbook.eyebrow'),
    heading: ls('lookbook.heading'),
    looks: compact(
      $$(home, '.look-item').map((f) => {
        const image = photoOf($(f, 'img'))
        if (!image) return null
        const size = f.classList.contains('tall') ? 'tall' : f.classList.contains('wide') ? 'wide' : 'regular'
        return withKey({_type: 'look', image, caption: lsOf($(f, 'figcaption')), size})
      }),
    ),
  },
  storeSection: {
    eyebrow: ls('store.eyebrow'),
    heading: ls('store.heading'),
    cta: button($(home, '[data-i18n="store.cta"]')),
  },
  merchSection: {
    eyebrow: ls('merch.eyebrow'),
    heading: ls('merch.heading'),
    note: ls('merch.note'),
    cta: button($(home, '[data-i18n="merch.cta"]')),
    footer: lt('merch.footer'),
    defaultName: ls('merch.product'),
    defaultCategory: ls('merch.category'),
    madeToOrderLabel: ls('merch.made'),
  },
  seo: {_type: 'seo', title: clean($(home, 'title')?.textContent), description: meta(home, 'description')},
}

const aboutParagraphs = $$(home, '.about-copy p[data-i18n^="about.p"]:not(.about-closing)')
const aboutPage = {
  _id: SINGLETON_IDS.about,
  _type: 'aboutPage',
  eyebrow: ls('about.eyebrow'),
  heading: ls('about.heading'),
  photos: compact($$(home, '.designer-stack-img').map(photoOf)).map(withKey),
  paragraphs: compact(aboutParagraphs.map((p) => withKey(lt(p.getAttribute('data-i18n'))))),
  closingLine: lsOf($(home, '.about-closing')),
  link: button($(home, '.about-copy .text-link')),
}

const contactAnchors = $$(home, '.contact-panel a')
const contactInfo = {
  _id: SINGLETON_IDS.contact,
  _type: 'contactInfo',
  eyebrow: ls('contact.eyebrow'),
  heading: ls('contact.heading'),
  description: lt('contact.desc'),
  email: contactAnchors.find((a) => a.getAttribute('href')?.startsWith('mailto:'))?.getAttribute('href').slice(7),
  links: compact(
    contactAnchors
      .filter((a) => !a.getAttribute('href')?.startsWith('mailto:'))
      .map((a) => {
        const link = hrefToLink(a.getAttribute('href'))
        return link && withKey({_type: 'contactLink', label: clean(a.textContent), link})
      }),
  ),
}

const navigation = {
  _id: SINGLETON_IDS.navigation,
  _type: 'navigation',
  items: compact(
    $$(home, '.nav-links a').map((a) => {
      const link = hrefToLink(a.getAttribute('href'))
      return link && withKey({_type: 'navItem', label: lsOf(a), link})
    }),
  ),
}

const footerSpans = $$(home, '.site-footer > span')
const siteSettings = {
  _id: SINGLETON_IDS.settings,
  _type: 'siteSettings',
  footerName: clean(footerSpans[0]?.textContent),
  footerTagline: ls('footer.tagline'),
  copyright: clean(footerSpans[2]?.textContent),
}

const portfolioPage = {
  _id: SINGLETON_IDS.portfolio,
  _type: 'portfolioPage',
  heroEyebrow: ls('portfolio.hero.eyebrow'),
  heading: ls('portfolio.hero.h1'),
  sidebarEyebrow: ls('portfolio.sidebar.eyebrow'),
  projects: projects.map((p) => withKey(docRef(p.sourceKey))),
  seo: {_type: 'seo', title: clean($(folio, 'title')?.textContent), description: meta(folio, 'description')},
}

const singletons = [homePage, aboutPage, contactInfo, navigation, siteSettings, portfolioPage]
const repeatables = [...collections, ...merch, ...projects]

// Flag content that looks like a placeholder so the owner can replace it.
for (const a of contactAnchors) {
  if (/^https:\/\/www\.(instagram|tiktok)\.com\/?$/.test(a.getAttribute('href') || '')) {
    warn(`contact link "${clean(a.textContent)}" points to ${a.getAttribute('href')} (no profile): update it in the Studio.`)
  }
}

// ── Deep replace of @@ placeholders ────────────────────
const walk = (value, fn) => {
  if (Array.isArray(value)) return value.map((v) => walk(v, fn))
  if (value && typeof value === 'object') {
    if (typeof value._ref === 'string' && value._ref.startsWith('@@')) return {...value, _ref: fn(value._ref)}
    return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined).map(([k, v]) => [k, walk(v, fn)]))
  }
  return value
}
const filesIn = (docs) => {
  const set = new Set()
  walk(docs, (ref) => {
    if (ref.startsWith('@@file:')) set.add(ref.slice(7))
    return ref
  })
  return [...set]
}

// ── Dry run ────────────────────────────────────────────
log(`plan: ${singletons.length} pages/settings, ${collections.length} collections, ${merch.length} merch pieces, ${projects.length} portfolio projects, ${filesIn([...singletons, ...repeatables]).length} images`)

if (DRY) {
  const ids = Object.fromEntries(repeatables.map((d) => [d.sourceKey, `dry-${d.sourceKey.replace(/[^\w-]/g, '-')}`]))
  const assetMap = {}
  const resolve = (ref) => {
    if (ref.startsWith('@@doc:')) return ids[ref.slice(6)]
    assetMap[ref] = ref.slice(7)
    return ref
  }
  const withId = (d) => ({_id: d._id || ids[d.sourceKey], ...d})
  const raw = {
    singletons: singletons.map((d) => walk(withId(d), resolve)),
    collections: collections.map((d) => walk(withId(d), resolve)),
    merch: merch.map((d) => walk(withId(d), resolve)),
    projects: projects.map((d) => walk(withId(d), resolve)),
  }
  await writeFile(path.join(root, 'migration-snapshot.json'), JSON.stringify({raw, assetMap}, null, 2))
  log('dry run: nothing sent to Sanity. Wrote migration-snapshot.json')
  log(`${warnings.length} warning(s)`)
  process.exit(0)
}

// ── Real run ───────────────────────────────────────────
const projectId = process.env.SANITY_STUDIO_PROJECT_ID?.trim()
const dataset = process.env.SANITY_STUDIO_DATASET?.trim() || 'production'
const token = process.env.SANITY_WRITE_TOKEN?.trim()
if (!projectId || !token) {
  console.error('[migrate] Set SANITY_STUDIO_PROJECT_ID and SANITY_WRITE_TOKEN in .env first (see .env.example).')
  process.exit(1)
}
const client = createClient({projectId, dataset, token, apiVersion: API_VERSION, useCdn: false, perspective: 'raw'})

// What already exists?
const existing = await client.fetch(
  `*[_id in $ids || (_type in ["collection","merchItem","portfolioProject"] && defined(sourceKey))]{_id, _type, sourceKey}`,
  {ids: singletons.map((s) => s._id)},
)
const existingById = new Set(existing.map((d) => d._id))
const existingBySource = new Map(existing.filter((d) => d.sourceKey && !d._id.startsWith('drafts.')).map((d) => [d.sourceKey, d._id]))

if (FORCE && existing.length) {
  const all = await client.fetch(`*[_type in $types]`, {
    types: ['homePage', 'aboutPage', 'contactInfo', 'navigation', 'siteSettings', 'portfolioPage', 'collection', 'merchItem', 'portfolioProject'],
  })
  await mkdir(path.join(root, 'backups'), {recursive: true})
  const file = path.join(root, 'backups', `sanity-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`)
  await writeFile(file, JSON.stringify(all, null, 2))
  log(`backed up ${all.length} existing documents to ${path.relative(root, file)}`)
}

const shouldWrite = (doc) =>
  FORCE || !(doc._id ? existingById.has(doc._id) : existingBySource.has(doc.sourceKey))

const toWrite = [...repeatables, ...singletons].filter(shouldWrite)
for (const d of [...repeatables, ...singletons].filter((d) => !shouldWrite(d))) {
  log(`exists, skipped: ${d._id || d.sourceKey}`)
}
if (!toWrite.length) {
  log('Nothing to do: everything already exists. Use --force to overwrite (a backup is made first).')
  process.exit(0)
}

// Upload images (Sanity de-duplicates identical files automatically).
const files = filesIn(toWrite)
const assetIds = {}
let done = 0
const queue = [...files]
await Promise.all(
  Array.from({length: 4}, async () => {
    while (queue.length) {
      const rel = queue.shift()
      const asset = await client.assets.upload('image', createReadStream(path.join(root, rel)), {filename: path.basename(rel)})
      assetIds[rel] = asset._id
      done += 1
      if (done % 10 === 0 || done === files.length) log(`uploaded ${done}/${files.length} images`)
    }
  }),
)

// Repeatable documents first (their IDs are needed for references).
const docIds = Object.fromEntries(existingBySource)
const resolveRef = (ref) => {
  if (ref.startsWith('@@file:')) return assetIds[ref.slice(7)]
  const id = docIds[ref.slice(6)]
  if (!id) throw new Error(`unresolved reference ${ref}`)
  return id
}

for (const doc of repeatables.filter(shouldWrite)) {
  const body = walk(doc, resolveRef)
  const existingId = existingBySource.get(doc.sourceKey)
  const saved = existingId ? await client.createOrReplace({...body, _id: existingId}) : await client.create(body)
  docIds[doc.sourceKey] = saved._id
  log(`${existingId ? 'replaced' : 'created'} ${doc._type}: ${doc.sourceKey}`)
}
for (const doc of singletons.filter(shouldWrite)) {
  await client.createOrReplace(walk(doc, resolveRef))
  log(`${existingById.has(doc._id) ? 'replaced' : 'created'} ${doc._id}`)
}

log(`done. ${warnings.length} warning(s). Now trigger a deploy (or wait for the webhook) to rebuild the site.`)
