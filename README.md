# Vault Store

A static dark storefront for digital games, Steam wallet cards, V-Bucks, Robux and PlayStation titles. Orders are placed directly through WhatsApp; listed prices are in EGP.

## Files

- `index.html` — page structure and all site copy.
- `css/base.css` — design tokens, navigation, hero and shared styles.
- `css/catalog.css` — filters, search, product cards and PlayStation tier controls.
- `css/sections.css` — how-to-order bento, FAQ, footer and responsive rules.
- `js/data.js` — **edit `WHATSAPP_NUMBER` and `LISTINGS` here.**
- `js/app.js` — filtering, search, WhatsApp checkout, animations and navigation.
- `favicon.svg` — browser icon.

## Quick local test

From this directory, start any static server:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080`. Opening `index.html` directly also works for the layout, but a local server is recommended for testing links and browser behavior.

## Publish

### GitHub Pages

1. Create a new GitHub repository.
2. Add these files to the repository root and push to `main`.
3. In the repository, open **Settings → Pages**.
4. Set **Source** to **Deploy from a branch**, choose `main` and `/ (root)`.
5. Save and check the published URL.

### Cloudflare Pages

1. Push the project to GitHub.
2. In Cloudflare Pages, choose **Create a project → Connect to Git** and select the repository.
3. Use the repository root as the build output directory; no build command or framework is required.
4. Deploy.

## Before going live

- Replace the placeholder WhatsApp number in `js/data.js`.
- Replace the placeholder EGP prices and confirm each listing's availability notes.
- Update the phone number in the fallback `href` values in `index.html` too (they are upgraded automatically by JavaScript).
- Replace the Google Fonts request if you need fully offline hosting.
