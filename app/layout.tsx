import type { Metadata } from "next";
import "./globals.css";
import "./readability.css";
import "./responsive.css";

export const metadata: Metadata = {
  title: "Wellnest — Willow Creek Clinic",
  description:
    "Manage clinic appointments and request a patient visit with Willow Creek Clinic.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
