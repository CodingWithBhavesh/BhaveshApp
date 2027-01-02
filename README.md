# BhaveshApp

A student-built React app for everyday text editing, analysis, and a simple dice game.

[Live website](https://codingwithbhavesh.github.io/BhaveshApp/)

## How to run

Use Node.js 22.12+ or 24.

- `npm ci` — install the locked dependencies
- `npm start` — start the local Vite dev server
- `npm test` — run automated feature tests
- `npm run build` — create the production website in `dist`
- `npm run deploy` — build and publish to GitHub Pages

## How the app works

- React's `useState` stores text, history, theme and dice rolls. All text operations share the same undo/redo history (30 edits).
- `useEffect` handles the URL hash, optional browser storage, theme and timer cleanup.
- Text Form loads first. Dice Game and About use React's `lazy` and `Suspense` so their JavaScript loads when first opened. The editor and visited dice game stay mounted to preserve their state while navigating.
- Page links use URL hashes, such as `#dice`, so browser Back/Forward works on GitHub Pages without React Router.
- Text tools run in the browser. Draft saving is optional and local; there is no backend.
- The service worker caches the current build for offline use after its initial successful online load. It does not cache entered text.
- Vite is the build tool, not an application framework; Bootstrap provides existing CSS styling.

Reading time estimates 200 words/minute; sentences are estimated from punctuation, paragraphs from blank lines, and character count uses Unicode code points.
