import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/supabase";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PrepWise AI - Smart Study Planner",
  description: "AI-powered study planner for students to generate personalized study schedules.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans text-zinc-100 bg-[#09090b]">
        {/* Glowing Background Blobs */}
        <div className="glowing-bg">
          <div className="glowing-blob blob-1"></div>
          <div className="glowing-blob blob-2"></div>
          <div className="glowing-blob blob-3"></div>
        </div>

        {/* Global Navigation Header */}
        <header className="sticky top-0 z-50 glass border-b border-white/5 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform duration-300">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-5 h-5 text-white animate-pulse"
                >
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
              </div>
              <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
                PrepWise{" "}
                <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  AI
                </span>
              </span>
            </Link>

            {/* Navigation Links */}
            <nav className="flex items-center gap-6">
              <Link
                href="/"
                className="text-sm font-medium text-zinc-400 hover:text-white transition-colors"
              >
                Create Plan
              </Link>
              <Link
                href="/plans"
                className="text-sm font-medium text-zinc-400 hover:text-white transition-colors"
              >
                Saved Plans
              </Link>

              {/* Divider */}
              <div className="h-4 w-px bg-white/10 hidden sm:block"></div>

              {/* Status Badge */}
              <div className="hidden sm:flex items-center gap-2 py-1.5 px-3 rounded-full bg-white/5 border border-white/10 text-xs font-medium relative">
                {isSupabaseConfigured ? (
                  <>
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
                    <span className="h-2 w-2 rounded-full bg-emerald-500 absolute left-3"></span>
                    <span className="text-emerald-400 pl-3">Cloud Sync Active</span>
                  </>
                ) : (
                  <>
                    <span className="h-2 w-2 rounded-full bg-amber-500"></span>
                    <span className="text-amber-400">Local Sandbox Mode</span>
                  </>
                )}
              </div>
            </nav>
          </div>
        </header>

        {/* Main Content Workspace */}
        <main className="flex-1 flex flex-col">{children}</main>

        {/* Footer */}
        <footer className="py-6 border-t border-white/5 bg-black/20 text-center text-xs text-zinc-500">
          <p>
            © {new Date().getFullYear()} PrepWise AI. Built with Next.js,
            Tailwind CSS & Supabase.
          </p>
        </footer>
      </body>
    </html>
  );
}
