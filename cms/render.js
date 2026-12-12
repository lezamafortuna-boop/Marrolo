// Renders CMS content into the existing Marrolo HTML templates.
//
// The hand-built index.html / portfolio.html stay the design source of truth
// and the fallback: anything the CMS leaves empty keeps the template's content.
// Only standard DOM APIs are used, so this runs in Node (linkedom) for the
// build and in the browser (DOMParser) for the Studio preview.
//
// All CMS text is written with textContent / setAttribute (never innerHTML),
// and every link goes through safeHref(), so content cannot inject markup or
// script into the page.

export const HOME_SECTIONS = [
  {value: 'intro', title: 'Brand statement'},
  {value: 'collections', title: 'Collections', anchor: 'collections'},
  {value: 'about', title: 'Designer story', anchor: 'about'},
  {value: 'lovers', title: 'Marrolo Lovers (photo carousel)'},
  {value: 'amores', title: 'The Amores (principles)'},
  {value: 'lookbook', title: 'Lookbook', anchor: 'lookbook'},
  {value: 'store', title: 'On-demand callout'},
  {value: 'merch', title: 'Merch', anchor: 'merch'},
  {value: 'contact', title: 'Contact', anchor: 'contact'},
]

const SECTION_ANCHORS = Object.fromEntries(
  HOME_SECTIONS.filter((s) => s.anchor).map((s) => [s.value, s.anchor]),
)

const pad = (n) => String(n).padStart(2, '0')
const has = (ls) => Boolean(ls && typeof ls.en === 'string' && ls.en.trim())

/**
 * @param {Document} doc            parsed template document (mutated in place)
 * @param {'home'|'portfolio'} page which template this is
 * @param {object} content          output of resolveContent()
 * @param {{image: Function}} opts  image resolver from makeImageResolver()
 */
