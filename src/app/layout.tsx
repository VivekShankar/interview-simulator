import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Interview Simulator",
  description: "AI-powered behavioral, case, and situational interview practice.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-b from-background to-muted/40">
        <header className="border-b bg-background/60 backdrop-blur-sm sticky top-0 z-40">
          <div className="container flex h-14 items-center justify-between">
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <Sparkles className="h-5 w-5 text-primary" />
              <span>Interview Simulator</span>
            </Link>
            <nav className="flex items-center gap-4 text-sm">
              <Link href="/interview" className="text-muted-foreground hover:text-foreground">
                Practice
              </Link>
              <Link href="/history" className="text-muted-foreground hover:text-foreground">
                History
              </Link>
            </nav>
          </div>
        </header>
        <main className="container py-10">{children}</main>
      </body>
    </html>
  );
}
