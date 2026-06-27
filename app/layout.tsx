import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "UmzugPro", template: "%s | UmzugPro" },
  description: "CRM und Angebotssoftware für Umzugsunternehmen"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="de"><body>{children}</body></html>;
}
