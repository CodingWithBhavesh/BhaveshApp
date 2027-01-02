# BhaveshApp

A student-built React web app for everyday text editing and analysis, with a simple dice game.

I built this project to practise web development and explore practical ideas.

[Live website](https://codingwithbhavesh.github.io/BhaveshApp/)

## Development

Use Node.js 22.12+ or 24. Run `npm ci` to install locked dependencies, `npm start` for local development, `npm test` for regression tests and `npm run build` for the production bundle in `dist`. Run `npm audit` periodically to check dependencies. `npm run deploy` builds and publishes to GitHub Pages.

The app keeps text processing local. Production assets and Bootstrap are bundled locally, and the optional service worker caches only the app's own static resources.
