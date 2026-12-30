import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { peisarPlugin } from "vite-plugin-peisar";
import { syntaxHighlighter } from "@peisar/syntax-highlighter";
import { encreCssPlugin, type EncrePluginOptions } from "vite-peisar-encre";
import { createHighlighter } from "shiki";

// shiki setup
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

// Encre CSS plugin options
const encrePluginOptions: EncrePluginOptions = {
  encreConfig: {
    theme: {
      darkMode: ".dark",
    },
  },
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    peisarPlugin({ peisarPlugins: [syntaxHighlighter(shiki_hl, true)] }),
    encreCssPlugin(encrePluginOptions),
  ],
});
