import type { Metadata } from "next";
import "./globals.css";
import { Geist, Inter, Source_Code_Pro } from "next/font/google";
import { ToastContainer } from "react-toastify";
import { cn } from "@/lib/utils";
import { SignOutProvider } from "@/components/Authentication/Sign-Out";

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

// Figma (World Railway) er typography — Inter (headline/title/body/label)
// ar Source Code Pro (mono). globals.css er @theme ei variable gula refer kore.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const sourceCodePro = Source_Code_Pro({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-source-code-pro",
});

// Material Symbols — Figma markup `material-symbols-outlined` ligature use kore,
// tai font ta global-e load korte hobe (naye icon library lagbe na).
const MATERIAL_SYMBOLS_HREF =
  "https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block";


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
    <html
      lang="bn"
      suppressHydrationWarning
      className={cn(
        "font-sans",
        geist.variable,
        inter.variable,
        sourceCodePro.variable,
      )}
    >
      {/* Dark theme e body background Figma token — na dile navbar-er pashe
          white strip theke jay ar dark surface er sathe mesh kore na. */}
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased dark:bg-dark-background dark:text-dark-on-background">
        {/* Material Symbols stylesheet — React 19 eta head-e hoist kore. */}
        <link rel="stylesheet" href={MATERIAL_SYMBOLS_HREF} />
        {/* Theme persist — reload e dark class na hore jay (ThemeToggle same
            "theme" key use kore; auth page e ThemeToggle nei tai ei script
            dark theme ke auth page te maintain kore). try/catch: localStorage
            blocked hole crash hobe na. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
          try {
            var t = localStorage.getItem("theme");
            if (t === "dark") document.documentElement.classList.add("dark");
            else document.documentElement.classList.remove("dark");
          } catch (e) {}
        `,
          }}
        />
        <SignOutProvider>
          {children}
          {/* App-wide toast host — lib/utils/toast er showToast(.error/.success)
              ekhanei render hoy (auth + dashboard sob page-e). */}
          <ToastContainer />
        </SignOutProvider>
      </body>
    </html>
  );
}
