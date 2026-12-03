// The browser reuses each prerendered page (src/main.tsx). If the first browser
// render differs from that HTML, React throws the page away and downloads its
// lazy images, or leaves wrong attributes in place, so any mismatch fails here.
import { act, StrictMode } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../src/App";
import { pageMeta, render, trailingSlash } from "../../src/entry-server";
import { mockMatchMedia } from "./setup";

let root: Root | undefined;
let container: HTMLElement | undefined;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
});

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
  root = container = undefined;
  vi.restoreAllMocks();
  window.history.replaceState(null, "", "/");
});

/** Hydrates the server HTML for `url` and returns every complaint React made. */
async function hydrate(url: string) {
  const complaints: string[] = [];
  vi.spyOn(console, "error").mockImplementation((...args) => complaints.push(args.join(" ")));
  const pageContainer = document.createElement("div");
  container = pageContainer;
  // The build server has no visitor preferences to read.
  const visitorMatchMedia = window.matchMedia;
  mockMatchMedia();
  container.innerHTML = render(url.split("#")[0]);
  window.matchMedia = visitorMatchMedia;
  document.body.append(container);
  const firstImage = container.querySelector("img");
  window.history.replaceState(null, "", url);

  await act(async () => {
    root = hydrateRoot(
      pageContainer,
      <StrictMode>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </StrictMode>,
      { onRecoverableError: (error) => complaints.push(String(error)) }
    );
  });

  // Same element, not a redrawn copy.
  expect(container.querySelector("img")).toBe(firstImage);
  return complaints;
}

const paths = Object.keys(pageMeta).map((path) => trailingSlash(path));

describe("hydration", () => {
  it.each([...paths, "/visit/#mission", "/visit/#beliefs", "/connect/#fellowship-hour", "/events/#featured"])(
    "reuses the prerendered %s",
    async (url) => {
      expect(await hydrate(url)).toEqual([]);
    }
  );

  it.each(paths)("reuses the prerendered %s with reduced motion", async (url) => {
    mockMatchMedia((query) => query.includes("reduced-motion"));
    expect(await hydrate(url)).toEqual([]);
  });

  it.each(paths)("reuses the prerendered %s in an in-app browser", async (url) => {
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue(
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile Instagram 300.0"
    );
    expect(await hydrate(url)).toEqual([]);
  });

  it("switches the homepage to the stacked layout after hydrating with reduced motion", async () => {
    mockMatchMedia((query) => query.includes("reduced-motion"));
    await hydrate("/");
    const section = container!.querySelector('[aria-label="Our life together"]')!;
    expect(section.className).toMatch(/flat/);
    expect(section.querySelectorAll("[inert]")).toHaveLength(0);
  });

  it("adds the Sunday bar and the hash highlight after hydrating", async () => {
    await hydrate("/");
    expect(document.querySelectorAll("body > .ctc-sunday-fab")).toHaveLength(1);
    act(() => root!.unmount());
    container!.remove();

    await hydrate("/visit/#mission");
    expect(container!.querySelector('.nav-dropdown-menu a[href="/visit/#mission"]')).toHaveClass("active");
  });
});
