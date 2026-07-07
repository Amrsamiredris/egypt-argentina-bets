import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Egypt vs Argentina — World Cup 2026 Bet Ledger",
  description:
    "Friendly wager ledger for Egypt vs Argentina — FIFA World Cup 2026. Amr Samir Platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
