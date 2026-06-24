import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SecurePass — Free Password Generator Tool",
  description:
    "Generate strong, secure passwords instantly. Customize length, characters, and more. Free online password generator with strength meter, passphrase mode, and copy-to-clipboard.",
  keywords: [
    "password generator",
    "strong password",
    "secure password",
    "random password",
    "free tool",
    "passphrase generator",
  ],
  authors: [{ name: "Lakshmichaitanya Kaduru" }],
  openGraph: {
    title: "SecurePass — Free Password Generator",
    description:
      "Generate strong, secure passwords instantly. Free, open-source, and works offline.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
