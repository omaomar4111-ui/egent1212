import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/providers/providers";
import { Sidebar, TopBar } from "@/components/layout/sidebar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "2D Marketing Agency OS - AI-Powered Sales Operating System",
  description:
    "Enterprise AI-first Sales Operating System powered by 50 intelligent agents. Automate lead generation, outreach, closing, and analytics with our 2D Marketing Agency platform.",
  keywords: [
    "AI sales platform",
    "marketing agency OS",
    "sales automation",
    "AI agents",
    "lead generation",
    "CRM",
    "2D Marketing",
  ],
  openGraph: {
    title: "2D Marketing Agency OS",
    description:
      "Transform your sales engine with 50 autonomous AI agents. Zero API cost with hybrid local + cloud execution.",
    type: "website",
    siteName: "2D Marketing Agency OS",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full bg-[#000000]">
        <Providers>
          <Sidebar />
          <div className="flex min-h-screen flex-col">
            <TopBar />
            <main className="flex-1">{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
