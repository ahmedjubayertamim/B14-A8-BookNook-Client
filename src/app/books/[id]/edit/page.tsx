
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { getBook, updateBook, Book } from "@/lib/book-api";

interface BookForm {
  title: string;
  author: string;
  category: string;
  isbn: string;
  description: string;
  coverImage: string;
  publishedYear: string;
  totalCopies: number;
  availableCopies: number;
}

const initialForm: BookForm = {
  title: "",
  author: "",
  category: "",
  isbn: "",
  description: "",
  coverImage: "",
  publishedYear: "",
  totalCopies: 1,
  availableCopies: 1,
};

export default function EditBookPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;
  const { data: session, isPending: sessionPending } = authClient.useSession();

  const [book, setBook] = useState<Book | null>(null);
  const [form, setForm] = useState<BookForm>(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!id) return;

    let active = true;

    getBook(id)
      .then((response) => {
        if (!active) return;

        const loadedBook: Book = response.data;
        setBook(loadedBook);
        setForm({
          title: loadedBook.title,
          author: loadedBook.author,
          category: loadedBook.category,
          isbn: loadedBook.isbn || "",
          description: loadedBook.description || "",
          coverImage: loadedBook.coverImage || "",
          publishedYear: loadedBook.publishedYear
            ? String(loadedBook.publishedYear)
            : "",
          totalCopies: loadedBook.totalCopies,
          availableCopies: loadedBook.availableCopies,
        });
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load book."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        name === "totalCopies" || name === "availableCopies"
          ? Number(value)
          : value,
    }));
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (form.availableCopies > form.totalCopies) {
      setError(
        "Available copies cannot exceed total copies."
      );
      return;
    }

    if (form.availableCopies < 0 || form.totalCopies < 1) {
      setError("Please enter valid copy quantities.");
      return;
    }

    try {
      setSaving(true);

      await updateBook(id, {
        ...form,
        publishedYear: form.publishedYear
          ? Number(form.publishedYear)
          : undefined,
      });

      setSuccess("Book updated successfully!");

      router.push(`/books/${id}`);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update book."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading || sessionPending) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-20 text-center">
        Loading book information...
      </main>
    );
  }

  if (!session) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-20 text-center">
        <h1 className="text-2xl font-bold">Login Required</h1>
        <p className="mt-3 text-gray-600">
          Log in to manage this book.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-lg bg-indigo-600 px-6 py-3 text-white"
        >
          Log In
        </Link>
      </main>
    );
  }

  if (error && !form.title) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-20 text-center">
        <h1 className="text-2xl font-bold">
          Unable to Load Book
        </h1>

        <p className="mt-3 text-red-600">{error}</p>

        <Link
          href="/books"
          className="mt-6 inline-block rounded-lg bg-indigo-600 px-6 py-3 text-white"
        >
          Back to Books
        </Link>
      </main>
    );
  }

  if (
    book &&
    session.user.role !== "admin" &&
    session.user.id !== book.createdBy
  ) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-20 text-center">
        <h1 className="text-2xl font-bold">Access Denied</h1>
        <p className="mt-3 text-gray-600">
          Only the book owner or an administrator can edit this book.
        </p>
        <Link
          href={`/books/${id}`}
          className="mt-6 inline-block rounded-lg bg-indigo-600 px-6 py-3 text-white"
        >
          Back to Book Details
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <Link
        href={`/books/${id}`}
        className="mb-8 inline-block text-sm font-medium text-indigo-600 hover:underline"
      >
        ← Back to Book Details
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Edit Book
        </h1>

        <p className="mt-2 text-gray-500">
          Update the information of your book.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-lg bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-6 rounded-lg bg-green-50 p-4 text-green-700">
          {success}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border bg-white p-6 shadow-sm"
      >
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Book Title *
            </label>

            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              className="w-full rounded-lg border p-3"
              placeholder="Enter book title"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Author *
            </label>

            <input
              name="author"
              value={form.author}
              onChange={handleChange}
              required
              className="w-full rounded-lg border p-3"
              placeholder="Enter author name"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Category *
            </label>

            <input
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              className="w-full rounded-lg border p-3"
              placeholder="Enter category"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              ISBN
            </label>

            <input
              name="isbn"
              value={form.isbn}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
              placeholder="Enter ISBN"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Published Year
            </label>

            <input
              type="number"
              name="publishedYear"
              min="0"
              step="1"
              value={form.publishedYear}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
              placeholder="Enter published year"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Cover Image URL
            </label>

            <input
              name="coverImage"
              value={form.coverImage}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
              placeholder="Enter image URL"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Total Copies *
            </label>

            <input
              type="number"
              name="totalCopies"
              min="1"
              step="1"
              required
              value={form.totalCopies}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Available Copies *
            </label>

            <input
              type="number"
              name="availableCopies"
              min="0"
              step="1"
              required
              value={form.availableCopies}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Description
          </label>

          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={5}
            className="w-full rounded-lg border p-3"
            placeholder="Enter book description"
          />
        </div>

        <div className="flex flex-wrap gap-3 border-t pt-6">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? "Updating..." : "Update Book"}
          </button>

          <Link
            href={`/books/${id}`}
            className="rounded-lg border px-6 py-3 font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>
        </div>
      </form>
    </main>
  );
}
