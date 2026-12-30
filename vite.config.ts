import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { peisarPlugin } from "vite-plugin-peisar";
import { syntaxHighlighter } from "@peisar/syntax-highlighter";

import hljs from "highlight.js/lib/core";
import bash from "highlight.js/lib/languages/bash";
import typescript from "highlight.js/lib/languages/typescript";
import xml from "highlight.js/lib/languages/xml";
import markdown from "highlight.js/lib/languages/markdown";

// Register core languages
hljs.registerLanguage("bash", bash);
hljs.registerLanguage("typescript", typescript);
hljs.registerLanguage("xml", xml); // Required for TSX/JSX tags
hljs.registerLanguage("markdown", markdown);

const extToLang = {
  sh: "bash",
  ts: "typescript",
  tsx: "typescript",
  md: "markdown",
};

function hljs_hl(code: string, lang: any) {
  const lan = extToLang[lang as keyof typeof extToLang];
  return hljs.highlight(code, { language: lan }).value;
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    peisarPlugin({ peisarPlugins: [syntaxHighlighter(hljs_hl)] }),
  ],
});
