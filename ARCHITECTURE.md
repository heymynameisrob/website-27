# Architecture

This document describes how the website is built and where things go. Read it before you add a page, a Component, or a style.

For the words used here (Module, Component, Seam, Consumer), see [`.agents/GLOSSARY.md`](.agents/GLOSSARY.md).

## Overview

The website is an [Astro](https://astro.build) site. Astro renders pages to HTML on the server. Pages send no JavaScript unless a Component is marked as an island (`client:*`).

| Concern       | Tool                                         |
| ------------- | -------------------------------------------- |
| Framework     | Astro                                        |
| Content       | MDX (`@astrojs/mdx`), RSS (`@astrojs/rss`)   |
| Islands       | Vue (`@astrojs/vue`), React (`@astrojs/react`) |
| Styles        | Plain CSS with cascade layers                |
| Hosting       | Netlify (`@astrojs/netlify` adapter)         |
| Lint / format | oxlint, oxfmt                                |
| Dead code     | knip                                         |
| Git hooks     | husky                                        |
| Packages      | pnpm                                         |

## Directory layout

```
public/
  fonts/              Self-hosted font files (woff2)
src/
  components/         Components, one directory each
    Counter/
      Counter.vue
  layout/             Page shells
    LayoutBase.astro
  pages/              Routes. Each file is one URL
    index.astro
  styles/
    global.css        Fonts, tokens, reset, and global layers
astro.config.ts       Astro integrations and adapter
oxlint.config.ts      Lint rules
oxfmt.config.ts       Format rules
tsconfig.json         Extends astro/tsconfigs/strictest
```

## Request flow

```
src/pages/*.astro
  └─ LayoutBase.astro        html shell, <head>, imports global.css
       └─ page content       Astro markup (server only)
            └─ islands       Vue/React Components with client:*
```

1. A file in `src/pages/` gives one route.
2. The page wraps its content in `LayoutBase`.
3. `LayoutBase` writes the `<html>`, `<head>`, and `<body>`, and loads `global.css` once for the whole site.
4. Interactive parts are islands. Only islands send JavaScript to the browser.

## Components

- **Astro first.** Write Components in Astro. Use Vue or React only when the user asks for it.
- **One directory per Component.** Files that belong to a Component stay in its directory, with a qualifier: `Component.test.ts`, `Component.utils.ts`, `Component.types.ts`.
- **Group by domain, not by type.** Put a Component next to the feature it serves.
- **PascalCase names** for Astro, Vue, and React Component files.
- **Co-located styles.** Astro and Vue Components keep their styles in a `<style>` block. React Components use `Component.module.css`.

### Layouts

`src/layout/LayoutBase.astro` is the only HTML shell.

| Prop          | Type     | Required | Effect                                  |
| ------------- | -------- | -------- | --------------------------------------- |
| `title`       | `string` | yes      | Sets `<title>`                          |
| `description` | `string` | no       | Adds `<meta name="description">`        |

The default slot gets the page content. It also preloads `InterVariable.woff2`.

## Styles

All global CSS is in `src/styles/global.css`. There is no CSS framework.

### Cascade layers

The first line sets the layer order. A later layer wins over an earlier one:

```css
@layer reset, theme, base, markdown, components, utilities;
```

| Layer        | Contains                                                                 |
| ------------ | ------------------------------------------------------------------------ |
| `reset`      | Modern CSS reset (box sizing, margins, media, form controls, motion)    |
| `theme`      | Design tokens as custom properties on `:root`, and light/dark switching |
| `base`       | Element defaults, focus ring, `main` width, `.skip-link`                |
| `markdown`   | `.markdown` styles for long-form content                                |
| `components` | Shared Component styles                                                 |
| `utilities`  | Single-purpose classes, such as `.mask-*`                               |

Rules:

- Always put global styles in a layer. Styles that are not in a layer win over all layers.
- Scoped `<style>` blocks in Astro and Vue are not in a layer, so they win over global styles. This is intended.
- `@font-face` rules are outside the layers. Layers have no effect on them.

### Tokens

Tokens are custom properties in `@layer theme`. Use tokens, not fixed values.

| Group     | Tokens                                              | Notes                                    |
| --------- | --------------------------------------------------- | ---------------------------------------- |
| Spacing   | `--spacing`                                         | Base unit (0.25rem). Use `calc(var(--spacing) * n)` |
| Radius    | `--radius-xs` … `--radius-4xl`                      |                                          |
| Container | `--container-sm`, `--container-md`, `--container-lg` | Maximum widths                          |
| Color     | `--color-bg`, `--color-bg-1` … `-4`, `--color-fg`, `--color-fg-1` … `-4`, `--color-accent` | Use `light-dark()` |
| Shadow    | `--shadow`                                          | Hard offset shadow                       |
| Font      | `--font-family`, `--font-family-mono`, `--font-weight-regular`, `--font-weight-medium` |      |

### Light and dark themes

Color tokens use `light-dark()`. The `color-scheme` property selects the value:

| State                                     | Theme              |
| ----------------------------------------- | ------------------ |
| No `data-theme` on `<html>`               | Follows the OS     |
| `<html data-theme="light">`               | Light              |
| `<html data-theme="dark">`                | Dark               |

`light-dark()` only works with colors. For other values that change with the theme, use a `[data-theme]` selector.

### Markdown

Add the `.markdown` class to a container of long-form content (MDX output). It styles headings, lists, links, code, tables, and block quotes.

- `--markdown-flow` sets the vertical space between blocks.
- `.not-markdown` removes the styles from an element and its children.
- Islands (`astro-island`) are excluded automatically.
- All selectors use `:where()`, so their specificity is 0 and other rules can override them.

### Utilities

| Class              | Effect                     |
| ------------------ | -------------------------- |
| `.mask-top`        | Fades the top edge         |
| `.mask-bottom`     | Fades the bottom edge      |
| `.mask-left`       | Fades the left edge        |
| `.mask-right`      | Fades the right edge       |
| `.mask-vertical`   | Fades top and bottom edges |
| `.mask-horizontal` | Fades left and right edges |

Set `--mask-size` to change the fade length. The default is `calc(var(--spacing) * 6)`.

## Fonts

Fonts are self-hosted in `public/fonts/` and declared with `@font-face` in `global.css`.

| Family          | Files                                            | Weights           |
| --------------- | ------------------------------------------------ | ----------------- |
| `InterVariable` | `InterVariable.woff2`, `InterVariable-Italic.woff2` | 100–900 (variable, with `opsz`) |
| `BerkeleyMono`  | `BerkeleyMono-Regular.woff2`, `BerkeleyMono-Bold.woff2` | 400, 700 (static) |

All fonts use `font-display: swap`.

## TypeScript

- `tsconfig.json` extends `astro/tsconfigs/strictest`.
- TypeScript is on version 6. `@astrojs/check` does not support version 7 yet.
- Do not use `any`. Use `unknown` and narrow it.
- Parse data at the boundary. Trust the types inside.

## Tooling

| Command             | Effect                                         |
| ------------------- | ---------------------------------------------- |
| `pnpm dev`          | Starts the dev server on `localhost:4321`      |
| `pnpm build`        | Builds for production                          |
| `pnpm preview`      | Serves the production build                    |
| `pnpm check`        | Runs `astro check`                             |
| `pnpm prep`         | Type checks (errors only), then fixes lint     |
| `pnpm lint`         | Runs oxlint                                    |
| `pnpm lint:fix`     | Runs oxlint and fixes what it can              |
| `pnpm format`       | Formats all files with oxfmt                   |
| `pnpm format:check` | Checks formatting                              |
| `pnpm knip`         | Finds unused files, exports, and dependencies  |

Configuration is in TypeScript: `astro.config.ts`, `oxlint.config.ts`, `oxfmt.config.ts`.

`pnpm-workspace.yaml` lets the `esbuild` and `sharp` install scripts run.

## Deployment

The site deploys to Netlify through the `@astrojs/netlify` adapter. Node 26 is required (`engines` in `package.json`). Secrets come from environment variables. `.env` is not committed.
