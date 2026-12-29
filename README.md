# Peisar with Vite

A small React + Vite example showing how to use
[`vite-plugin-peisar`](https://www.npmjs.com/package/vite-plugin-peisar) to
import Markdown as React components and rendered content. This README is also
imported by the example app and displayed in the browser.

## Get started

Install dependencies and start the Vite development server:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. To check a production build, run:

```sh
npm run build
```

Other available scripts:

```sh
npm run lint
npm run preview
```

`npm run preview` serves the production build created by `npm run build`.

## How Peisar is set up

The plugin is registered in `vite.config.ts`:

```ts
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { peisarPlugin } from "vite-plugin-peisar";

export default defineConfig({
  plugins: [react(), peisarPlugin()],
});
```

The type references in `src/vite-peisar-env.d.ts` enable TypeScript support for
Markdown imports.

## Import a Markdown file

Create a Markdown file, for example `src/content/hello.md`:

```md
---
title: Hello from Peisar
---

# Hello from Peisar

This Markdown file can be rendered as a React component.
```

Import it into a React component:

```tsx
import Hello from "./content/hello.md";

export default function App() {
  return (
    <main>
      <Hello />
    </main>
  );
}
```

A Markdown import without a query uses a React component as its default export.
It also provides `raw`, `html`, and `frontmatter` as named exports:

```tsx
import Hello, { frontmatter, html, raw } from "./content/hello.md";
```

Use the `?html` query to make the rendered HTML the default string export:

```ts
import renderedHtml, { frontmatter, raw } from "./content/hello.md?html";
```

## Configure rendering

Pass options to `peisarPlugin()` in `vite.config.ts` when needed:

```ts
peisarPlugin({
  wrapperClass: "markdown-content",
  peisarOptions: {
    gfm: true,
    kramdown: true,
    headingIds: true,
  },
});
```

The options above are Peisar's defaults. `wrapperClass` sets the class on the
generated React component wrapper. See the
[`vite-plugin-peisar` documentation](https://www.npmjs.com/package/vite-plugin-peisar)
for custom Peisar plugins and additional options.
