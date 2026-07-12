import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "CyberOps — Cybersecurity Learning & Virtual Labs",
  description:
    "Learn cybersecurity by doing. Adaptive lessons plus fully virtual, sandboxed labs where you practice ethical security testing safely — no real targets, ever.",
  keywords: ["cybersecurity training", "ethical hacking", "virtual labs", "CTF", "security education", "sandbox labs"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
