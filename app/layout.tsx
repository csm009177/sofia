import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";
import ThemeInit from "@/components/darkMode/ThemeInit";
import FloatingNav from "@/components/header/FloatingNav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#294923",
};

export const metadata: Metadata = {
  title: "Sofia - World Best Teacher",
  description: "World Best Teacher",
  // manifest: "/sofia.webmanifest",
  icons: {
    icon: [
      // { url: "/sofia.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", type: "image/x-icon" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <ThemeInit />
      </head>
      <body className="min-h-full flex flex-col">
        <AuthProvider>
          {children}
          <FloatingNav />
        </AuthProvider>
      </body>
    </html>
  );
}
