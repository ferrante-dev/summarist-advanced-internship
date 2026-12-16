import type { Metadata } from "next";

import { AppProvider } from "@/components/AppProvider";

import "./globals.css";

export const metadata: Metadata = {
  title: "Summarist",
  description: "Gain more knowledge in less time.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
