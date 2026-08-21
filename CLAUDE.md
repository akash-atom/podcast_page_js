# CLAUDE.md — @aw-webflow/podcast_page_js

## Project overview

Custom JavaScript for a Webflow page (the podcast page). The source lives in a single
`script.js`, is bundled with **Parcel**, published to npm as the scoped package
`@aw-webflow/podcast_page_js`, and consumed on the live Webflow site via the
**jsDelivr CDN**.

## Code conventions

- **All code in `script.js` must be ES5** — use `var`, `function` expressions, and string
  concatenation. No `let`/`const`, arrow functions, template literals, `class`, spread, or
  optional chaining. The published file runs directly in the browser without transpilation,
  so anything newer risks breaking older browsers.
- Keep everything in `script.js` unless there is a reason to split; a matching `script.css`
  can be added if the page needs styles.
- Guard DOM work behind `DOMContentLoaded` (or Webflow's `Webflow.push`) and always
  null-check elements before using them — the script loads on a page you don't fully control.

## Deployment

1. Commit and push to GitHub.
2. Bump `version` in `package.json`.
3. `npm publish --access public`
4. jsDelivr picks it up automatically at:
   `https://cdn.jsdelivr.net/npm/@aw-webflow/podcast_page_js@<version>/script.min.js`
5. Update the `<script>` tag on the Webflow page to the new version, then publish the site.

> Publishing and pushing change the live site — only do these when explicitly asked.

## Local development

```bash
npm install
npm start   # parcel dev server
```
