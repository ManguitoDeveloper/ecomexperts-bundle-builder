import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { I18nProvider } from "@lib/i18n/I18nProvider";
import { QueryProvider } from "@shared/providers/QueryProvider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Wyze Home Security Bundle Builder",
  description:
    "Customize your Wyze Home Security bundle with smart cameras, monitoring plans, sensors, and accessories.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <QueryProvider>
          <I18nProvider>{children}</I18nProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
