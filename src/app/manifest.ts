import type { MetadataRoute } from "next";
import { ar } from "@/i18n/ar";

/** Web app manifest — makes Masar installable to the home screen on both
 * Android and iOS, running full-screen like a native app. */
const manifest = (): MetadataRoute.Manifest => ({
  name: ar.app.name,
  short_name: ar.app.name,
  description: ar.app.description,
  start_url: "/",
  scope: "/",
  display: "standalone",
  background_color: "#f4f3ef",
  theme_color: "#2459d6",
  lang: "ar",
  dir: "rtl",
  icons: [
    { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
});

export default manifest;
