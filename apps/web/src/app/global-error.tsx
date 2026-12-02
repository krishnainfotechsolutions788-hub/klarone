"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global application error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-[#07090e] font-sans text-slate-100 antialiased selection:bg-[#d6f088] selection:text-slate-950">
        {/* Self-contained static header — no context providers required */}
        <header className="w-full border-b border-emerald-900/50 bg-[#0b241b] text-white">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
            <Link
              href="/"
              className="font-serif text-2xl font-normal tracking-tight text-white hover:opacity-90 sm:text-3xl"
            >
              klarone
            </Link>
            <nav className="flex items-center gap-5 text-sm font-medium text-emerald-100/90">
              <Link href="/laptops" className="hover:text-white transition-colors">
                Laptops
              </Link>
              <Link href="/select" className="hover:text-white transition-colors">
                AI Advisor
              </Link>
              <Link href="/support" className="hover:text-white transition-colors">
                Support
              </Link>
            </nav>
          </div>
        </header>

        <main className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-3.5 py-1 text-xs font-medium text-rose-400 backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
            System Notice
          </div>

          <h1 className="mt-6 font-serif text-3xl font-normal tracking-tight text-white sm:text-5xl">
            Something went unexpectedly wrong
          </h1>

          <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-400 sm:text-base">
            Our systems encountered a temporary issue while processing this view. You can try refreshing the action, or return to our verified laptop catalog.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex h-11 items-center justify-center rounded-full bg-[#d6f088] px-6 text-sm font-semibold text-slate-950 transition hover:bg-[#c8e573] active:scale-95"
            >
              Try Again
            </button>
            <Link
              href="/laptops"
              className="inline-flex h-11 items-center justify-center rounded-full border border-slate-700 bg-slate-800/80 px-6 text-sm font-medium text-slate-200 transition hover:bg-slate-700 hover:text-white"
            >
              Explore Verified Laptops
            </Link>
            <Link
              href="/support"
              className="inline-flex h-11 items-center justify-center rounded-full border border-slate-700/80 px-6 text-sm font-medium text-slate-300 transition hover:border-slate-500 hover:text-white"
            >
              Contact Support
            </Link>
          </div>
        </main>

        {/* Self-contained static footer */}
        <footer className="border-t border-white/10 bg-[#0b281d] py-8 text-center text-xs text-stone-300">
          <p>
            © {new Date().getFullYear()} Klarone (Krishna Infotech Solution) · Kolkata ·{" "}
            <a href="tel:+919060557296" className="underline underline-offset-2 hover:text-white">
              +91 90605 57296
            </a>
          </p>
        </footer>
      </body>
    </html>
  );
}
