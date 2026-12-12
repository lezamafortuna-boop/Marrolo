# CMS Implementation Summary: Marrolo × Sanity

Developer-facing record of what was built, why, how to finish setup, and what's left. The owner-facing guide is `ADMIN_USER_GUIDE.md`.

---

## 1. Starting point (analysis)

| Item | Finding |
|---|---|
| Framework | None. Static `index.html` + `portfolio.html`, one `styles.css`, one vanilla `script.js`. No `package.json`, no build step |
| Routing | Two files; in-page anchors (`#collections`, `#about`, `#lookbook`, `#merch`, `#contact`, `#top`) and `portfolio.html#<project>` |
| Auth / DB / CMS | None |
| Content | Hardcoded in HTML **and** in the EN/ES `translations` dictionary in `script.js` (site is fully bilingual). Merch is a hardcoded filename list in `script.js` |
| Media | ~250 files under `assets/`. Collections 2–3 and all lookbook images are placeholder SVG illustrations |
| Commerce | None. No prices, cart or checkout. "Request a Piece" → contact section (email/social) |
| Services | No services section exists, so none was added |
| Deployment | Vercel from GitHub (`lezamafortuna-boop/Marrolo`), no `vercel.json`. Previously the whole repo root was served publicly, including `WebsiteSpecifications.docx` |
| Pre-existing bug | `portfolio.html` referenced `vr18.JPG` / `vr21.JPG`; files are `v18.JPG` / `v21.JPG` → **fixed** |

## 2. Architecture

```
            Sanity Content Lake (project/dataset)
             ▲ edit + publish            │ published content only
             │ (Sanity auth)             ▼
   /admin  ──┘  Sanity Studio      Vercel build: scripts/build.mjs
 (embedded, built into               fetch (perspective: published)
  dist/admin by the same build)      → cms/render.js bakes it into
             │                         index.html / portfolio.html
             │ Publish ──webhook──►  Vercel Deploy Hook → redeploy (~1 min)
             ▼
   Preview tab: renders the real template with DRAFTS in an iframe (editors only)
```

Decisions (agreed with Luis):

- **Build-time bake, not client-side fetching.** Crawlers and social previews see real content, there's no content flash, drafts can never reach visitors, and the browser makes no CMS calls.
- **Studio embedded at `/admin`**, built by the same Vercel build.
- **The repo HTML stays the design source of truth and the fallback.** The renderer patches it using existing `data-i18n` keys and regenerates repeated blocks with the *exact* existing markup and classes. Anything the CMS leaves empty keeps the template's content.
- **Bilingual at field level** (`localeString` / `localeText` = `{en, es}`). The renderer writes EN into the HTML, plus a JSON payload (`<script type="application/json" id="marrolo-content">`) that `script.js` merges into its `translations`. The EN/ES toggle works unchanged.
- **Sanity `^6.28` (maintained line)** rather than 7.0.0, which was released 4 days earlier.

### Safety behaviour of the build

| Situation | Result |
|---|---|
| `SANITY_STUDIO_PROJECT_ID` not set | Ships today's static site byte-identical; `/admin` shows "not configured yet" |
| Project set, dataset empty (migration not run) | Ships the static site unchanged |
| Project set, Sanity unreachable / error | **Build fails**, so Vercel keeps the previous deployment (never reverts content) |
| Normal | Published content baked in; Studio built into `dist/admin` |

## 3. Files

**Modified**

- `index.html`: added `data-cms-section="…"` to the 10 sections (attributes only, no visual change).
- `portfolio.html`: fixed the `vr18` / `vr21` image paths.
- `script.js`: reads the CMS JSON payload (translations + merch), adds `merch.available` / `merch.soldout` strings, merch cards support name, category, availability, price, featured-first and focal point. Without a payload it behaves exactly as before.
- `README.md`: one paragraph pointing to the CMS.

**Created**

