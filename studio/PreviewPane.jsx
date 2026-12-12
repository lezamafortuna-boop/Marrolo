// "Preview" tab in the Studio: renders the real Marrolo page, with the real
// styles and scripts, using DRAFT content — including edits not yet saved.
// Only editors signed in to the Studio can see drafts; the public site is
// built from published content only.
import {useEffect, useRef, useState} from 'react'
import {useClient} from 'sanity'
import {API_VERSION, CONTENT_QUERY, QUERY_PARAMS, resolveContent} from '../cms/content.js'
import {makeImageResolver} from '../cms/image.js'
import {renderPage} from '../cms/render.js'

const LISTS = {collection: 'collections', merchItem: 'merch', portfolioProject: 'projects'}

/** Put the in-progress document into the fetched content so typing shows instantly. */
function overlay(raw, displayed) {
  if (!displayed?._id) return raw
  const id = displayed._id.replace(/^drafts\./, '')
  const doc = {...displayed, _id: id}
  const key = LISTS[displayed._type] || 'singletons'
  const list = (raw[key] || []).filter((d) => d._id.replace(/^drafts\./, '') !== id)
  return {...raw, [key]: [...list, doc]}
}

export function PreviewPane({document: docState, options}) {
  const page = options?.page === 'portfolio' ? 'portfolio' : 'home'
  const client = useClient({apiVersion: API_VERSION})
  const iframeRef = useRef(null)
  const scrollRef = useRef(0)
  const [srcDoc, setSrcDoc] = useState(null)
  const [error, setError] = useState(null)
  const displayed = docState?.displayed

  useEffect(() => {
    let cancelled = false
    const timer = setTimeout(async () => {
      try {
        const origin = (process.env.SANITY_STUDIO_PREVIEW_ORIGIN || window.location.origin).replace(/\/$/, '')
        const file = page === 'portfolio' ? 'portfolio.html' : 'index.html'
        const [html, raw] = await Promise.all([
          fetch(`${origin}/admin/_templates/${file}`, {cache: 'no-store'}).then((r) => {
            if (!r.ok) throw new Error(`Could not load the page template (${r.status}).`)
            return r.text()
          }),
          client.fetch(CONTENT_QUERY, QUERY_PARAMS, {perspective: 'drafts'}),
        ])
        if (cancelled) return
        const {projectId, dataset} = client.config()
        const dom = new DOMParser().parseFromString(html, 'text/html')
        const base = dom.createElement('base')
        base.setAttribute('href', `${origin}/`)
        dom.head.prepend(base)
        renderPage(dom, page, resolveContent(overlay(raw, displayed)), {
          image: makeImageResolver({projectId, dataset}),
        })
        try {
          scrollRef.current = iframeRef.current?.contentWindow?.scrollY || scrollRef.current
        } catch {
          /* ignore */
        }
        setSrcDoc(`<!doctype html>\n${dom.documentElement.outerHTML}`)
        setError(null)
      } catch (err) {
        if (!cancelled) setError(err.message || String(err))
      }
    }, 600)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [client, displayed, page])

  const restoreScroll = () => {
    try {
      iframeRef.current?.contentWindow?.scrollTo(0, scrollRef.current)
    } catch {
      /* ignore */
    }
  }

  if (error) {
    return (
      <div style={{padding: 24, fontFamily: 'sans-serif', fontSize: 14}}>
        <strong>Preview unavailable.</strong>
        <p>{error}</p>
      </div>
    )
  }
  if (!srcDoc) {
    return <div style={{padding: 24, fontFamily: 'sans-serif', fontSize: 14}}>Loading preview…</div>
  }
  return (
    <iframe
      ref={iframeRef}
      title="Website preview (unpublished changes)"
      srcDoc={srcDoc}
      onLoad={restoreScroll}
      // Scripts are needed for carousels and reveal animations. The page is
      // our own template; CMS text is inserted as plain text, never as HTML.
      sandbox="allow-scripts allow-same-origin"
      style={{border: 0, width: '100%', height: '100%', display: 'block'}}
    />
  )
}
