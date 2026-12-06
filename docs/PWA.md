# PWA install and QA

Bench is installable-only: it can be added to a home screen or app launcher and opens as a standalone window. It is not an offline app.

## What installable-only means

- **Install:** the browser can install Bench from the manifest at `/manifest.webmanifest`.
- **Standalone:** an installed copy opens at `/campus` without browser chrome.
- **No offline promise:** there is no service worker and no app-managed cache. Pages, AI calls and MCP calls need a connection.

Progress stays in `localStorage` for that browser or installed app. There is no account sync.

## Manifest

Source: `src/app/manifest.ts`. The route is `/manifest.webmanifest`. CTA state lives in `src/components/InstallApp.tsx`; icon files are in `public/icons/`.

| Field | Value |
| --- | --- |
| `id` | `/` |
| `name` | `Bench — learn AI by doing` |
| `short_name` | `Bench` |
| `start_url` | `/campus` |
| `scope` | `/` |
| `display` | `standalone` |
| `theme_color` / `background_color` | `#060a09` |
| `lang` | `en-IN` |
| Icons | `icon-192.png` (192, `any`), `icon-512.png` (512, `any`), `maskable-512.png` (512, `maskable`) |
| Apple icon | `/icons/apple-touch-icon.png` (180), from layout metadata |
| Shortcuts | `Continue` → `/campus`, `Notebook` → `/notebook`, `Daily drill` → `/drill` |

Scope `/` keeps every route, including shortcuts, inside the installed window. Layout metadata also adds the manifest link, `appleWebApp` with a `black-translucent` status bar, and `viewportFit: "cover"`.

## Install paths

The install panel appears on the landing page and campus from the first visit. It is hidden when the app is already running standalone or installed, and after "not now" (30 days, stored in `bench.install.v1`). Chrome/Edge show an install button when `beforeinstallprompt` is available; otherwise the panel gives the browser-menu fallback. iOS always shows Share instructions because there is no install event.

### Chrome Android

1. Open the production HTTPS URL in Chrome with a fresh profile, or uninstall Bench first.
2. Open `/campus` or `/install`.
3. Tap **Install Bench** if the button is available, or use Chrome menu → **Install app / Add to Home screen**.
4. Accept the prompt and open the new home screen icon.

Pass: the icon opens `/campus` with no address bar, the status bar uses `#060a09`, and Android back returns through app history, then leaves the app from `/campus`.

If the install button is absent, the panel links to `/install` and shows Chrome's menu path. The address bar install icon also works where Chrome exposes it.

### iOS Safari and Chrome

1. Open the production URL in Safari or Chrome on iOS 16.4 or later.
2. Tap **Share → Add to Home Screen → Add**. iOS never fires a programmatic install prompt, so the panel is instructions-only.
3. On iOS 26, keep **Open as Web App** turned on.
4. Open the new home screen icon.

Pass: the icon opens `/campus` without browser chrome, the translucent status bar overlays the app background and stays readable, and page content starts below the notch or Dynamic Island and above the home indicator.

Chrome and Edge on iOS 16.4+ can also add a site from their Share menu. Safari remains the most reliable path. In an in-app browser (Instagram, WhatsApp, Gmail, LinkedIn), use “open in browser” first.

### Desktop Chrome and Edge

1. Open the production HTTPS URL in Chrome or Edge.
2. Use the install icon in the address bar or the **Install Bench** CTA.
3. Install and open the app window.

Pass: Bench opens at `/campus` in a standalone window with no tab strip or address bar, normal window controls, and working back history.

Menu fallback:

- Chrome: **Cast, save, and share → Install page as app**.
- Edge: **Apps → Install this site as an app**.

## What to expect when installed

- **Start page:** a cold launch opens `/campus`. Reopening a running app may return to the page you left.
- **History:** links use normal browser history. Back returns to the previous page; back from `/campus` exits the app on Android. There is no custom back handling.
- **Safe areas:** `viewport-fit=cover` plus `env(safe-area-inset-*)` padding keeps content below the status bar and above the home indicator. The campus sticky action is lifted above the bottom inset.
- **Connection:** there is no service worker, offline page or offline cache. With no network, navigation fails in the browser and AI or MCP requests fail; nothing is queued or replayed.

## QA checklist

Use the production URL. Use a fresh browser profile or uninstall Bench between full passes. Complete one lesson before checking the CTA. To clear a dismissal, run this in the browser console:

```js
localStorage.removeItem("bench.install.v1");
```

### Android

1. Install from Chrome on a real device over HTTPS.
2. Launch the home screen icon.
3. Open a lesson, use back, then long-press the icon and open each shortcut.

Pass: `/campus` on cold launch, standalone display, correct icon, no content under the status bar, back works, and all three shortcuts open their routes.

### iOS

1. Install from Safari on a device with a notch or Dynamic Island.
2. Launch from the home screen.
3. Open a lesson and use the in-app back link.

