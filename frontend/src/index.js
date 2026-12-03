import React from "react";
import ReactDOM from "react-dom/client";
import "@/index.css";
import App from "@/App";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

// Enregistrement du Service Worker (réseau d'abord pour les pages, cache versionné pour les assets)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/service-worker.js')
      .catch((error) => {
        // Hôte local (file://, non HTTPS) ou panne : silencieux, l'application continue sans SW
        console.warn('Service worker registration skipped:', error?.message || error);
      });
  });
}
