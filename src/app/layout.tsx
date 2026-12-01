import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { ServiceWorkerRegistrar } from "@/components/pwa/service-worker-registrar";
import { ar } from "@/i18n/ar";

// Self-hosted font files: nothing is fetched from a third party at runtime.
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "@fontsource/ibm-plex-sans-arabic/700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: ar.app.name, template: `%s · ${ar.app.name}` },
  description: ar.app.description,
  // Installable as an app: the manifest is served from app/manifest.ts.
  appleWebApp: { capable: true, statusBarStyle: "default", title: ar.app.name },
  icons: { apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1b1b1a" },
  ],
};

const RootLayout = ({ children }: { children: ReactNode }) => (
  <html lang="ar" dir="rtl">
    <body>
      {children}
      <ServiceWorkerRegistrar />
    </body>
  </html>
);

export default RootLayout;
