# Sanity setup guide (owner-owned project)

This is the setup for when **the website owner creates the Sanity project with her own account**, and Luis configures it.

Time needed: about 45 minutes in total. The owner's part takes about 10 minutes.

---

## Does this setup work?

Yes. It's arguably the best setup, because:

- **She owns her content.** The project, the photos and the billing (the free plan) are all in her name, so nothing depends on Luis's accounts.
- **She uses one login for everything.** The account she creates the project with is the same one she uses to sign in at `yoursite.com/admin`.
- **Hosting doesn't change.** The website stays on Luis's Vercel and GitHub. Sanity only stores the content, so the two accounts never need to be the same.

### How Luis gets access: two options

| | **A. She invites Luis** (recommended) | **B. Luis signs in as her** (what you asked about) |
|---|---|---|
| How it works | She adds Luis's email under Members as Administrator. Luis signs in with his own Google/GitHub. | Luis signs in to sanity.io with her email or Google account. |
| New profile for Luis? | No new password: "Continue with Google" with the Gmail he already has is enough. | None. |
| Her password shared? | No | Yes, plus any 2-step codes |
| Edit history | Shows who changed what | Everything appears as her |
| Removing access later | She removes Luis in one click | She must change her password |

**Both options work technically.** The code doesn't care who is signed in.

Option B is fine if she's comfortable with it. If you use it:
- **Sign in only in a private/incognito window**, and sign out when you're done.
- **Ask her to change her password afterwards** if it was shared by text or email.
- **Make the "Sign in with Google" decision together.** If her account is Google-based, signing in as her means signing in to *her Google account*, which also opens her Gmail and Drive. In that case, Option A is much better.

> Whatever you choose: **she must always sign in with the same method she signed up with** (e.g. always "Continue with Google"). Using a different method (e.g. email + password with the same address) creates a separate, empty identity with no access.

---

## Who does what

| Step | Who | Where |
|---|---|---|
| 1. Create the Sanity project | Owner (or Luis signed in as her) | sanity.io |
| 2. Give Luis access (Option A only) | Owner | sanity.io/manage |
| 3. Allow the website addresses (CORS) | Luis | sanity.io/manage |
| 4. Fill in `.env` | Luis | His computer |
| 5. Copy the current content into Sanity | Luis | His computer + sanity.io/manage |
| 6. Test locally | Luis | His computer |
| 7. Add variables to Vercel | Luis | vercel.com |
| 8. Auto-publish (deploy hook + webhook) | Luis | vercel.com + sanity.io/manage |
| 9. Go live | Luis, after a final check | GitHub + Vercel |

---

## Step 1: Create the Sanity project (owner)

1. Go to **https://www.sanity.io** → **Get started**. Sign up with Google, GitHub or email. *This is the login she'll use for the site's editor from now on.*
2. If it asks for a "starter" or template, **skip or close it**. We already have the code.
3. Go to **https://www.sanity.io/manage** → **Create new project**.
   - Project name: `Marrolo`
   - Plan: **Free**
4. Open the project. Write down the **Project ID** shown at the top (a short code like `a1b2c3d4`). **This is the only value Luis needs from her.** It isn't secret.
5. Go to the **Datasets** tab:
   - If a dataset called `production` exists, leave it.
   - If not, click **Add dataset** → name `production` → visibility **Public**.

   *"Public" means anyone can **read** the published website content, which is already public on the site anyway. Drafts, editing and uploads still require signing in.*

## Step 2: Give Luis access (Option A only, owner)

1. sanity.io/manage → **Marrolo** project → **Members** → **Invite members**.
2. Enter Luis's email, role **Administrator**, then send.
3. Luis accepts the email invitation and signs in with "Continue with Google" using that same address.

Skip this step for Option B.

## Step 3: Allow the website addresses (CORS)

These are the web addresses allowed to talk to Sanity while someone is signed in.

sanity.io/manage → project → **API** → **CORS origins** → **Add CORS origin**. Add each of these with **Allow credentials ✅ ticked**:

| Origin | Why |
|---|---|
| `http://localhost:3333` | Local editor (`npm run studio`) |
| `http://localhost:3000` | Local full-site test (`npm run preview` → `/admin`) |
| `https://<your-site>.vercel.app` | The live site's editor. Use the real address from Vercel → Project → Domains. |
| `https://<custom-domain>` | Only if the site has its own domain. Add both `https://marrolo…` and `https://www.marrolo…` if both are used. |

> Don't add a wildcard like `https://*.vercel.app`. With credentials ticked, that would let *any* Vercel site make signed-in requests. To try `/admin` on a Vercel **preview** deployment, add that exact preview URL temporarily and remove it afterwards.

## Step 4: Fill in `.env` (Luis's computer)

