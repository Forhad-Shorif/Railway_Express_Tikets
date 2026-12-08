import type { Metadata } from "next";
import "./globals.css";

// Root layout — app-wide metadata + HTML shell diye.
export const metadata: Metadata = {
  title: "রেলওয়ে ই-টিকিটিং | Railway E-Ticketing",
  description:
    "ডেমো প্রজেক্ট — বাংলাদেশ রেলওয়ে অনুপ্রাণিত ই-টিকিটিং সিস্টেম (অফিসিয়াল নয়)।",
};

// RootLayout shob page ke wrap kore; lang="bn" Bengali-first UI-r jonno.
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
