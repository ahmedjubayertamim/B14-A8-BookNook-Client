import Link from "next/link";
import { BookOpen } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-[#faf9f6] px-6 py-16">
      <div className="max-w-lg text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
          <BookOpen size={32} />
        </div>
        <p className="mt-6 text-sm font-bold uppercase tracking-[0.2em] text-amber-800">
          404 · Page not found
        </p>
        <h1 className="mt-3 text-3xl font-bold text-gray-900">
          This page isn&apos;t on our shelf.
        </h1>
        <p className="mt-3 leading-7 text-gray-600">
          The page may have moved, or the address may be incorrect.
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex rounded-lg bg-amber-700 px-6 py-3 font-semibold text-white transition hover:bg-amber-800"
        >
          Back to Home
        </Link>
      </div>
    </main>
  );
}