In `C:\Users\User\Documents\CircuitStream\Marrolo\`, copy `.env.example` to a new file named `.env`:

```env
SANITY_STUDIO_PROJECT_ID=<the Project ID from step 1>
SANITY_STUDIO_DATASET=production
SANITY_READ_TOKEN=
SANITY_WRITE_TOKEN=
SANITY_STUDIO_PREVIEW_ORIGIN=
```

`.env` is already in `.gitignore`, so it will never be committed.

## Step 5: Copy the current website content into Sanity

This uploads today's texts (EN + ES), the 3 collections, 27 merch pieces, 4 portfolio projects and the 146 images. It **doesn't change or delete** anything in the repo.

1. **Create a temporary write token.** sanity.io/manage → project → **API** → **Tokens** → **Add API token**.
   - Name: `migration (delete after use)`
   - Permissions: **Editor**
   - Copy the token **right away**: it's shown only once. Paste it into `.env`:
     ```env
     SANITY_WRITE_TOKEN=sk...
     ```
2. **Rehearse without uploading anything:**
   ```bash
   npm install
   npm run migrate:dry
   ```
   Check the plan it prints: 6 pages/settings, 3 collections, 27 merch, 4 projects, 146 images. Two warnings about the placeholder Instagram/TikTok links are expected.
3. **Run it for real:**
   ```bash
   npm run migrate
   ```
   It's safe to run again: anything that already exists is skipped, not overwritten.
4. **Check the content:**
   ```bash
   npx sanity documents validate
   ```
   Expect only "add a photo description" warnings on merch photos.
5. **Delete the token.** sanity.io/manage → API → Tokens → delete `migration (delete after use)`, then clear the line in `.env`:
   ```env
   SANITY_WRITE_TOKEN=
   ```

## Step 6: Test locally

```bash
npm run build
npm run preview
```

- **http://localhost:3000**: the site should look exactly like today, now generated from Sanity.
- **http://localhost:3000/admin**: sign in with the owner's account (or Luis's, Option A).
  1. Change one word in **Homepage**.
  2. Check the **Preview** tab.
  3. **Publish**.
  4. Run `npm run build` again, and the change appears on the site.

## Step 7: Add the variables to Vercel

vercel.com → the Marrolo project → **Settings** → **Environment Variables**. Add these, ticking **Production** and **Preview**:

| Name | Value | Secret? |
|---|---|---|
| `SANITY_STUDIO_PROJECT_ID` | the Project ID | No (public ID) |
| `SANITY_STUDIO_DATASET` | `production` | No |

**Don't add** `SANITY_WRITE_TOKEN` to Vercel, ever. `SANITY_READ_TOKEN` is only needed if the dataset is later made private; it would be a **Viewer** token.

Then go to **Settings** → **Build and Deployment** → **Node.js Version** → **22.x**. The build command and output folder already come from `vercel.json`.

## Step 8: Auto-publish when she clicks "Publish"

Publishing in Sanity has to trigger a rebuild of the site. This connects her Sanity project to Luis's Vercel project.

**8a. Vercel deploy hook (Luis's Vercel)**
1. Vercel → project → **Settings** → **Git** → **Deploy Hooks**.
2. Name `sanity-publish`, branch `main` → **Create Hook**.
3. Copy the URL (`https://api.vercel.com/v1/integrations/deploy/...`).
   **Treat this URL as a secret:** anyone who has it can trigger builds.

**8b. Sanity webhook (her Sanity project)**

sanity.io/manage → project → **API** → **Webhooks** → **Create webhook**:

| Field | Value |
|---|---|
| Name | `Rebuild website` |
| URL | the Deploy Hook URL from 8a |
| Dataset | `production` |
| Trigger on | ✅ Create ✅ Update ✅ Delete |
| Filter | `_type in ["homePage","aboutPage","contactInfo","navigation","siteSettings","portfolioPage","collection","merchItem","portfolioProject"]` |
| Projection | *(leave empty)* |
| HTTP method | `POST` |
| Trigger webhook when drafts are modified | **Off** (otherwise every keystroke would rebuild the site) |
| Secret | *(leave empty: Vercel deploy hooks don't check it)* |

## Step 9: Go live

1. Commit the CMS work on a new branch and push. Vercel builds a **preview deployment**.
2. Open the preview URL and confirm the site looks identical.
3. Merge to `main`. Vercel deploys production.
4. Final test on the live site:
   1. Open `/admin` and sign in as her.
   2. Change something small and **Publish**.
   3. Within about a minute (one Vercel build), the change is live.
   4. Change it back.

---

## Variable summary

| Variable | Where it goes | Value | Keep secret? |
|---|---|---|---|
| `SANITY_STUDIO_PROJECT_ID` | `.env` **and** Vercel | Project ID (step 1) | No |
| `SANITY_STUDIO_DATASET` | `.env` **and** Vercel | `production` | No |
| `SANITY_WRITE_TOKEN` | `.env` only, temporarily | Editor token (step 5), deleted after migration | **Yes** |
| `SANITY_READ_TOKEN` | Vercel, only if dataset is private | Viewer token | **Yes** |
| `SANITY_STUDIO_PREVIEW_ORIGIN` | `.env` only, optional | `http://localhost:3000` when using `npm run studio` | No |
| Vercel Deploy Hook URL | Sanity webhook only (step 8) | from Vercel | **Yes** |

---

## If something goes wrong

| Symptom | Fix |
|---|---|
| `/admin` says "The content editor is not configured yet" | `SANITY_STUDIO_PROJECT_ID` is missing in Vercel. Add it, then redeploy. |
| `/admin` login loops or shows a CORS error | The site's exact address (including `https://` and `www.`) isn't in CORS origins with credentials ticked. |
| She signs in but sees no access | She used a different sign-in method than when she signed up. Sign out and use the original one. |
| Published, but the site didn't change | Check the webhook in Sanity: its log shows each delivery. Also check that Vercel → Deployments shows a new build. |
| A Vercel build fails after publishing | The site keeps showing the last good version. Check the Vercel build log. Usually a temporary Sanity outage, so redeploy. |
| `npm run migrate` says "missing token" | `SANITY_WRITE_TOKEN` is empty in `.env`, or the token was already deleted. Create a new one (step 5). |
