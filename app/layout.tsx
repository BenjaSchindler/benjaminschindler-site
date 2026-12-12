import type { Metadata } from "next";
import { JetBrains_Mono, DM_Sans, DM_Serif_Display } from "next/font/google";
import "./globals.css";
import { ViewModeProvider } from "@/lib/ViewMode";
import { LanguageProvider } from "@/lib/Language";

const jetbrains = JetBrains_Mono({
  variable: "--font-mono-jb",
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

const dmSerif = DM_Serif_Display({
  variable: "--font-dm-serif",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const title = "Benjamín Schindler · Senior AI Engineer at Itaú";
const description =
  "I build secure multi-agent systems at Itaú and study how language models store and transfer facts. Research, projects and experience in Santiago, Chile.";

export const metadata: Metadata = {
  title,
  description,
  metadataBase: new URL("https://benjaminschindler.vercel.app"),
  openGraph: { title, description, type: "website", locale: "en_US", alternateLocale: "es_CL" },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${jetbrains.variable} ${dmSans.variable} ${dmSerif.variable} h-full antialiased`}
    >
      <head>
        <style
          dangerouslySetInnerHTML={{
            __html:
              "::view-transition-old(root),::view-transition-new(root){animation-duration:380ms;animation-timing-function:cubic-bezier(.4,0,.2,1)}@media (prefers-reduced-motion:reduce){::view-transition-old(root),::view-transition-new(root){animation-duration:1ms}}",
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)]">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-[var(--accent)] focus:text-background focus:px-3 focus:py-1.5 focus:rounded"
        >
          Skip to content
        </a>
        <LanguageProvider>
          <ViewModeProvider>{children}</ViewModeProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
