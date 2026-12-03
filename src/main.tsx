import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./styles.css";
import "./pages/Home.css";
import "./styles/layout.css";

const root = document.getElementById("root")!;
const app = (
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

// scripts/prerender.mjs stamps each page with the path its HTML was rendered
// for. Keep that HTML only when it is this URL's page; dev (nothing
// prerendered), 404.html and rewritten "/?/path" links render from scratch.
if (root.dataset.prerendered === window.location.pathname) {
  ReactDOM.hydrateRoot(root, app);
} else {
  ReactDOM.createRoot(root).render(app);
}
