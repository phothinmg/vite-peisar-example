import type { Plugin, ViteDevServer } from "vite";
import { EncreCompiler, type EncreConfig } from "peisar-encre";

const VIRTUAL_ID = "virtual:encre.css";
const RESOLVED_VIRTUAL_ID = "\0" + VIRTUAL_ID;
// Build loads can happen before all source files are transformed, so CSS is
// compiled later and this marker is replaced in the final CSS asset.
const BUILD_CSS_PLACEHOLDER = ":root{--vite-peisar-encre-css-placeholder:1}";

/** Configuration for collecting source markup and generating Encre CSS. */
export type EncrePluginOptions = {
  /** Encre compiler settings; unspecified fields use the plugin defaults. */
  encreConfig?: EncreConfig;
  /** Minify the generated stylesheet (defaults to false). */
  minify?: boolean;
  /** Files to scan; defaults to HTML, JSX, TSX, Vue, Svelte, and Markdown. */
  include?: RegExp;
};

/** Compile collected HTML-like sources into a CSS string. */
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

/**
 * Collect source markup and expose generated styles through `virtual:encre.css`.
 * Dev recompile the virtual module on updates; builds replace a placeholder
 * after all bundled source files have been collected.
 */
export function encreCssPlugin(options?: EncrePluginOptions): Plugin {
  const filter = options?.include ?? /\.(html|jsx|tsx|vue|svelte|md)$/;
  // Keep the latest source per file so edits replace, rather than duplicate, it.
  const htmlCache = new Map<string, string>();
  let server: ViteDevServer | undefined;
  // Invalidate the virtual stylesheet so Vite reloads it with the updated cache.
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
      };
    },
    configureServer(_server) {
      server = _server;
    },

    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_VIRTUAL_ID;
    },
    async load(id) {
      if (id === RESOLVED_VIRTUAL_ID) {
        // Defer build compilation until generateBundle has seen every source.
        if (!server) return BUILD_CSS_PLACEHOLDER;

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

      // The virtual CSS is already bundled with other styles; replace only its
      // marker to preserve the rest of the generated CSS asset.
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
        throw new Error(
          "Could not find the Encre CSS placeholder in the build output.",
        );
      }
    },
    // Include the HTML entry point as a source of utility classes.
    transformIndexHtml(html) {
      if (htmlCache.get("index.html") !== html) {
        htmlCache.set("index.html", html);
        invalidateVirtualCss();
      }
      return html;
    },
    // Scan matching modules without changing the code Vite will bundle.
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
    // Remove deleted files from the cache so their classes disappear as well.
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