| File | Purpose |
|---|---|
| `package.json`, `package-lock.json` | Deps + scripts (`build`, `studio`, `migrate`, `migrate:dry`, `test`, `preview`) |
| `vercel.json` | Build command, `dist/` output, `/admin` SPA rewrite, `X-Robots-Tag: noindex` + `X-Frame-Options` on `/admin` |
| `.gitignore`, `.env.example` | Env var names only |
| `sanity.config.js`, `sanity.cli.js` | Studio config (basePath `/admin`; singletons can't be created, duplicated or deleted) |
| `studio/schemaTypes/*.js` | Content model |
| `studio/structure.js` | Owner-friendly menu + Archive folder + Preview tabs |
| `studio/PreviewPane.jsx` | Draft preview using the real template, styles and scripts |
| `cms/content.js` | GROQ query + reference resolution (shared by build and preview) |
| `cms/render.js` | DOM renderer (linkedom in Node, DOMParser in the Studio) |
| `cms/image.js` | Sanity CDN URLs, `srcset`, hotspot → `object-position` |
| `scripts/build.mjs` | Deploy build |
| `scripts/migrate.mjs` | Repeatable content migration |
| `tests/render.test.mjs` | 10 tests |
| `ADMIN_USER_GUIDE.md`, this file | Documentation |

## 4. Content model

| Admin section | Type | Notes |
|---|---|---|
| Homepage | `homePage` (singleton) | Tabs: Top of page (hero image + focal point, eyebrow, text, 2 buttons, ticker, statement), **Show / hide / reorder** (`sections[]`), Collections (heading + ordered `featuredCollections` refs), Marrolo Lovers (photos), The Amores (principles), Lookbook (photo, caption, size regular/tall/wide), On-demand callout, Merch texts, SEO |
| About the Designer | `aboutPage` (singleton) | Photo stack, paragraphs, closing line, link |
| Collections | `collection` | Name, visibility (live/hidden/archived), description, cover, gallery (>1 photo ⇒ slideshow) |
| Merch | `merchItem` | Photos, optional name/category, availability, optional price + currency, collection ref, featured, visibility |
| Portfolio | `portfolioPage` (singleton) + `portfolioProject` | Project slug = section anchor (existing anchors preserved) |
| Contact Information | `contactInfo` | Email + ordered links |
| Navigation | `navigation` | Ordered menu links; links to hidden sections drop out automatically |
| Website Settings | `siteSettings` | Footer, default share image |
| SEO | `seo` object on Homepage and Portfolio page | Title, description, share image (+ alt text on every photo) |

Links are a structured `link` type (homepage section / portfolio / URL). URLs are limited to `http(s)`, `mailto` and `tel` in the schema **and** re-checked in the renderer, so `javascript:` / `data:` can never be output. All CMS text is inserted with `textContent` / `setAttribute`; the JSON payload escapes `<`. There's no free HTML or JS field anywhere.

**Display order:** handled by drag-and-drop arrays (Featured collections, Portfolio projects, galleries, sections) instead of numeric "order" fields. Merch keeps its existing random shuffle, with Featured pieces first.

**Not implemented, on purpose** (no matching feature on the site): sizes, colours, checkout/inventory, Services, collection detail pages/slugs, a designer-name field.

## 5. Authentication & permissions

- `/admin` is Sanity Studio; **authentication is Sanity's own login** (Google / GitHub / email). There's no custom auth and no hardcoded credentials. Hiding the route isn't relied on: without a project membership the Studio shows nothing, and the Content Lake rejects every draft read and every write.
- Roles: invite the designer with the least-privileged role that can edit and publish (**Editor** where the plan offers it). Keep Luis as **Administrator**.
- The **public dataset** exposes only *published* documents, which is the same content that's on the website. Drafts always require authentication. If you'd rather make the dataset private, create a Viewer token and set `SANITY_READ_TOKEN` in Vercel; it's used only at build time.
- **No token ever reaches the browser.** The Studio uses the editor's own session. `SANITY_WRITE_TOKEN` is for the one-off local migration only and shouldn't go into Vercel; revoke it afterwards.
- Image uploads go through Sanity's asset pipeline (authenticated, type-checked).

## 6. Environment variables

| Name | Where | Secret? |
|---|---|---|
| `SANITY_STUDIO_PROJECT_ID` | Vercel (all envs) + local `.env` | No (public ID) |
| `SANITY_STUDIO_DATASET` | Vercel + local (`production`) | No |
| `SANITY_READ_TOKEN` | Vercel, only if the dataset is private | **Yes** (build-time only) |
| `SANITY_WRITE_TOKEN` | Local `.env` only, for migration | **Yes** (revoke after use) |
| `SANITY_STUDIO_PREVIEW_ORIGIN` | Local `sanity dev` only | No |

Vercel's Node.js version must be **22.x** (Sanity 6 requires ≥ 22.12; `engines` is set).

## 7. Content migration

`scripts/migrate.mjs` reads the live HTML and the `script.js` translations; nothing is retyped by hand.

- Plan: **6** pages/settings, **3** collections (No Time 4 Love with 21 photos, plus the 2 placeholder SVGs), **27** merch pieces, **4** portfolio projects, **146** images. All EN/ES strings are carried over.
- **Idempotent:** singletons use fixed IDs; other documents use Sanity-generated IDs plus a hidden `sourceKey`, looked up before creating. Re-running creates only what's missing.
- **No silent overwrite:** existing documents are skipped unless you pass `--force`, which first writes a full JSON backup to `backups/` (gitignored).
- **No empty placeholders:** empty values are dropped; missing image files are skipped with a warning.
- Uploads are de-duplicated by Sanity (content hash). **Original files in `assets/` are untouched.**
- `--dry-run` sends nothing and writes `migration-snapshot.json`, which the tests and `build.mjs --snapshot` use to render offline.

Warnings it reports: the Instagram and TikTok links point to the bare instagram.com / tiktok.com homepages (placeholders on the live site today).

## 8. Testing results

| Check | Result |
|---|---|
| `npm test` (10 tests) | **10/10 pass**: identical render of migrated content (all 43 home + 86 portfolio images in the same order, identical text); ES payload; hide/reorder + dependent nav/CTA removal; `javascript:`/`data:` links rejected; markup and `</script>` injection neutralised; empty CMS keeps template; hidden/archived/dangling refs skipped; price/availability/featured; deterministic output; CDN URL/srcset/focal point |
| Structural diff (snapshot render vs original) | Same images, same text, same class sequence on both pages |
| Browser check (Chrome, snapshot build) | Home and Portfolio render; carousels, designer stack, merch pager work; EN→ES switches CMS-driven text; 82/82 portfolio images load (incl. fixed v18/v21); no console errors |
| `sanity schema validate` | 0 errors, 0 warnings |
| `sanity build` (Studio) | Builds |
| `npm run build` without project | Output byte-identical to the current site |
| `npm run build` with unreachable project | Fails (exit 1) as designed |
| Existing tests/lint | None existed in the project |
| `npm audit` | 18 advisories, all in Sanity's CLI/build toolchain dependencies (e.g. `tar`). Nothing is shipped to visitors; revisit when Sanity updates |

**Not yet verifiable (need the real project):** sign-in, unauthorised access, uploads/replacement, publish → webhook → live update, draft isolation on the live site, document validation against the dataset. See the checklist below.

## 9. Setup and deployment (remaining manual steps)

Nothing has been pushed or deployed, and no Vercel or Sanity settings were changed.

1. **Create the Sanity project** at sanity.io/manage (free plan), with a dataset named `production` and visibility **public**.
2. **Local `.env`:** copy `.env.example`; set `SANITY_STUDIO_PROJECT_ID` and `SANITY_STUDIO_DATASET`.
3. **CORS origins** (sanity.io/manage → API → CORS): add `http://localhost:3333` and the production URL (e.g. `https://<site>.vercel.app` and any custom domain), with **Allow credentials** ticked.
4. **Migrate:** create an *Editor* API token → `SANITY_WRITE_TOKEN` in `.env` → `npm run migrate:dry` (review) → `npm run migrate`. Then revoke the token.
5. **Validate:** `npx sanity documents validate` (expect only "add a photo description" warnings for the merch photos, which had no alt text before).
6. **Try it locally:** `npm run build && npm run preview` (site + `/admin` on :3000). Or `npm run studio` (Studio on :3333) with `SANITY_STUDIO_PREVIEW_ORIGIN=http://localhost:3000` while `npm run preview` runs.
7. **Vercel:** set the env vars (section 6) and Node 22.x. `vercel.json` sets the build command and output. The framework preset can stay "Other".
8. **Deploy hook:** Vercel → Settings → Git → Deploy Hooks → create one for `main`.
9. **Webhook:** sanity.io/manage → API → Webhooks → new webhook pointing at the Deploy Hook URL, dataset `production`, trigger on Create/Update/Delete, filter `_type in ["homePage","aboutPage","contactInfo","navigation","siteSettings","portfolioPage","collection","merchItem","portfolioProject"]`, **drafts off**, method POST.
10. **Access:** the owner creates the project under her own account (see `SANITY_SETUP_GUIDE.md`), so she is already an Administrator. Invite anyone else from sanity.io/manage → Members. Also add `http://localhost:3000` to CORS (step 3) if testing `/admin` via `npm run preview`.
11. Commit, push a branch, check the **Vercel preview deployment**, then merge to `main` when approved.

**Acceptance checklist after go-live:** sign in at `/admin` ✓, an incognito window at `/admin` shows only the login ✓, edit hero text (draft) and confirm the live site is unchanged ✓, Preview tab shows the draft ✓, publish → live within ~1 min ✓, replace a merch photo ✓, create/hide/archive a collection ✓, `view-source:` shows no tokens ✓.

## 10. Limitations

- **Visual editing** is a live **Preview tab** (real page, drafts, updates as you type), **not** click-on-the-page-to-edit overlays. Sanity's Presentation/overlay tooling expects a framework app serving drafts at request time; on a static baked site that would mean a server-side preview endpoint. It's feasible later as a Vercel function, but out of scope here.
- Publishing takes ~1 minute (rebuild), not instant.
- Logos, colours, fonts, animations, the "Happy Marrolo" header image and UI microcopy (aria labels, Prev/Next) stay in code, to protect the brand identity and accessibility.
- Lookbook grid shape depends on the Regular/Tall/Wide choices; odd combinations can leave gaps (the grid uses `dense` flow, so it degrades gracefully).
- Field labels in the admin are in English (content itself is EN/ES). Studio UI localisation to Spanish is possible via `@sanity/locale-es-es` if the designer prefers it.
