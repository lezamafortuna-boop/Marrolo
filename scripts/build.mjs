#!/usr/bin/env node
// Builds the deployable site into dist/:
//   1. copies the static site (HTML, CSS, JS, assets)
//   2. bakes *published* Sanity content into the HTML
//   3. builds Sanity Studio into dist/admin (the /admin dashboard)
//
// Flags:
//   --site-only            skip the Studio build
//   --snapshot <file>      render from a local snapshot (offline testing)
//
// Safety:
//   - No SANITY_STUDIO_PROJECT_ID  => ships the current static site unchanged.
//   - Project configured but Sanity unreachable => the build FAILS, so Vercel
//     keeps serving the previous deployment instead of reverting content.
//   - Only the "published" perspective is ever queried: drafts never ship.

import {cp, mkdir, readFile, rm, writeFile} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {parseHTML} from 'linkedom'
import {createClient} from '@sanity/client'
import {API_VERSION, CONTENT_QUERY, QUERY_PARAMS, hasContent, resolveContent} from '../cms/content.js'
import {makeImageResolver} from '../cms/image.js'
import {renderPage} from '../cms/render.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const args = process.argv.slice(2)
const flag = (name) => args.includes(name)
const option = (name) => {
  const i = args.indexOf(name)
  return i >= 0 ? args[i + 1] : undefined
}

for (const file of ['.env', '.env.local']) {
  if (existsSync(path.join(root, file))) process.loadEnvFile(path.join(root, file))
}

const projectId = process.env.SANITY_STUDIO_PROJECT_ID?.trim()
const dataset = process.env.SANITY_STUDIO_DATASET?.trim() || 'production'
const readToken = process.env.SANITY_READ_TOKEN?.trim() // only needed for a private dataset
const snapshotPath = option('--snapshot')

const STATIC_FILES = ['index.html', 'portfolio.html', 'styles.css', 'script.js']
const PAGES = [
  {file: 'index.html', page: 'home'},
  {file: 'portfolio.html', page: 'portfolio'},
]

const log = (...m) => console.log('[build]', ...m)

async function loadContent() {
  if (snapshotPath) {
    const snap = JSON.parse(await readFile(path.resolve(snapshotPath), 'utf8'))
    log(`rendering from snapshot ${snapshotPath}`)
    return {raw: snap.raw, image: makeImageResolver({localMap: snap.assetMap})}
  }
  if (!projectId) return null

  const client = createClient({
    projectId,
    dataset,
    apiVersion: API_VERSION,
    useCdn: false, // freshest content right after a publish webhook
    perspective: 'published',
    token: readToken || undefined,
  })
  log(`fetching published content from ${projectId}/${dataset}`)
  const raw = await client.fetch(CONTENT_QUERY, QUERY_PARAMS)
  return {raw, image: makeImageResolver({projectId, dataset})}
}

async function main() {
  await rm(dist, {recursive: true, force: true})
  await mkdir(dist, {recursive: true})

  for (const f of STATIC_FILES) await cp(path.join(root, f), path.join(dist, f))
  await cp(path.join(root, 'assets'), path.join(dist, 'assets'), {recursive: true})

  // Raw templates for the Studio preview pane (rendered there with drafts).
  await mkdir(path.join(dist, 'admin', '_templates'), {recursive: true})
  for (const {file} of PAGES) {
    await cp(path.join(root, file), path.join(dist, 'admin', '_templates', file))
  }

  const loaded = await loadContent()
  if (!loaded) {
    log('SANITY_STUDIO_PROJECT_ID is not set: shipping the static site unchanged.')
  } else {
    const content = resolveContent(loaded.raw)
    if (!hasContent(content)) {
      log('Sanity dataset is empty (migration not run yet): shipping the static site unchanged.')
    } else {
      for (const {file, page} of PAGES) {
        const html = await readFile(path.join(root, file), 'utf8')
        const {document} = parseHTML(html)
        renderPage(document, page, content, {image: loaded.image})
        await writeFile(path.join(dist, file), `<!doctype html>\n${document.documentElement.outerHTML}\n`)
        log(`rendered ${file}`)
      }
    }
  }

  if (flag('--site-only')) return
  if (!projectId) {
    await writeFile(
      path.join(dist, 'admin', 'index.html'),
      '<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Admin</title>' +
        '<p style="font-family:sans-serif;padding:2rem">The content editor is not configured yet.</p>\n',
    )
    log('Studio skipped (no project ID); wrote placeholder /admin page.')
    return
  }

  log('building Sanity Studio into dist/admin')
  const sanityBin = path.join(root, 'node_modules', '.bin', process.platform === 'win32' ? 'sanity.cmd' : 'sanity')
  const result = spawnSync(sanityBin, ['build', 'dist/admin', '--yes'], {
    cwd: root,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })
  if (result.status !== 0) throw new Error('Sanity Studio build failed')
  // `sanity build` cleans its output dir: restore the preview templates.
  await mkdir(path.join(dist, 'admin', '_templates'), {recursive: true})
  for (const {file} of PAGES) {
    await cp(path.join(root, file), path.join(dist, 'admin', '_templates', file))
  }
}

main().catch((err) => {
  console.error('[build] FAILED:', err.message)
  process.exit(1)
})
