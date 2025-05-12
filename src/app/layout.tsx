import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import ErrorBoundary from "@/components/ErrorBoundary";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/next";
const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Daiet - Sağlıklı Yaşam Rehberi",
  description: "Sağlıklı beslenme ve yaşam tarzı için kişisel rehberiniz",
  icons: {
    icon: [
      { url: "/logo-notext.webp", type: "image/webp" },
      { url: "/favicon.ico" },
    ],
    apple: [
      { url: "/apple-touch-icon.png" },
      { url: "/apple-touch-icon-precomposed.png" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body className={inter.className}>
        <ErrorBoundary>
          {children}
          <Toaster position="bottom-center" richColors closeButton />
        </ErrorBoundary>
        <Analytics />
      </body>
    </html>
  );
}
