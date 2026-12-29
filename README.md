# Precious Pearls

Handmade jewellery from Nashik. This static storefront includes a searchable collection, product galleries, saved pieces and an enquiry cart. Visitors can review a prefilled WhatsApp message and choose whether to send it. The shop confirms pricing, customisation and payment directly.

## Deploy on Vercel

1. In Vercel, import `rohansachinpatil/preciouspearls` and choose the `main` branch.
2. Keep the root directory at the repository root and the framework preset at **Other**.
3. Use the included [vercel.json](vercel.json) settings. The site serves files from `.` and skips the install and build steps. It needs no environment variables.
4. Select **Deploy**.

See [Vercel's build settings](https://vercel.com/docs/builds/configure-a-build#skip-build-step).

## Preview and edit

Open `index.html` directly or run `python -m http.server 8000` in the repository and visit [localhost](http://localhost:8000).

- Edit the homepage and contact links in `index.html`. Update products, groups, order messages and the shop contact details in `store.js`.
- Product photographs and local fonts live in `assets/`. The product viewer uses the supplied photographs. Selected homepage images are illustrative previews.
- `style.css` controls the homepage. `shop.css` styles the shopping panel and photo viewer.
- `motion.js` uses the bundled GSAP, ScrollTrigger and Motion libraries in `vendor/`. Reduced motion follows the visitor's device settings.

Saved pieces, the cart and customisation drafts stay in the visitor's browser. Orders are sent only when a customer sends their message in WhatsApp.

## Live Demo

[Open the live application](https://preciouspearls.vercel.app)
