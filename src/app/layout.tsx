import type { Metadata, Viewport } from "next";
import { Manrope, Spectral } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";
import "./auth.css";

const spectral = Spectral({
  variable: "--font-display",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "600", "700"],
});

const manrope = Manrope({
  variable: "--font-body",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://russian-trainer-nine.vercel.app"),
  title: {
    default: "Grammar Lab · Russian Trainer",
    template: "%s · Russian Trainer",
  },
  description:
    "Practice Russian adjective–noun agreement, gender, and case endings. Word sets follow Beginner's Russian (Kudyma, Miller, Kagan).",
  openGraph: {
    title: "Russian Trainer",
    description:
      "Grammar drills for adjective endings, six cases, and genitive quantity phrases.",
    siteName: "Russian Trainer",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Russian Trainer",
    description:
      "Grammar drills for adjective endings, six cases, and genitive quantity phrases.",
  },
  appleWebApp: {
    capable: true,
    title: "Russian Trainer",
    statusBarStyle: "default",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f3f6f8",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${spectral.variable} ${manrope.variable} h-full`}>
      <body className="min-h-full flex flex-col antialiased">
        <a className="skip-link" href="#content">
          Skip to content
        </a>
        <SiteHeader />
        <main id="content" className="flex-1">{children}</main>
        <footer className="site-footer">
          <div className="shell">
            Level 1 is adjective–noun agreement. Live drills also cover six case
            endings and genitive quantities. Level 2 will add accusative and
            dative in context. Word sets follow Beginner&apos;s Russian (Kudyma,
            Miller, Kagan).
          </div>
        </footer>
      </body>
    </html>
  );
}
