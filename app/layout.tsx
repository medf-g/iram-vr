import type React from "react";
import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Cairo } from "next/font/google";
import { AppWrapper } from "@/components/app-wrapper";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Made with App Studio",
  description: "IRAM VR — immersive exploration of the lost city of Iram of the Pillars",
    generator: 'v0.app'
};

export const viewport: Viewport = {
  themeColor: "#1a1730",
  userScalable: false,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${GeistSans.variable} ${GeistMono.variable} dark bg-background`}>
      <body className="bg-background text-foreground">
        <AppWrapper>{children}</AppWrapper>
      </body>
    </html>
  );
}
