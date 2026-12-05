
"use client";

import { useCallback, useEffect, useState } from "react";
import { Book, createBook, getBooks } from "@/lib/book-api";

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    title: "",
    author: "",
    category: "",
    isbn: "",
    description: "",
    totalCopies: 1,
  });

  const loadBooks = useCallback(async (query = "") => {
    try {
      setLoading(true);
      setError("");

      const response = await getBooks(query);
      setBooks(response.data.books);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load books."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBooks();
  }, [loadBooks]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setError("");
      setMessage("");

      await createBook({
        ...form,
        totalCopies: Number(form.totalCopies),
        availableCopies: Number(form.totalCopies),
      });

      setMessage("Book added successfully!");

      setForm({
        title: "",
        author: "",
        category: "",
        isbn: "",
        description: "",
        totalCopies: 1,
      });

      await loadBooks(search);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to add book."
      );
    }
  };

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void loadBooks(search);
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-gray-900">
          Book Collection
        </h1>

        <p className="mt-2 text-gray-500">
          Explore and manage your BookNook library.
        </p>
      </div>

      {/* Add Book Form */}
      <section className="mb-12 rounded-xl border bg-white p-6 shadow-sm">
        <h2 className="mb-6 text-xl font-semibold">
          Add a New Book
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <input
              required
              placeholder="Book title"
              value={form.title}
              onChange={(e) =>
                setForm({ ...form, title: e.target.value })
              }
              className="rounded-lg border p-3"
            />

            <input
              required
              placeholder="Author name"
              value={form.author}
              onChange={(e) =>
                setForm({ ...form, author: e.target.value })
              }
              className="rounded-lg border p-3"
            />

            <input
              required
              placeholder="Category"
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value })
              }
              className="rounded-lg border p-3"
            />

            <input
              placeholder="ISBN"
              value={form.isbn}
              onChange={(e) =>
                setForm({ ...form, isbn: e.target.value })
              }
              className="rounded-lg border p-3"
            />

            <input
              required
              type="number"
              min="1"
              placeholder="Total copies"
              value={form.totalCopies}
              onChange={(e) =>
                setForm({
                  ...form,
                  totalCopies: Number(e.target.value),
                })
              }
              className="rounded-lg border p-3"
            />
          </div>

          <textarea
            placeholder="Book description"
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
            className="min-h-24 w-full rounded-lg border p-3"
          />

          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-700"
          >
            Add Book
          </button>
        </form>
      </section>

      {/* Feedback */}
      {message && (
        <p className="mb-5 rounded-lg bg-green-50 p-3 text-green-700">
          {message}
        </p>
      )}

      {error && (
        <p className="mb-5 rounded-lg bg-red-50 p-3 text-red-700">
          {error}
        </p>
      )}

      {/* Search */}
      <form onSubmit={handleSearch} className="mb-8 flex gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title, author or ISBN..."
          className="w-full rounded-lg border p-3"
        />

        <button
          type="submit"
          className="rounded-lg bg-gray-900 px-6 text-white"
        >
          Search
        </button>
      </form>

      {/* Books */}
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-semibold">
          All Books ({books.length})
        </h2>
      </div>

      {loading ? (
        <p className="py-10 text-center text-gray-500">
          Loading books...
        </p>
      ) : books.length === 0 ? (
        <div className="rounded-xl border border-dashed p-12 text-center">
          <h3 className="text-lg font-semibold">No books found</h3>
          <p className="mt-2 text-gray-500">
            Add your first book to get started.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => (
            <article
              key={book._id}
              className="rounded-xl border bg-white p-6 shadow-sm"
            >
              <span className="text-sm font-medium text-indigo-600">
                {book.category}
              </span>

              <h3 className="mt-3 text-xl font-semibold">
                {book.title}
              </h3>

              <p className="mt-2 text-gray-600">
                By {book.author}
              </p>

              {book.description && (
                <p className="mt-3 text-sm text-gray-500">
                  {book.description}
                </p>
              )}

              <div className="mt-5 border-t pt-4 text-sm text-gray-600">
                <p>ISBN: {book.isbn || "Not provided"}</p>
                <p className="mt-2">
                  Available: {book.availableCopies} / {book.totalCopies}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
