import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FinSphere AI",
  description: "Personal finance super-app MVP",
  icons: "/aplogfi.png"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Geist:wght@100..900&family=Inter:wght@100..900&family=Plus+Jakarta+Sans:wght@400..800&display=swap"
          rel="stylesheet"
        />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        {children}
         <script src="https://cdn.botpress.cloud/webchat/v3.6/inject.js"></script>
         <script src="https://files.bpcontent.cloud/2026/06/29/07/20260629071552-AO9LM9N8.js" defer></script>
      </body>
    </html>
  );
}
