import { Link as RouterLink, NavLink as RouterNavLink, type LinkProps, type NavLinkProps } from "react-router-dom";
import { trailingSlash } from "../seo";

// Use these instead of react-router's own Link/NavLink. GitHub Pages serves
// each page at "/visit/" and 301-redirects "/visit", so internal links point
// straight at the canonical URL rather than through a redirect.
function canonicalTo(to: LinkProps["to"]) {
  return typeof to === "string" ? trailingSlash(to) : to;
}

export function Link({ to, ...props }: LinkProps) {
  return <RouterLink to={canonicalTo(to)} {...props} />;
}

export function NavLink({ to, ...props }: NavLinkProps) {
  return <RouterNavLink to={canonicalTo(to)} {...props} />;
}
