
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { getBook, deleteBook, Book } from "@/lib/book-api";

export default function BookDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState("");

  const loadBook = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getBook(id);
      setBook(response.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load book details."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      void loadBook();
    }
  }, [id, loadBook]);

  const handleDelete = async () => {
    if (!book) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${book.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setError("");

      await deleteBook(id);

      router.push("/books");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete book."
      );
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-20 text-center">
        Loading book details...
      </main>
    );
  }

  if (error && !book) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-20">
        <div className="rounded-xl border p-10 text-center">
          <h1 className="text-2xl font-bold">Book Not Found</h1>

          <p className="mt-3 text-gray-500">{error}</p>

          <Link
            href="/books"
            className="mt-6 inline-block rounded-lg bg-indigo-600 px-6 py-3 text-white"
          >
            Back to Books
          </Link>
        </div>
      </main>
    );
  }

  if (!book) return null;

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <Link
        href="/books"
        className="mb-8 inline-block text-sm font-medium text-indigo-600 hover:underline"
      >
        ← Back to Books
      </Link>

      {error && (
        <div className="mb-6 rounded-lg bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="mb-6 rounded-lg bg-green-50 p-4 text-green-700">
          {message}
        </div>
      )}

      <div className="grid gap-10 md:grid-cols-2">
        {/* Book Cover */}
        <div className="flex min-h-[400px] items-center justify-center rounded-2xl bg-gray-100 p-8">
          {book.coverImage ? (
            <img
              src={book.coverImage}
              alt={book.title}
              className="max-h-[450px] max-w-full rounded-lg object-contain shadow-lg"
            />
          ) : (
            <div className="text-center">
              <div className="text-7xl">📚</div>
              <p className="mt-4 text-gray-500">
                No cover image available
              </p>
            </div>
          )}
        </div>

        {/* Book Information */}
        <div className="flex flex-col justify-center">
          <span className="w-fit rounded-full bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-600">
            {book.category}
          </span>

          <h1 className="mt-5 text-3xl font-bold text-gray-900 md:text-4xl">
            {book.title}
          </h1>

          <p className="mt-3 text-lg text-gray-500">
            By {book.author}
          </p>

          <div className="my-7 border-t" />

          <div>
            <h2 className="text-lg font-semibold">
              Book Description
            </h2>

            <p className="mt-3 leading-7 text-gray-600">
              {book.description || "No description available."}
            </p>
          </div>

          <div className="my-7 border-t" />

          <div className="grid grid-cols-2 gap-5">
            <div>
              <p className="text-sm text-gray-500">ISBN</p>
              <p className="mt-1 font-medium">
                {book.isbn || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Published Year
              </p>
              <p className="mt-1 font-medium">
                {book.publishedYear || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Total Copies
              </p>
              <p className="mt-1 font-medium">
                {book.totalCopies}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Available Copies
              </p>
              <p className="mt-1 font-medium text-green-600">
                {book.availableCopies}
              </p>
            </div>
          </div>

          <div className="mt-8 rounded-lg bg-gray-50 p-4">
            <p className="font-medium">
              {book.availableCopies > 0
                ? "Available for borrowing"
                : "Currently unavailable"}
            </p>
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={`/books/${id}/edit`}
              className="rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white transition hover:bg-indigo-700"
            >
              Edit Book
            </Link>

            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="rounded-lg border border-red-300 px-6 py-3 font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {deleting ? "Deleting..." : "Delete Book"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
