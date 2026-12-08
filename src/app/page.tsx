
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  BookOpen,
  BookMarked,
  Library,
} from "lucide-react";
import OAuthFeedback from "@/components/Shared/OAuthFeedback";
import HomeCollections from "@/components/Shared/HomeCollections";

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

      <HomeCollections />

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
