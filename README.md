# Saltanat Tlegen — portfolio

Interactive portfolio built with Next.js and TypeScript. Four projects, screenshot galleries, an About page, responsive layouts and an animated canvas scene.

Live: https://tsukilun.github.io/saltanat-portfolio/

## Development

```sh
npm ci
npm run dev
```

## Static build

```sh
npm run build
```

The exported website is in `out/`. A domain-root build works without extra configuration. For hosting under a repository path, set `NEXT_PUBLIC_BASE_PATH=/saltanat-portfolio` when building.

## GitHub Pages

The `pages.yml` workflow builds and publishes pushes to `main`. GitHub Pages must use **GitHub Actions** as its publishing source. The workflow obtains the correct base path from GitHub, including support for a custom domain.

## Checks

```sh
npm run typecheck
npm run test:ui
npm run test:titles
npm run test:replay
npm run test:touch
```

Browser checks use a local static preview at `http://127.0.0.1:4173`. `test:ui` also accepts `PORTFOLIO_URL` for another URL, including a GitHub Pages project path. Playwright requires Chrome.

Wide layouts support horizontal finger swipes as well as mouse dragging, wheel and keyboard navigation. Portrait phones retain native vertical scrolling. `test:touch` uses synthesized Chromium touch input to check landscape swipes, project taps, case scrolling, the infinite loop and orientation changes; it also accepts `PORTFOLIO_URL`.

Assets and font provenance are documented in `ASSETS.md`; supplied font licenses accompany the files.
