import Link from 'next/link';
import { Train, ArrowLeft, Home } from 'lucide-react';

/**
 * What: Renders a responsive 404 Not Found view for missing routes.
 * Why: Prevents dead-end screens and lets users recover cleanly to dashboard or home.
 * How: Uses semantic landmarks, keyboard-focusable links, and Railway E-Ticketing dark UI styling.
 */
export default function NotFound() {
  return (
    <main
      aria-labelledby="not-found-title"
      className="min-h-[70vh] w-full flex items-center justify-center px-4 py-12 bg-[#060d11] text-slate-100"
    >
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0b151b]/90 p-6 sm:p-8 text-center shadow-2xl">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-xl border border-teal-400/20 bg-teal-500/10 text-teal-300">
          <Train className="h-7 w-7" aria-hidden="true" />
        </div>

        <p className="text-xs font-semibold uppercase tracking-widest text-teal-400">
          Error 404
        </p>

        <h1
          id="not-found-title"
          className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-white"
        >
          Route Not Found
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          Ei route ba page-ti khuje pawa jayni. Link-ti expire hoye thakte pare ba url bhul thakte pare.
        </p>

        <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/dashboard/passengers"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-teal-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 focus:ring-offset-[#0b151b]"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Dashboard
          </Link>

          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/30 focus:ring-offset-2 focus:ring-offset-[#0b151b]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}