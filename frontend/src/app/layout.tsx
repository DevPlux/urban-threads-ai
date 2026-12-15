import type { Metadata } from "next";

import { Geist, Geist_Mono } from "next/font/google";

import AppProviders from "@/providers/app-providers";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Urban Threads | Management Portal",
    template: "%s | Urban Threads",
  },

  description:
      "Intelligent business management, inventory control and AI-powered customer communication.",

  applicationName: "Urban Threads",

  robots: {
    index: false,
    follow: false,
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
          suppressHydrationWarning
      >
      <body
          className={`
          ${geistSans.variable}
          ${geistMono.variable}
          min-h-dvh
          bg-background
          font-sans
          text-foreground
          antialiased
        `}
      >
      <AppProviders>
        {children}
      </AppProviders>
      </body>
      </html>
  );
}
