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
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "https://sofia.vercel.app"),
  title: {
    default: "Sofia — 한국어·러시아어 화상 회화",
    template: "%s | Sofia",
  },
  description:
    "소규모 그룹 & 1:1 맞춤 한국어·러시아어 실시간 화상 회화. 원클릭 강의실 입장, 달력 스케줄러, TOPIK 준비.",
  keywords: ["한국어", "러시아어", "화상 수업", "TOPIK", "корейский язык", "онлайн урок"],
  authors: [{ name: "Sofia" }],
  openGraph: {
    type:        "website",
    locale:      "ko_KR",
    url:         process.env.NEXT_PUBLIC_APP_URL ?? "https://sofia.vercel.app",
    siteName:    "Sofia",
    title:       "Sofia — 한국어·러시아어 화상 회화",
    description: "소규모 그룹 & 1:1 맞춤 한국어·러시아어 실시간 화상 회화.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Sofia" }],
  },
  twitter: {
    card:        "summary_large_image",
    title:       "Sofia — 한국어·러시아어 화상 회화",
    description: "소규모 그룹 & 1:1 맞춤 한국어·러시아어 실시간 화상 회화.",
    images:      ["/og-image.png"],
  },
  manifest: "/sofia.webmanifest",
  icons: {
    icon: [{ url: "/favicon.ico", type: "image/x-icon" }],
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