export function renderPage(doc, page, content, {image}) {
  const i18n = {en: {}, es: {}}
  const $ = (sel, root = doc) => root.querySelector(sel)
  const $$ = (sel, root = doc) => [...root.querySelectorAll(sel)]

  // ── helpers ──────────────────────────────────────────
  const record = (key, ls) => {
    i18n.en[key] = ls.en
    i18n.es[key] = (ls.es && ls.es.trim()) || ls.en
  }

  /** Set every [data-i18n=key] element. Empty CMS value => keep template text. */
  const text = (key, ls) => {
    if (!has(ls)) return
    record(key, ls)
    $$(`[data-i18n="${key}"]`).forEach((el) => (el.textContent = ls.en))
  }

  const el = (tag, attrs = {}, children = []) => {
    const node = doc.createElement(tag)
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue
      node.setAttribute(k, v === true ? '' : String(v))
    }
    for (const c of [].concat(children)) if (c) node.append(c)
    return node
  }

  /** Element whose text is localized through a data-i18n key. */
  const tEl = (tag, attrs, key, ls) => {
    if (!has(ls)) return null
    record(key, ls)
    const node = el(tag, {...attrs, 'data-i18n': key})
    node.textContent = ls.en
    return node
  }

  const applyImage = (img, photo, maxWidth, sizes) => {
    const r = image(photo, maxWidth)
    if (!r) return false
    img.setAttribute('src', r.src)
    if (r.srcset) {
      img.setAttribute('srcset', r.srcset)
      img.setAttribute('sizes', sizes)
    } else {
      img.removeAttribute('srcset')
      img.removeAttribute('sizes')
    }
    if (r.position) img.style.setProperty('object-position', r.position)
    else img.style.removeProperty('object-position')
    return true
  }

  const imgEl = (photo, maxWidth, sizes, {alt, lazy = true, className} = {}) => {
    const img = el('img', {class: className, alt: photo?.alt || alt || ''})
    if (!applyImage(img, photo, maxWidth, sizes)) return null
    if (lazy) {
      img.setAttribute('loading', 'lazy')
      img.setAttribute('decoding', 'async')
    }
    return img
  }

  // ── section visibility / order (home page only) ──────
  const sectionList = content.home?.sections
  const managedSections = Array.isArray(sectionList) && sectionList.length > 0
  const visible = new Set(
    managedSections
      ? sectionList.filter((s) => s && !s.hidden).map((s) => s.section)
      : HOME_SECTIONS.map((s) => s.value),
  )
  const hiddenAnchors = new Set(
    Object.entries(SECTION_ANCHORS).filter(([v]) => !visible.has(v)).map(([, a]) => a),
  )

  /** Validated href for a CMS link object, or null if unusable / points at a hidden section. */
  const safeHref = (link) => {
    if (!link) return null
    switch (link.linkType) {
      case 'section': {
        const anchor = link.section === 'top' ? 'top' : SECTION_ANCHORS[link.section]
        if (!anchor || hiddenAnchors.has(anchor)) return null
        return page === 'home' ? `#${anchor}` : `index.html#${anchor}`
      }
      case 'portfolio':
        return 'portfolio.html'
      case 'url': {
        const url = (link.url || '').trim()
        return /^(https?:\/\/|mailto:|tel:)/i.test(url) ? url : null
      }
      default:
        return null
    }
  }

  const isExternal = (href) => /^https?:\/\//i.test(href)

  /** Apply a CTA {label, link} to an existing button; remove it if the target is gone. */
  const cta = (node, key, value) => {
    if (!node || !value) return
    text(key, value.label)
    if (value.link) {
      const href = safeHref(value.link)
      if (href) node.setAttribute('href', href)
      else node.remove()
    }
  }

  // ── <head> SEO ───────────────────────────────────────
  const setMeta = (attr, name, value) => {
    if (!value) return
    let m = $(`meta[${attr}="${name}"]`)
    if (!m) {
      m = el('meta', {[attr]: name})
      doc.head.append(m)
    }
    m.setAttribute('content', value)
  }

  const seo = (page === 'home' ? content.home : content.portfolio)?.seo
  const shareImage = seo?.shareImage?.asset ? seo.shareImage : content.settings?.defaultShareImage
  if (seo?.title && $('title')) $('title').textContent = seo.title
  if (seo?.description) setMeta('name', 'description', seo.description)
  if (seo?.title || seo?.description || shareImage?.asset) {
    setMeta('property', 'og:type', 'website')
    setMeta('property', 'og:title', seo?.title || $('title')?.textContent)
    setMeta(
      'property',
      'og:description',
      seo?.description || $('meta[name="description"]')?.getAttribute('content'),
    )
    const share = shareImage ? image(shareImage, 1200) : null
    if (share && /^https?:/.test(share.src)) {
      setMeta('property', 'og:image', share.src)
      setMeta('name', 'twitter:card', 'summary_large_image')
    }
  }

  // ── Navigation (both pages) ──────────────────────────
  const navItems = content.navigation?.items
  if (Array.isArray(navItems) && navItems.length) {
    const nav = $('.nav-links')
    nav?.replaceChildren()
    navItems.forEach((item, i) => {
      if (!item?.link || !has(item.label)) return
      if (page === 'portfolio' && item.link.linkType === 'portfolio') return // current page
      const href = safeHref(item.link)
      if (!href) return
      const a = tEl('a', {href, rel: isExternal(href) ? 'noreferrer' : null}, `cms.nav.${i}`, item.label)
      nav?.append(a)
    })
  } else {
    // No CMS navigation yet: still drop links to hidden sections.
    $$('.nav-links a').forEach((a) => {
      const m = /#([\w-]+)$/.exec(a.getAttribute('href') || '')
      if (m && hiddenAnchors.has(m[1])) a.remove()
    })
  }

  // ── Footer (both pages) ──────────────────────────────
  const settings = content.settings
  if (settings) {
    const spans = $$('.site-footer > span')
    if (settings.footerName && spans[0]) spans[0].textContent = settings.footerName
    text('footer.tagline', settings.footerTagline)
    if (settings.copyright && spans[2]) spans[2].textContent = settings.copyright
  }

  if (page === 'home') renderHome()
  if (page === 'portfolio') renderPortfolio()

  // ── Translations + merch data for script.js ──────────
  const payload = {i18n}
  if (page === 'home' && content.merch?.length) {
    payload.merch = content.merch.map((m) => {
      const r = image(m.photos.find((p) => p?.asset), 900)
      return r && {
        src: r.src,
        srcset: r.srcset,
        position: r.position,
        alt: m.photos[0]?.alt || null,
        name: has(m.name) ? {en: m.name.en, es: m.name.es || m.name.en} : null,
        category: has(m.category) ? {en: m.category.en, es: m.category.es || m.category.en} : null,
        availability: m.availability || 'made_to_order',
        price: typeof m.price === 'number' ? m.price : null,
        currency: m.currency || 'CAD',
        featured: Boolean(m.featured),
      }
    }).filter(Boolean)
  }
  $('#marrolo-content')?.remove()
  const script = el('script', {type: 'application/json', id: 'marrolo-content'})
  // JSON inside <script>: escape "<" so content can never close the tag.
  script.textContent = JSON.stringify(payload).replace(/</g, '\\u003c')
  const mainScript = $('script[src="script.js"]')
  if (mainScript) mainScript.before(script)
  else doc.body.append(script)

  return {i18n}

  // ════════════════════════════════════════════════════
  function renderHome() {
    const home = content.home || {}

    // Hero
    const hero = home.hero
    if (hero) {
      const heroImg = $('.hero-media img')
      if (heroImg && hero.image) applyImage(heroImg, hero.image, 2600, '100vw')
      text('hero.eyebrow', hero.eyebrow)
      text('hero.kicker', hero.text)
      cta($('[data-i18n="hero.cta.primary"]'), 'hero.cta.primary', hero.primaryCta)
      cta($('[data-i18n="hero.cta.secondary"]'), 'hero.cta.secondary', hero.secondaryCta)
      const ticker = (hero.ticker || []).filter(has)
      if (ticker.length) {
        $('.ticker')?.replaceChildren(...ticker.map((t, i) => tEl('span', {}, `ticker.${i + 1}`, t)))
      }
    }

    text('intro.statement', home.statement)

    // Collections
    const cs = home.collectionsSection
    text('collections.eyebrow', cs?.eyebrow)
    text('collections.heading', cs?.heading)
    if (content.collections?.length) {
      const grid = $('.collection-grid')
      grid?.replaceChildren()
      content.collections.forEach((c, i) => {
        const photos = [c.coverImage, ...(c.gallery || [])].filter((p) => p?.asset)
        const alt = c.name || ''
        let media
        if (photos.length > 1) {
          const slides = photos
            .map((p, j) => imgEl(p, 1200, '(max-width: 860px) 100vw, 40vw', {alt, lazy: j > 0}))
            .filter(Boolean)
            .map((img) => el('div', {class: 'carousel-slide'}, img))
          media = el('div', {class: 'collection-carousel', 'data-carousel': true}, [
            el('div', {class: 'carousel-viewport'}, el('div', {class: 'carousel-track'}, slides)),
            el('div', {class: 'carousel-controls collection-carousel-controls'}, [
              el('button', {class: 'carousel-btn carousel-prev', 'aria-label': 'Previous look'}, '←'),
              el('button', {class: 'carousel-btn carousel-next', 'aria-label': 'Next look'}, '→'),
            ]),
          ])
        } else {
          media = imgEl(photos[0], 1200, '(max-width: 860px) 100vw, 40vw', {alt, lazy: i > 0})
        }
        const name = el('h3')
        name.textContent = c.name || ''
        const index = el('p', {class: 'collection-index'})
        index.textContent = pad(i + 1)
        grid?.append(
          el('article', {class: 'collection-card reveal'}, [
            media,
            el('div', {}, [index, name, tEl('p', {}, `cms.collection.${i}.desc`, c.description)]),
          ]),
        )
      })
    }

    // Designer story
    const about = content.about
    if (about) {
      text('about.eyebrow', about.eyebrow)
      text('about.heading', about.heading)
      const stackPhotos = (about.photos || []).filter((p) => p?.asset)
      if (stackPhotos.length) {
        $('.designer-stack-inner')?.replaceChildren(
          ...stackPhotos
            .map((p) => imgEl(p, 1000, '(max-width: 860px) 80vw, 35vw', {className: 'designer-stack-img'}))
            .filter(Boolean),
        )
      }
      const paragraphs = (about.paragraphs || []).filter(has)
      const copy = $('.about-copy')
      if (copy && (paragraphs.length || has(about.closingLine))) {
        $$('p:not(.eyebrow)', copy).forEach((p) => p.remove())
        const link = $('.text-link', copy)
        const nodes = [
          ...paragraphs.map((p, i) => tEl('p', {}, `cms.about.p${i + 1}`, p)),
          tEl('p', {class: 'about-closing'}, 'cms.about.closing', about.closingLine),
        ].filter(Boolean)
        if (link) link.before(...nodes)
        else copy.append(...nodes)
      }
      cta($('.about-copy .text-link'), 'about.link', about.link)
    }

    // Marrolo Lovers
    const lovers = home.loversSection
    text('amores.eyebrow', lovers?.eyebrow)
    text('amores.heading', lovers?.heading)
    const loverPhotos = (lovers?.photos || []).filter((p) => p?.asset)
    if (loverPhotos.length) {
      $('.amores-carousel .carousel-track')?.replaceChildren(
        ...loverPhotos
          .map((p, i) => imgEl(p, 1200, '(max-width: 860px) 100vw, 60vw', {alt: `Marrolo lover — ${i + 1}`}))
          .filter(Boolean)
          .map((img) => el('div', {class: 'carousel-slide amores-slide'}, img)),
      )
    }

    // The Amores (principles)
    const amores = home.amoresSection
    text('philosophy.eyebrow', amores?.eyebrow)
    text('philosophy.heading', amores?.heading)
    const principles = (amores?.principles || []).filter((p) => p?.name)
    if (principles.length) {
      $('.principles')?.replaceChildren(
        ...principles.map((p, i) => {
          const num = el('span')
          num.textContent = pad(i + 1)
          const h = el('h3')
          h.textContent = p.name
          return el('div', {class: 'principle reveal'}, [
            num,
            h,
            tEl('p', {}, `cms.principle.${i}.desc`, p.description),
          ])
        }),
      )
    }

    // Lookbook
    const lookbook = home.lookbookSection
    text('lookbook.eyebrow', lookbook?.eyebrow)
    text('lookbook.heading', lookbook?.heading)
    const looks = (lookbook?.looks || []).filter((l) => l?.image?.asset)
    if (looks.length) {
      $('.lookbook-grid')?.replaceChildren(
        ...looks
          .map((l, i) => {
            const size = l.size === 'tall' || l.size === 'wide' ? ` ${l.size}` : ''
            const img = imgEl(l.image, l.size === 'wide' ? 1600 : 1000, l.size === 'wide' ? '(max-width: 860px) 100vw, 50vw' : '(max-width: 860px) 100vw, 25vw')
            if (!img) return null
            return el('figure', {class: `look-item${size} reveal`}, [
              img,
              tEl('figcaption', {}, `cms.look.${i}.caption`, l.caption),
            ])
          })
          .filter(Boolean),
      )
    }

    // On-demand callout
    const store = home.storeSection
    text('store.eyebrow', store?.eyebrow)
    text('store.heading', store?.heading)
    cta($('[data-i18n="store.cta"]'), 'store.cta', store?.cta)

    // Merch (cards are built by script.js from the JSON payload)
    const merch = home.merchSection
    if (merch) {
      text('merch.eyebrow', merch.eyebrow)
      text('merch.heading', merch.heading)
      text('merch.note', merch.note)
      cta($('[data-i18n="merch.cta"]'), 'merch.cta', merch.cta)
      text('merch.footer', merch.footer)
      // labels used inside the cards (script.js reads them via t())
      if (has(merch.defaultCategory)) record('merch.category', merch.defaultCategory)
      if (has(merch.defaultName)) record('merch.product', merch.defaultName)
      if (has(merch.madeToOrderLabel)) record('merch.made', merch.madeToOrderLabel)
    }

    // Contact
    const contact = content.contact
    if (contact) {
      text('contact.eyebrow', contact.eyebrow)
      text('contact.heading', contact.heading)
      text('contact.desc', contact.description)
      const links = []
      if (contact.email) {
        const a = el('a', {href: `mailto:${contact.email}`})
        a.textContent = contact.email
        links.push(a)
      }
      for (const item of contact.links || []) {
        const href = safeHref(item?.link)
        if (!href || !item.label) continue
        const a = el('a', {href, rel: isExternal(href) ? 'noreferrer' : null})
        a.textContent = item.label
        links.push(a)
      }
      if (links.length) $('.contact-panel')?.replaceChildren(...links)
    }

    // Reorder / hide sections last, after every section has been filled.
    // The hero always stays first.
    if (managedSections) {
      const main = $('main')
      const nodes = Object.fromEntries(
        $$('[data-cms-section]', main).map((n) => [n.getAttribute('data-cms-section'), n]),
      )
      const ordered = sectionList.map((s) => s?.section).filter((v, i, a) => nodes[v] && a.indexOf(v) === i)
      for (const [key, node] of Object.entries(nodes)) if (key !== 'hero') node.remove()
      for (const key of ordered) if (visible.has(key)) main.append(nodes[key])
    }
  }

  // ════════════════════════════════════════════════════
  function renderPortfolio() {
    const p = content.portfolio || {}
    text('portfolio.hero.eyebrow', p.heroEyebrow)
    text('portfolio.hero.h1', p.heading)
    text('portfolio.sidebar.eyebrow', p.sidebarEyebrow)

    const projects = (content.projects || []).filter((pr) => pr.slug?.current && has(pr.title))
    if (!projects.length) return

    const sidebar = $('.sidebar-nav')
    const main = $('.portfolio-main')
    sidebar.replaceChildren()
    $$('.portfolio-section', main).forEach((s) => s.remove())

    projects.forEach((pr, i) => {
      const id = pr.slug.current
      const titleId = `${id}-title`
      sidebar.append(
        tEl('a', {class: 'sidebar-link', href: `#${id}`}, `cms.project.${i}.link`, has(pr.sidebarLabel) ? pr.sidebarLabel : pr.title),
      )

      const photos = (pr.photos || []).filter((ph) => ph?.asset)
      const slides = []
      for (let j = 0; j < photos.length; j += 2) {
        const imgs = photos
          .slice(j, j + 2)
          .map((ph, k) => imgEl(ph, 1200, '(max-width: 860px) 50vw, 35vw', {alt: `${pr.title.en} — ${j + k + 1}`}))
          .filter(Boolean)
        if (imgs.length) slides.push(el('div', {class: 'carousel-slide'}, imgs))
      }

      main.append(
        el('section', {class: 'portfolio-section', id, 'aria-labelledby': titleId}, [
          el('div', {class: 'portfolio-section-header'}, [
            tEl('p', {class: 'eyebrow'}, `cms.project.${i}.eyebrow`, pr.eyebrow),
            tEl('h2', {id: titleId}, `cms.project.${i}.title`, pr.title),
          ]),
          slides.length
            ? el('div', {class: 'carousel', 'data-carousel': true}, [
                el('div', {class: 'carousel-viewport'}, el('div', {class: 'carousel-track'}, slides)),
                el('div', {class: 'carousel-controls'}, [
                  el('button', {class: 'carousel-btn carousel-prev', 'aria-label': 'Previous slide'}, '← Prev'),
                  el('span', {class: 'carousel-count'}),
                  el('button', {class: 'carousel-btn carousel-next', 'aria-label': 'Next slide'}, 'Next →'),
                ]),
              ])
            : null,
        ]),
      )
    })
  }
}
