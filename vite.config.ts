import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { peisarPlugin } from "vite-plugin-peisar";
import { syntaxHighlighter } from "@peisar/syntax-highlighter";
import { encreCssPlugin } from "./encre-css.ts";

import { createHighlighter } from "shiki";

const highlighter = await createHighlighter({
  themes: ["github-dark", "github-light"],
  langs: ["ts", "tsx", "sh", "md"],
});

function shiki_hl(code: string, lang: any) {
  return highlighter.codeToHtml(code, {
    lang: lang,
    themes: { dark: "github-dark", light: "github-light" },
  });
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    peisarPlugin({ peisarPlugins: [syntaxHighlighter(shiki_hl, true)] }),
    encreCssPlugin(),
  ],
});
