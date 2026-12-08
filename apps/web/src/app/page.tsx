// Home page — A1 placeholder: project name + search panel stub (real search A6 te).
export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-4 py-12">
      <section className="w-full rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-medium uppercase tracking-wide text-slate-500">
          Demo Project — অফিসিয়াল রেলওয়ে সেবা নয়
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
          বাংলাদেশ রেলওয়ে ই-টিকিটিং
        </h1>
        <p className="mt-2 text-slate-600">
          ট্রেন খুঁজুন, আসন দেখুন, টিকিট বুক করুন — সহজ ও দ্রুত।
        </p>

        {/* Search panel placeholder — A6 phase e real form ashbe */}
        <div
          className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-slate-500"
          aria-disabled="true"
        >
          ট্রেন সার্চ প্যানেল আসছে…
        </div>
      </section>
    </main>
  );
}
