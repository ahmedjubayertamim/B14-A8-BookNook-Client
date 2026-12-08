
"use client";

import {
  Suspense,
  useEffect,
  useState,
} from "react";

import Link from "next/link";
import {
  useRouter,
  useSearchParams,
} from "next/navigation";

import {
  BookOpen,
  Search,
  Filter,
  RefreshCw,
} from "lucide-react";

import { getBooks } from "@/lib/book-api";
import type { Book } from "@/lib/book-api";

const categories = [
  "Fiction",
  "Science",
  "Technology",
  "History",
  "Biography",
  "Education",
];

// ==============================
// BOOKS PAGE CONTENT
// ==============================

function BooksPageContent() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("q") || "";
  const initialCategory = searchParams.get("category") || "";

  return (
    <BooksPageResults
      key={`${initialSearch}\u0000${initialCategory}`}
      initialSearch={initialSearch}
      initialCategory={initialCategory}
    />
  );
}

function BooksPageResults({
  initialSearch,
  initialCategory,
}: {
  initialSearch: string;
  initialCategory: string;
}) {
  const router = useRouter();

  const [books, setBooks] = useState<Book[]>([]);
  const [search, setSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBooks = async (query = "", category = "") => {
    try {
      setLoading(true);
      setError("");
      const response = await getBooks(query, category);
      setBooks(response.data.books);
    } catch (err) {
      setBooks([]);
      setError(
        err instanceof Error ? err.message : "Failed to load books."
      );
    } finally {
      setLoading(false);
    }
  };

  // Read URL parameters
  useEffect(() => {
    let active = true;
    getBooks(initialSearch, initialCategory)
      .then((response) => {
        if (active) setBooks(response.data.books);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setBooks([]);
        setError(
          err instanceof Error ? err.message : "Failed to load books."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialSearch, initialCategory]);

  // Update URL
  const updateURL = (
    query: string,
    category: string
  ) => {
    const params = new URLSearchParams();

    if (query.trim()) {
      params.set("q", query.trim());
    }

    if (category) {
      params.set("category", category);
    }

    const url = params.toString()
      ? `/books?${params.toString()}`
      : "/books";

    router.replace(url, { scroll: false });
  };

  // Search
  const handleSearch = (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    updateURL(search, selectedCategory);
    setLoading(true);
    setError("");
  };

  // Category filter
  const handleCategoryChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const category = e.target.value;

    setSelectedCategory(category);

    updateURL(search, category);
    setLoading(true);
    setError("");
  };

  // Clear filters
  const clearFilters = () => {
    setSearch("");
    setSelectedCategory("");

    router.replace("/books", { scroll: false });
    setLoading(true);
    setError("");
  };

  return (
    <main className="min-h-screen bg-[#faf9f6]">
      <div className="mx-auto max-w-7xl px-6 py-12">

        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-100 p-3 text-amber-800">
              <BookOpen size={28} />
            </div>

            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Book Collection
              </h1>

              <p className="mt-1 text-gray-500">
                Explore and discover your next favourite book.
              </p>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <section className="mb-8 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <form
            onSubmit={handleSearch}
            className="grid gap-4 md:grid-cols-[1fr_240px_auto]"
          >

            {/* Search Input */}
            <div className="relative">
              <Search
                size={20}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="search"
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search by title, author or ISBN..."
                className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-100"
              />
            </div>

            {/* Category */}
            <div className="relative">
              <Filter
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <select
                value={selectedCategory}
                onChange={handleCategoryChange}
                className="w-full appearance-none rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-4 outline-none focus:border-amber-600"
              >
                <option value="">
                  All Categories
                </option>

                {categories.map((category) => (
                  <option
                    key={category}
                    value={category}
                  >
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {/* Buttons */}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={loading}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-amber-700 px-5 py-3 font-medium text-white transition hover:bg-amber-800 disabled:opacity-50"
              >
                <Search size={18} />
                Search
              </button>

              <button
                type="button"
                onClick={clearFilters}
                title="Clear filters"
                className="rounded-lg border border-gray-300 px-4 py-3 text-gray-700 transition hover:bg-gray-100"
              >
                <RefreshCw size={18} />
              </button>
            </div>
          </form>
        </section>

        {/* Results Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {selectedCategory
                ? `${selectedCategory} Books`
                : "All Books"}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {loading
                ? "Loading..."
                : `${books.length} books found`}
            </p>
          </div>

          {(search || selectedCategory) && (
            <button
              onClick={clearFilters}
              className="text-sm font-medium text-amber-700 hover:underline"
            >
              Clear all filters
            </button>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            <p className="font-medium">
              Unable to load books
            </p>

            <p className="mt-1 text-sm">
              {error}
            </p>

            <button
              onClick={() =>
                void loadBooks(
                  search,
                  selectedCategory
                )
              }
              className="mt-3 text-sm font-semibold underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Loading and Books */}
        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <div className="text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-amber-200 border-t-amber-700" />

              <p className="mt-4 text-gray-500">
                Loading books...
              </p>
            </div>
          </div>
        ) : !error && books.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <BookOpen
              size={48}
              className="mx-auto text-gray-300"
            />

            <h3 className="mt-4 text-xl font-semibold text-gray-800">
              No Books Found
            </h3>

            <p className="mt-2 text-gray-500">
              No books match your selected category or search.
            </p>

            <button
              onClick={clearFilters}
              className="mt-6 rounded-lg bg-amber-700 px-6 py-3 font-medium text-white hover:bg-amber-800"
            >
              View All Books
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {books.map((book) => (
              <article
                key={book._id}
                className="group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                {/* Book Cover */}
                <div className="flex h-64 items-center justify-center overflow-hidden bg-gray-100">
                  {book.coverImage ? (
                    <img
                      src={book.coverImage}
                      alt={book.title}
                      className="h-full w-full object-contain p-3"
                    />
                  ) : (
                    <div className="text-center text-gray-400">
                      <BookOpen
                        size={55}
                        className="mx-auto"
                      />

                      <p className="mt-2 text-sm">
                        No Cover Available
                      </p>
                    </div>
                  )}
                </div>

                {/* Book Information */}
                <div className="flex flex-1 flex-col p-5">
                  <span className="w-fit rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                    {book.category}
                  </span>

                  <h3 className="mt-3 line-clamp-2 text-lg font-bold text-gray-900">
                    {book.title}
                  </h3>

                  <p className="mt-2 text-sm text-gray-600">
                    By {book.author}
                  </p>

                  {book.description && (
                    <p className="mt-3 line-clamp-2 text-sm leading-6 text-gray-500">
                      {book.description}
                    </p>
                  )}

                  {/* Availability */}
                  <div className="mt-auto pt-5">
                    <div className="mb-4 flex items-center justify-between border-t border-gray-100 pt-4">
                      <span className="text-sm text-gray-500">
                        Available Copies
                      </span>

                      <span
                        className={`text-sm font-semibold ${
                          book.availableCopies > 0
                            ? "text-green-700"
                            : "text-red-600"
                        }`}
                      >
                        {book.availableCopies} / {book.totalCopies}
                      </span>
                    </div>

                    {/* Details */}
                    <Link
                      href={`/books/${book._id}`}
                      className="block w-full rounded-lg bg-gray-900 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-amber-700"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

// ==============================
// PAGE WITH SUSPENSE
// ==============================

export default function BooksPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#faf9f6] flex items-center justify-center">
          <p className="text-gray-500">
            Loading book collection...
          </p>
        </main>
      }
    >
      <BooksPageContent />
    </Suspense>
  );
}
