import {createImageUrlBuilder} from '@sanity/image-url'

const WIDTHS = [480, 800, 1200, 1600, 2000, 2600]

// Asset refs look like image-<sha1>-<width>x<height>-<ext>
const parseRef = (ref) => {
  const m = /^image-[a-f0-9]+-(\d+)x(\d+)-(\w+)$/i.exec(ref || '')
  return m ? {width: Number(m[1]), height: Number(m[2]), ext: m[3].toLowerCase()} : null
}

const focalPoint = (img) =>
  img?.hotspot && typeof img.hotspot.x === 'number'
    ? `${Math.round(img.hotspot.x * 100)}% ${Math.round(img.hotspot.y * 100)}%`
    : null

/**
 * Returns a function (image, maxWidth) => {src, srcset, position} | null.
 * `localMap` (assetRef -> local path) is used for offline snapshot builds.
 */
export function makeImageResolver({projectId, dataset, localMap} = {}) {
  const builder = projectId ? createImageUrlBuilder({projectId, dataset}) : null

  return (img, maxWidth = 1600) => {
    const ref = img?.asset?._ref
    if (!ref) return null
    const position = focalPoint(img)

    if (localMap) {
      const src = localMap[ref]
      return src ? {src, srcset: null, position} : null
    }
    if (!builder) return null

    const meta = parseRef(ref)
    const base = builder.image(img)
    // SVGs (and unknown formats) are served as-is: no resizing.
    if (!meta || meta.ext === 'svg') return {src: base.url(), srcset: null, position}

    const cap = Math.min(maxWidth, meta.width)
    const widths = WIDTHS.filter((w) => w < cap).concat(cap)
    const url = (w) => base.width(w).fit('max').auto('format').quality(82).url()
    return {
      src: url(cap),
      srcset: widths.map((w) => `${url(w)} ${w}w`).join(', '),
      position,
    }
  }
}
