# Painting by Jon (example site)

Single-page site built with Vite + React + TypeScript + Bootstrap, with a
Google reviews / business info section powered by a Cloudflare Pages Function.

## Run it on your computer

    npm install

| Command | What it does |
|---|---|
| `npm run dev` | Website only, with fast reload. The Google section shows **fake sample data** (clearly labeled) so you can style it. No Google calls. |
| `npm run dev:full` | Builds the site and runs it with the real function and a local counter. Makes **real Google calls** (they count toward your free 1,000). Needs the setup below. |
| `npm run check` | Type-checks the website and the function. Run before committing. |
| `npm run build` | Production build into `dist/`. |

### Setting up `npm run dev:full`
1. Copy `.dev.vars.example` to `.dev.vars` and paste your Google API key in it.
2. Put a real Place ID in `shared/googleConfig.ts`.
3. Run `npm run dev:full` and open the address it prints.

`.dev.vars` is git-ignored. Never commit it, and never paste the key into
any file that gets committed.

## Where to edit things
- All wording, phone, email, towns, nav links: `src/siteData.ts`
- Colors and fonts: top of `src/index.css`
- Section styles: `src/App.css` (Google section styles start at "Google reviews + info section")
- Section order: `src/App.tsx`
- **Google settings: `shared/googleConfig.ts`** (Place ID, spending limits, number of photos)

## How the Google section works
1. The page waits until the section scrolls into view (saves Google calls).
2. It asks `/api/google-place` (`functions/api/google-place.ts`).
3. The function checks a call counter. If a limit is hit, or the counter
   breaks, it does **not** call Google and the page shows a plain
   "See our reviews on Google" link.
4. Otherwise it asks Google once for rating, reviews (max 5, chosen by
   Google), hours, phone, website, address, links and photos, and returns it.

Google's rules this follows:
- **Nothing from Google is stored.** Responses are `no-store`. The only thing
  saved is the counter (numbers only). Do not add caching, a database, or
  pasted-in copies of reviews.
- Reviewer names and photos are shown and link to their profiles; each
  review links to Google Maps; the section credits "Google Maps";
  photo credits are shown when Google provides them.
- Review text is never edited (long ones are only collapsed).
- Re-check Google's current attribution rules before launch, especially
  whether you also need Google's logo:
  https://developers.google.com/maps/documentation/places/web-service/policies

### Costs and limits (`shared/googleConfig.ts`)
- Google gives 1,000 free "Place Details" calls and 1,000 free photo calls
  per month. Past that: $0.025 per details call (reviews tier), $0.007 per photo.
- Defaults: details 32/day and 990/month; photos 96/day and 990/month.
  32 x 31 = 992, so even a bot flood stays inside the free tier.
- Each visitor who scrolls to the section uses 1 details call + up to 3 photo
  calls. When photo budget runs out, the section still works without photos.
- The counter is not perfectly exact (KV is eventually consistent), so a
  burst could overshoot by a few calls.
- To allow spending: raise `monthlyLimit`. Example: $10 of headroom is
  $10 / $0.025 = 400 extra details calls, so a limit of 1,400.

### What the function returns
| `status` | Meaning |
|---|---|
| `ok` | Data included. |
| `limit_reached` | Your own spending guard stopped the call. |
| `unavailable` | The counter failed, so Google was not called (fails closed). |
| `not_configured` | Missing API key, KV binding, or Place ID. |
| `error` | Google returned an error (check the Cloudflare logs for the code). |

## BEFORE LAUNCH CHECKLIST
- [ ] **Replace the Google API key.** The current one was pasted into a chat. In Google Cloud: Keys & Credentials, create a new key restricted to Places API (New) only, put it in Cloudflare as a secret, then delete the old key.
- [ ] Put Jon's real Place ID in `shared/googleConfig.ts`.
- [ ] Turn on 2-Step Verification on the Google account that owns the project.
- [ ] Upgrade Google Cloud out of the free trial (the API stops when the trial ends).
- [ ] Confirm the $10 budget alert exists and the Savings boxes are unchecked.
- [ ] Re-read Google's attribution rules (link above).
- [ ] After the domain is on Cloudflare, add the rate-limit rule below.

## Deploying to Cloudflare Pages (when you are ready)
Push this folder to a GitHub repo, then in the Cloudflare dashboard
(menu names can shift a little):
1. Workers & Pages > Create > Pages > connect to Git > pick the repo.
2. Build command `npm run build`, output directory `dist`.
3. Settings > Variables and Secrets: add **secret** `GOOGLE_PLACES_API_KEY`
   (add it for Production, and for Preview if you want previews to work).
4. Storage & Databases > KV: create a namespace (e.g. `painting-by-jon-counter`).
   Then the Pages project's Settings > Bindings: add a KV binding named
   **`CALL_COUNTER`** pointing to it.
5. Redeploy (bindings and secrets apply to new deployments).
6. Visit `https://<project>.pages.dev` and scroll to the Reviews section.

Do not add a `wrangler.toml` to this project without also moving every
binding into it. Once Pages sees a config file, it uses the file instead of
the dashboard settings.

Later, with the domain on Cloudflare: Security > WAF > Rate limiting rules.
Free plans allow limited rules; use one on the path `/api/google-place`
(for example 10 requests per 10 seconds per IP). The function's own daily
cap protects you even before this exists.
