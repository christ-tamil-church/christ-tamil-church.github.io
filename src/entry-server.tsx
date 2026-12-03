// Build-time entry used by scripts/prerender.mjs to write static HTML for each
// route, so search engines and link previews see real content and metadata.
// src/main.tsx hydrates that HTML, so the first browser render must match it.
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import App from "./App";
import { trailingSlash } from "./seo";

export function render(url: string) {
  return renderToString(
    <StrictMode>
      <StaticRouter location={trailingSlash(url)}>
        <App />
      </StaticRouter>
    </StrictMode>
  );
}

export {
  absoluteUrl,
  canonicalUrl,
  getPageMeta,
  legacyRedirects,
  notFoundMeta,
  pageMeta,
  shareImage,
  siteName,
  siteUrl,
  structuredData,
  trailingSlash
} from "./seo";
