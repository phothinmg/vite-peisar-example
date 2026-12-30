import type { Plugin, ViteDevServer } from "vite";
import { EncreCompiler, type EncreConfig } from "peisar-encre";

const VIRTUAL_ID = "virtual:encre.css";
const RESOLVED_VIRTUAL_ID = "\0" + VIRTUAL_ID;
const BUILD_CSS_PLACEHOLDER =
  ":root{--vite-peisar-encre-css-placeholder:1}";

export type EncrePluginOptions = {
  encreConfig?: EncreConfig;
  minify?: boolean;
  include?: RegExp;
};

async function parseEncreCss(
  input: string[],
  opts?: EncrePluginOptions,
): Promise<string> {
  const encreConfig: EncreConfig = {
    safeList: opts?.encreConfig?.safeList ?? [],
    preFlight: opts?.encreConfig?.preFlight ?? { type: "Full" },
    plugins: opts?.encreConfig?.plugins ?? { typography: true },
    extras: opts?.encreConfig?.extras ?? [],
    layers: opts?.encreConfig?.layers ?? [],
    maxShortcutDepth: opts?.encreConfig?.maxShortcutDepth ?? 5,
    shortcuts: opts?.encreConfig?.shortcuts ?? [],
    theme: opts?.encreConfig?.theme ?? { darkMode: ".dark" },
  };
  const minify = opts?.minify ?? false;
  const encre = new EncreCompiler(encreConfig);
  let compiledCss = await encre.generateCss(input, { minify });
  return compiledCss.css;
}

export function encreCssPlugin(options?: EncrePluginOptions): Plugin {
  const filter = options?.include ?? /\.(html|jsx|tsx|vue|svelte|md)$/;
  // Store HTML strings mapped by file ID so edits replace old strings cleanly
  const htmlCache = new Map<string, string>();
  let server: ViteDevServer | undefined;
  // Helper for vite `load()`
  const invalidateVirtualCss = () => {
    if (!server) return;
    const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_ID);
    if (mod) {
      server.moduleGraph.invalidateModule(mod);
      server.ws.send({
        type: "update",
        updates: [
          {
            type: "css-update",
            path: "/" + VIRTUAL_ID,
            acceptedPath: "/" + VIRTUAL_ID,
            timestamp: Date.now(),
          },
        ],
      });
    }
  };

  const isolationHeaders = {
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Embedder-Policy": "require-corp",
  };

  return {
    name: "vite-peisar-encre",
    config() {
      return {
        optimizeDeps: {
          exclude: ["peisar-encre"],
        },
        ssr: {
          external: ["peisar-encre"],
        },
        server: {
          headers: isolationHeaders,
        },
      };
    },
    configurePreviewServer(server) {
      server.middlewares.use((_req, res, next) => {
        res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
        res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
        next();
      });
    },
    configureServer(_server) {
      server = _server;
    },

    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_VIRTUAL_ID;
    },
    async load(id) {
      if (id === RESOLVED_VIRTUAL_ID) {
        if (!server) return BUILD_CSS_PLACEHOLDER;

        // Convert Map values into the string[] your parser expects
        const htmlArray = Array.from(htmlCache.values());
        const generatedCss = await parseEncreCss(htmlArray, options);
        return generatedCss;
      }
    },
    async generateBundle(_outputOptions, bundle) {
      if (server) return;

      const generatedCss = await parseEncreCss(
        Array.from(htmlCache.values()),
        options,
      );
      let replaced = false;

      for (const output of Object.values(bundle)) {
        if (output.type !== "asset") continue;

        const source =
          typeof output.source === "string"
            ? output.source
            : new TextDecoder().decode(output.source);
        if (!source.includes(BUILD_CSS_PLACEHOLDER)) continue;

        output.source = source.replace(BUILD_CSS_PLACEHOLDER, generatedCss);
        replaced = true;
      }

      if (!replaced) {
        throw new Error("Could not find the Encre CSS placeholder in the build output.");
      }
    },
    // 1. Capture Vite's entry index.html
    transformIndexHtml(html) {
      if (htmlCache.get("index.html") !== html) {
        htmlCache.set("index.html", html);
        invalidateVirtualCss();
      }
      return html;
    },
    // 2. Capture components, templates, or markdown files
    transform(code, id) {
      const [cleanId] = id.split("?");
      if (!filter.test(cleanId)) return null;

      if (htmlCache.get(cleanId) !== code) {
        htmlCache.set(cleanId, code);
        invalidateVirtualCss();
      }

      // Return null because we only read the code; we don't modify the JS/HTML
      return null;
    },
    // 3. Clean up cache if a file is deleted
    handleHotUpdate({ file }) {
      if (htmlCache.has(file)) {
        // Note: transform() will re-run automatically if the file still exists;
        // if deleted, remove it from cache and regenerate CSS.
        import("node:fs").then((fs) => {
          if (!fs.existsSync(file)) {
            htmlCache.delete(file);
            invalidateVirtualCss();
          }
        });
      }
    },
  };
}
