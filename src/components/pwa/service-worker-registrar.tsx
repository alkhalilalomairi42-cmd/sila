"use client";

import { useEffect } from "react";

/** Registers the service worker so the browser offers "install to home screen". */
export const ServiceWorkerRegistrar = () => {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Registration is a progressive enhancement; the app works without it.
      });
    }
  }, []);

  return null;
};