Pass: `/campus`, no Safari chrome, translucent status bar with page content starting below it, home indicator clear, correct home screen icon, back returns to the previous page.

Also open the site in Chrome on iOS 16.4+. Pass: the panel shows Share → Add to Home Screen instructions and no fake install button. On older iOS, use Safari.

### Desktop

1. Install from Chrome and Edge at 1440×900.
2. Launch from the app launcher or installed icon.
3. Open a lesson and use the in-app back link.

Pass: standalone window at `/campus`, no tab or address bar, working history, no clipped UI.

### Manifest

1. Open DevTools → **Application → Manifest** on `/campus`.
2. Check the raw route:

```bash
curl -fsS https://bench-sepia.vercel.app/manifest.webmanifest | jq .
```

Pass: HTTP 200, valid JSON, values match the table above, all three icons load, and DevTools reports no manifest parsing or icon errors.

### Icons

1. Check the files:

```bash
file public/icons/*.png
```

2. Install on Android and iOS and inspect the home screen icon.
3. Check the maskable icon on a round or squircle launcher mask.

Pass: `icon-192` is 192×192, `icon-512` and `maskable-512` are 512×512, and `apple-touch-icon` is 180×180; correct glyph; no stretching; maskable content stays inside the safe circle and is not clipped.

### 390×844

1. Set DevTools responsive mode to 390×844, DPR 3.
2. Open `/campus`, a lesson, and the notebook.
3. Run:

```js
document.documentElement.scrollWidth <= window.innerWidth
```

Pass: `true`; no horizontal scroll; the CTA and its install and dismiss controls fit and are tappable; the sticky next action is not covered.

### 1440×900

1. Set the window or DevTools to 1440×900.
2. Open `/campus` and `/notebook`.

Pass: no horizontal scroll, the CTA lays out on one row, and the installed window has no clipping.

### CI, build and typecheck

```bash
npm ci
npm run lint
npm run typecheck
npm run build
```

Pass: every command exits 0. CI runs the same three checks on Node 22 via `.github/workflows/ci.yml` and is green on the pull request and `main`.

### Production smoke

```bash
BASE=https://bench-sepia.vercel.app
for p in campus manifest.webmanifest icons/icon-192.png icons/icon-512.png icons/maskable-512.png icons/apple-touch-icon.png; do
  curl -s -o /dev/null -w "/$p -> %{http_code}\n" "$BASE/$p"
done
curl -sS "$BASE/manifest.webmanifest" \
  | jq -e '.start_url == "/campus" and .scope == "/" and .display == "standalone" and (.icons | length) == 3'
```

Pass: every route returns 200 and `jq` exits 0.

## Deliberately not added

- **Service worker:** no request interception, push, or background work.
- **Offline page or cache:** no precache and no offline fallback.
- **Cache cleanup:** no versioned cache or migration code.
- **Update banner:** deploys take effect on the next reload or launch, subject to normal HTTP caching. There is no update prompt.
- **Queued AI or MCP calls:** requests fail when offline and are never replayed.

## Troubleshooting

### No install CTA

The panel should appear from the first visit. Check that the app is not already standalone and that "not now" was not tapped in the last 30 days (`bench.install.v1`). For an install button, use Chrome or Edge. iOS Safari and Chrome show Share instructions instead. If a Chromium browser has no button, use the menu or address-bar install action; `beforeinstallprompt` is not guaranteed on every load or device.

### iOS Add to Home Screen is missing

Use Safari. In-app browsers (Instagram, WhatsApp, Gmail) do not offer it; open the link in Safari. If the share sheet is long, scroll to **Add to Home Screen**. If Bench is already installed, remove the old icon before reinstalling.

### Wrong icon

Verify the file names, PNG format and pixel sizes, then reinstall. iOS caches the touch icon at install time; Android launchers cache icons too. The maskable icon must be full-bleed with the glyph inside the safe circle, or launchers will crop it. If the old file was cached, redeploy and clear site data, which can remove local progress, before reinstalling.

### Standalone layout under the status bar

Confirm the page source contains `viewport-fit=cover` and the deployed CSS includes the `display-mode: standalone` safe-area padding. Test on real hardware with a notch; resizing a desktop browser does not reproduce iOS insets. Relaunch after deploy, then reinstall if old HTML is still being served from HTTP cache.

### Stale install metadata after changing `start_url`

Installed copies can keep the old start URL until the browser refreshes the app metadata. Close and relaunch first. If it persists, uninstall the icon and reinstall from a fresh profile. Clearing site data can remove local progress. Verify with the raw manifest and a fresh install, not just the installed copy. Keep `id` at `/`; changing it creates a new app identity instead of refreshing the existing one.

## Lighthouse note

Lighthouse 13.7 does not ship a PWA/installability category. Use Chrome DevTools → Application → Manifest for the browser's installability errors, and `node scripts/check-pwa.mjs` for the manifest, icon dimensions, content types and installable-route checks. Lighthouse accessibility, performance, SEO and best-practices audits can still be run separately.
