import type { Metadata } from "next";
import "./globals.css";
import SiteNav from "@/components/site-nav";

export const metadata: Metadata = {
  title: "German Learning Hub",
  description: "Trung tâm học tiếng Đức cá nhân — Hören, Lesen, Sprechen, Schreiben, Wortschatz, Grammatik.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-neutral-50 text-neutral-900">
        <SiteNav />
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6">{children}</main>
        <footer className="text-center text-xs text-neutral-400 py-6">
          German Learning Hub — dữ liệu học tập cá nhân, lưu trên Supabase.
        </footer>
      </body>
    </html>
  );
}
