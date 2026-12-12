// Run with: npm test   (needs `npm run migrate:dry` first for the snapshot)
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync, existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {parseHTML} from 'linkedom'
import {resolveContent, hasContent} from '../cms/content.js'
import {makeImageResolver} from '../cms/image.js'
import {renderPage} from '../cms/render.js'

if (!existsSync('migration-snapshot.json')) {
  execFileSync(process.execPath, ['scripts/migrate.mjs', '--dry-run'], {stdio: 'ignore'})
}
const snapshot = JSON.parse(readFileSync('migration-snapshot.json', 'utf8'))
const image = makeImageResolver({localMap: snapshot.assetMap})
const template = (f) => parseHTML(readFileSync(f, 'utf8')).document
const clone = (o) => JSON.parse(JSON.stringify(o))
const render = (raw, page = 'home') => {
  const doc = template(page === 'home' ? 'index.html' : 'portfolio.html')
  renderPage(doc, page, resolveContent(raw), {image})
  return doc
}
const home = (raw) => raw.singletons.find((d) => d._id === 'homePage')
const payload = (doc) => JSON.parse(doc.getElementById('marrolo-content').textContent)

test('migrated content renders the same images and text as the original', () => {
  for (const [file, page] of [['index.html', 'home'], ['portfolio.html', 'portfolio']]) {
    const a = template(file)
    const b = render(clone(snapshot.raw), page)
    const srcs = (d) => [...d.querySelectorAll('img')].map((i) => i.getAttribute('src'))
    assert.deepEqual(srcs(b), srcs(a), `${file} images`)
    const leaves = (d) =>
      [...d.querySelectorAll('main *, nav a, footer span')]
        .filter((e) => !e.children.length)
        .map((e) => e.textContent.trim().replace(/\s+/g, ' '))
        .filter(Boolean)
    assert.deepEqual(leaves(b), leaves(a), `${file} text`)
  }
})

test('Spanish translations are carried into the page payload', () => {
  const p = payload(render(clone(snapshot.raw)))
  assert.equal(p.i18n.es['hero.eyebrow'], 'Diseño de ropa original / identidad visual')
  assert.equal(p.i18n.es['cms.nav.1'], 'Diseñadora')
  assert.equal(p.merch.length, 27)
})

test('hidden sections are removed, order is applied, nav links to them disappear', () => {
  const raw = clone(snapshot.raw)
  const h = home(raw)
  h.sections = [
    {section: 'merch'},
    {section: 'contact'},
    {section: 'lookbook', hidden: true},
    {section: 'collections'},
  ]
  const doc = render(raw)
  const order = [...doc.querySelectorAll('main > [data-cms-section]')].map((s) => s.getAttribute('data-cms-section'))
  assert.deepEqual(order, ['hero', 'merch', 'contact', 'collections'])
  const navHrefs = [...doc.querySelectorAll('.nav-links a')].map((a) => a.getAttribute('href'))
  assert.ok(!navHrefs.includes('#lookbook'))
  assert.ok(!navHrefs.includes('#about'))
  assert.ok(navHrefs.includes('#merch'))
  // The "Our Story" hero button pointed to the hidden designer section: removed.
  assert.equal(doc.querySelector('[data-i18n="hero.cta.secondary"]'), null)
})

test('unsafe links are rejected', () => {
  const raw = clone(snapshot.raw)
  const contact = raw.singletons.find((d) => d._id === 'contactInfo')
  contact.links = [
    {label: 'Evil', link: {linkType: 'url', url: 'javascript:alert(1)'}},
    {label: 'Data', link: {linkType: 'url', url: 'data:text/html,hi'}},
    {label: 'Insta', link: {linkType: 'url', url: 'https://instagram.com/marrolo'}},
  ]
  const doc = render(raw)
  const hrefs = [...doc.querySelectorAll('.contact-panel a')].map((a) => a.getAttribute('href'))
  assert.deepEqual(hrefs, ['mailto:marrolo.can@gmail.com', 'https://instagram.com/marrolo'])
})

test('CMS text cannot inject markup or break out of the JSON script', () => {
  const raw = clone(snapshot.raw)
  home(raw).hero.eyebrow = {en: '<img src=x onerror=alert(1)>', es: '</script><script>alert(1)</script>'}
  const doc = render(raw)
  const eyebrow = doc.querySelector('[data-i18n="hero.eyebrow"]')
  assert.equal(eyebrow.children.length, 0)
  assert.equal(eyebrow.textContent, '<img src=x onerror=alert(1)>')
  const html = doc.documentElement.outerHTML
  assert.ok(!html.includes('</script><script>alert(1)'))
  assert.equal(payload(doc).i18n.es['hero.eyebrow'], '</script><script>alert(1)</script>')
})

test('missing or empty content keeps the original template content', () => {
  const doc = render({singletons: [{_id: 'homePage', _type: 'homePage', hero: {eyebrow: {en: '  '}}}], collections: [], merch: [], projects: []})
  const orig = template('index.html')
  assert.equal(
    doc.querySelector('[data-i18n="hero.eyebrow"]').textContent,
    orig.querySelector('[data-i18n="hero.eyebrow"]').textContent,
  )
  assert.equal(doc.querySelectorAll('.collection-card').length, 3)
  assert.equal(doc.querySelectorAll('main > [data-cms-section]').length, 10)
  assert.equal(hasContent(resolveContent({singletons: [], collections: [], merch: [], projects: []})), false)
})

test('hidden / archived / dangling references are not rendered', () => {
  const raw = clone(snapshot.raw)
  raw.collections[1].status = 'hidden'
  raw.collections[2].status = 'archived'
  home(raw).collectionsSection.featuredCollections.push({_ref: 'does-not-exist'})
  raw.merch[0].status = 'hidden'
  raw.projects[0].status = 'archived'
  const doc = render(raw)
  assert.equal(doc.querySelectorAll('.collection-card').length, 1)
  assert.equal(payload(doc).merch.length, 26)
  const folio = render(raw, 'portfolio')
  assert.equal(folio.querySelectorAll('.portfolio-section').length, 3)
  assert.equal(folio.getElementById('im-ok-runway'), null)
})

test('price and availability reach the merch payload', () => {
  const raw = clone(snapshot.raw)
  Object.assign(raw.merch[0], {price: 45, currency: 'CAD', availability: 'available', featured: true})
  const item = payload(render(raw)).merch[0]
  assert.equal(item.price, 45)
  assert.equal(item.availability, 'available')
  assert.equal(item.featured, true)
})

test('rendering is deterministic for the same content', () => {
  const a = render(clone(snapshot.raw)).documentElement.outerHTML
  const b = render(clone(snapshot.raw)).documentElement.outerHTML
  assert.equal(a, b)
})

test('image resolver builds Sanity CDN URLs with focal point and srcset', () => {
  const resolve = makeImageResolver({projectId: 'abc123', dataset: 'production'})
  const r = resolve({asset: {_ref: 'image-0123456789abcdef0123456789abcdef01234567-3000x2000-jpg'}, hotspot: {x: 0.3, y: 0.7, width: 1, height: 1}}, 1600)
  assert.match(r.src, /^https:\/\/cdn\.sanity\.io\/images\/abc123\/production\/.+\?/)
  assert.match(r.src, /w=1600/)
  assert.equal(r.position, '30% 70%')
  assert.ok(r.srcset.includes(' 480w'))
  const svg = resolve({asset: {_ref: 'image-0123456789abcdef0123456789abcdef01234567-800x600-svg'}}, 1600)
  assert.equal(svg.srcset, null)
  assert.ok(!svg.src.includes('w='))
})
