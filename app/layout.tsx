import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UniPilot — Your next chapter, intelligently guided",
  description: "Your university, skills, and career in one intelligent platform.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
