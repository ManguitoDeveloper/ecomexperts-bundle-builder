import type { Metadata } from "next";
import localFont from "next/font/local";
import { I18nProvider } from "@lib/i18n/I18nProvider";
import { QueryProvider } from "@shared/providers/QueryProvider";
import "./globals.css";

const gilroy = localFont({
  src: [
    {
      path: "./fonts/Gilroy-Light.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/Gilroy-ExtraBold.otf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-gilroy",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Wyze Home Security Bundle Builder",
  description:
    "Customize your Wyze Home Security bundle with smart cameras, monitoring plans, sensors, and accessories.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={gilroy.variable}>
      <body>
        <QueryProvider>
          <I18nProvider>{children}</I18nProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
