
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Search,
  Edit,
  Trash2,
  Plus,
  Loader2,
  Library,
  AlertCircle,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { getLoginRedirectUrl } from "@/lib/auth-navigation";
import ConfirmDialog from "@/components/Shared/ConfirmDialog";
import { toast } from "sonner";
import {
  Book,
  getMyBooks,
  deleteBook,
} from "@/lib/book-api";

export default function MyBooksPage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [books, setBooks] = useState<Book[]>([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [bookToDelete, setBookToDelete] = useState<Book | null>(null);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const limit = 10;

  const loadBooks = useCallback(async () => {
    try {
      const response = await getMyBooks(page, limit);

      setBooks(response.data.books);
      setTotal(response.data.total);
      setTotalPages(response.data.totalPages || 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load your books."
      );
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace(getLoginRedirectUrl("/my-books"));
      return;
    }

    let active = true;
    getMyBooks(page, limit)
      .then((response) => {
        if (!active) return;
        setBooks(response.data.books);
        setTotal(response.data.total);
        setTotalPages(response.data.totalPages || 1);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load your books."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [session, isPending, router, page, limit]);

  const filteredBooks = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return books;

    return books.filter((book) =>
      [
        book.title,
        book.author,
        book.category,
        book.isbn,
      ]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(query))
    );
  }, [books, search]);

  const handleDelete = async (book: Book) => {
    try {
      setDeletingId(book._id);
      setError("");
      setMessage("");

      await deleteBook(book._id);

      setBookToDelete(null);
      setMessage("Book deleted successfully.");
      toast.success("Book deleted successfully.");

      if (books.length === 1 && page > 1) {
        setLoading(true);
        setPage((previous) => previous - 1);
      } else {
        setLoading(true);
        await loadBooks();
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to delete book.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setDeletingId(null);
    }
  };

  if (isPending || (!session && !isPending)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-amber-700" size={32} />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-amber-700">
              <Library size={22} />
              <span className="text-sm font-semibold uppercase tracking-wider">
                Personal Library
              </span>
            </div>

            <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
              My Books
            </h1>

            <p className="mt-2 text-gray-500">
              Manage all the books you have added to BookNook.
            </p>
          </div>

          <Link
            href="/add-book"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-700 px-5 py-3 font-semibold text-white transition hover:bg-amber-800"
          >
            <Plus size={19} />
            Add New Book
          </Link>
        </div>

        {/* Statistics */}
        <div className="mb-7 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-amber-50 p-3 text-amber-700">
              <BookOpen size={28} />
            </div>

            <div>
              <p className="text-sm text-gray-500">Total Books Added</p>
              <p className="text-2xl font-bold text-gray-900">
                {total}
              </p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              size={19}
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your books..."
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-4 text-gray-800 outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-100"
            />
          </div>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-5 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        {/* Books */}
        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <Loader2 className="animate-spin text-amber-700" size={36} />
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <BookOpen
              size={48}
              className="mx-auto mb-4 text-gray-300"
            />

            <h2 className="text-xl font-bold text-gray-800">
              {search ? "No matching books found" : "No books added yet"}
            </h2>

            <p className="mt-2 text-gray-500">
              {search
                ? "Try another search keyword."
                : "Start building your personal library by adding your first book."}
            </p>

            {!search && (
              <Link
                href="/add-book"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-amber-700 px-5 py-3 font-semibold text-white hover:bg-amber-800"
              >
                <Plus size={18} />
                Add Your First Book
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredBooks.map((book) => (
                <div
                  key={book._id}
                  className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  {/* Cover */}
                  <div className="relative h-64 bg-gray-100">
                    {book.coverImage ? (
                      <Image
                        src={book.coverImage}
                        alt={book.title}
                        fill
                        unoptimized
                        className="object-contain p-3"
                        sizes="(max-width: 768px) 100vw, 300px"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center text-gray-400">
                        <BookOpen size={55} />
                        <span className="mt-2 text-sm">
                          No Cover Available
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="p-5">
                    <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                      {book.category}
                    </span>

                    <h2 className="mt-4 line-clamp-2 text-lg font-bold text-gray-900">
                      {book.title}
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      By {book.author}
                    </p>

                    <div className="mt-4 flex justify-between border-t border-gray-100 pt-4 text-sm">
                      <span className="text-gray-500">
                        Total Copies
                      </span>
                      <span className="font-semibold text-gray-800">
                        {book.totalCopies}
                      </span>
                    </div>

                    <div className="mt-2 flex justify-between text-sm">
                      <span className="text-gray-500">
                        Available
                      </span>
                      <span className="font-semibold text-green-700">
                        {book.availableCopies}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <Link
                        href={`/books/${book._id}/edit`}
                        className="flex items-center justify-center gap-2 rounded-lg border border-amber-700 px-3 py-2.5 text-sm font-semibold text-amber-800 transition hover:bg-amber-50"
                      >
                        <Edit size={16} />
                        Edit
                      </Link>

                      <button
                        type="button"
                        onClick={() => setBookToDelete(book)}
                        disabled={deletingId === book._id}
                        className="flex items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        {deletingId === book._id ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Trash2 size={16} />
                        )}
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {!search && totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-5">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => {
                    setLoading(true);
                    setPage((p) => p - 1);
                  }}
                  className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="text-sm font-medium text-gray-600">
                  Page {page} of {totalPages}
                </span>

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => {
                    setLoading(true);
                    setPage((p) => p + 1);
                  }}
                  className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
      {bookToDelete && (
        <ConfirmDialog
          title="Delete this book?"
          message={`Are you sure you want to delete "${bookToDelete.title}"? This action cannot be undone.`}
          confirmLabel="Delete Book"
          destructive
          busy={deletingId === bookToDelete._id}
          onCancel={() => setBookToDelete(null)}
          onConfirm={() => void handleDelete(bookToDelete)}
        />
      )}
    </main>
  );
}