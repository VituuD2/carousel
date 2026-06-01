import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Carousel Preview Studio",
  description: "Internal Instagram-style carousel preview studio."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
