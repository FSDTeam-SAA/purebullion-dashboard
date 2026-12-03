import type { Metadata } from "next";
import "./globals.css";
import MainProviders from "@/Providers/MainProviders";

export const metadata: Metadata = {
  title: "Pure Bullion Dashboard",
  description: "Pure Bullion - Information Creates Opportunity",
  icons: {
    icon: "/logo.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className="font-sans h-full antialiased"
    >
      <body className="min-h-full flex flex-col font-sans">
        <MainProviders>{children}</MainProviders>
      </body>
    </html>
  );
}
