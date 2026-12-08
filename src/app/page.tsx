
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  BookOpen,
  BookMarked,
  Library,
  Search,
} from "lucide-react";
import OAuthFeedback from "@/components/Shared/OAuthFeedback";

const categories = [
  "Fiction",
  "Science",
  "Technology",
  "History",
  "Biography",
  "Education",
];

const features = [
  {
    icon: BookOpen,
    title: "Explore Books",
    description: "Browse a collection of books across different categories.",
  },
  {
    icon: BookMarked,
    title: "Borrow Easily",
    description: "Find your favourite book and borrow it with ease.",
  },
  {
    icon: Library,
    title: "Your Library",
    description: "Keep track of your borrowed and returned books.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#faf9f6] text-gray-900">
      <Suspense fallback={null}>
        <OAuthFeedback />
      </Suspense>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-6 py-20 md:py-28">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div>
            <span className="mb-5 inline-block rounded-full bg-amber-100 px-4 py-2 text-sm font-medium text-amber-800">
              Welcome to BookNook
            </span>

            <h1 className="max-w-xl text-4xl leading-tight font-bold tracking-tight md:text-6xl">
              Find your next
              <span className="text-amber-700"> favourite book.</span>
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-8 text-gray-600">
              Discover new stories, explore different subjects, and enjoy
              reading. Your next great read is waiting for you.
            </p>

            <form
              action="/books"
              method="GET"
              className="mt-8 flex max-w-lg items-center gap-2 rounded-xl border border-gray-200 bg-white p-2 shadow-sm"
            >
              <Search className="ml-2 h-5 w-5 shrink-0 text-gray-400" />

              <input
                type="search"
                name="q"
                placeholder="Search books by title or author..."
                className="min-w-0 flex-1 bg-transparent px-2 py-3 text-sm outline-none"
              />

              <button
                type="submit"
                className="rounded-lg bg-amber-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-amber-800"
              >
                Search
              </button>
            </form>

            <div className="mt-7 flex flex-wrap gap-4">
              <Link
                href="/books"
                className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-6 py-3 font-medium text-white transition hover:bg-gray-700"
              >
                Browse Books
                <ArrowRight size={18} />
              </Link>

              <Link
                href="/register"
                className="rounded-lg border border-gray-300 px-6 py-3 font-medium transition hover:bg-white"
              >
                Join BookNook
              </Link>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="relative flex h-[350px] w-full max-w-md items-center justify-center rounded-3xl bg-[#eee7dc] p-8 md:h-[440px]">
              <div className="absolute left-8 top-10 h-32 w-24 rotate-[-12deg] rounded-lg bg-[#a56c45] shadow-xl" />
              <div className="absolute right-12 top-16 h-40 w-28 rotate-[10deg] rounded-lg bg-[#536b57] shadow-xl" />

              <div className="relative z-10 flex h-64 w-48 -rotate-3 flex-col justify-between rounded-r-xl bg-[#293e35] p-6 text-white shadow-2xl md:h-72 md:w-52">
                <div>
                  <p className="text-xs tracking-[0.3em] text-amber-200">
                    THE ART OF
                  </p>
                  <h2 className="mt-4 text-3xl font-bold leading-tight">
                    Reading
                  </h2>
                </div>
                <BookOpen size={38} className="text-amber-200" />
                <p className="text-xs tracking-widest text-amber-100">
                  EVERY BOOK OPENS A NEW WORLD
                </p>
              </div>

              <span className="absolute bottom-8 right-8 rounded-full bg-white px-4 py-2 text-sm font-medium shadow">
                Discover. Read. Repeat.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="border-y border-gray-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-8">
            <p className="text-sm font-semibold tracking-widest text-amber-700 uppercase">
              Explore collections
            </p>
            <h2 className="mt-2 text-3xl font-bold">Browse by Category</h2>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((category) => (
              <Link
                key={category}
                href={`/books?category=${encodeURIComponent(category)}`}
                className="rounded-xl border border-gray-200 p-5 text-center font-medium transition hover:border-amber-600 hover:bg-amber-50"
              >
                {category}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12 text-center">
          <p className="text-sm font-semibold tracking-widest text-amber-700 uppercase">
            Your reading companion
          </p>
          <h2 className="mt-2 text-3xl font-bold">
            A Better Way to Enjoy Books
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="rounded-2xl border border-gray-200 bg-white p-8 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mb-5 inline-flex rounded-xl bg-amber-100 p-4 text-amber-800">
                  <Icon size={28} />
                </div>

                <h3 className="text-xl font-semibold">
                  {feature.title}
                </h3>

                <p className="mt-3 leading-7 text-gray-600">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-6 pb-20">
        <div className="rounded-3xl bg-[#293e35] px-8 py-14 text-center text-white md:px-16">
          <h2 className="text-3xl font-bold md:text-4xl">
            Your next chapter starts here.
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-gray-200">
            Join BookNook and start exploring a world of books today.
          </p>

          <Link
            href="/books"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-amber-200 px-6 py-3 font-semibold text-gray-900 transition hover:bg-amber-100"
          >
            Explore the Library
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}
