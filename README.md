# @aw-webflow/podcast_page_js

Custom JavaScript for the Atomicwork podcast page in Webflow.

## Usage via jsDelivr CDN

Add this to the page's custom code in Webflow (before `</body>`):

```html
<script src="https://cdn.jsdelivr.net/npm/@aw-webflow/podcast_page_js@1.0.2/script.min.js"></script>
```

Pin an explicit version — the URL pattern is:

```
https://cdn.jsdelivr.net/npm/@aw-webflow/podcast_page_js@<version>/script.min.js
```

## Slide attributes (set on each `.swiper-slide` in Webflow)

| Attribute    | Feeds                          |
| ------------ | ------------------------------ |
| `data-guest` | `[data-pod="guest"]` / `meta`  |
| `data-role`  | `[data-pod="role"]` / `meta`   |
| `data-title` | `[data-pod="title"]`           |
| `data-slug`  | CTA `href` — bound to the item's **Slug**; the script prefixes it with the base path (preferred) |
| `data-url`   | CTA `href` fallback — YouTube link |

The base path defaults to `/podcast/` (`PAGE_BASE` in `script.js`). Override it
per slider with `data-base="/your-path/"` on the `[data-pod="root"]` element.

## Deployment Workflow

1. Push changes to GitHub.
2. Bump the `version` in `package.json`.
3. Publish to npm:
   ```bash
   npm publish --access public
   ```
4. Update the `<script>` tag on the Webflow page to the new version and publish the site.

## Local Development

```bash
npm install
npm start
```

`npm start` runs `parcel script.js` and serves a local dev build with hot reloading.
