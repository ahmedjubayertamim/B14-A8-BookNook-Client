
"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

import {
  borrowBook,
  getBook,
  deleteBook,
  Book,
} from "@/lib/book-api";

export default function BookDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const { data: session, isPending: sessionPending } =
    authClient.useSession();

  const [book, setBook] = useState<Book | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [borrowing, setBorrowing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [confirmBorrow, setConfirmBorrow] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Check Book Ownership
  const currentUserId = session?.user?.id
    ? String(session.user.id)
    : "";

  const bookOwnerId = book?.createdBy
    ? String(book.createdBy)
    : "";

  const isAdmin = session?.user?.role === "admin";

  const isOwner =
    !!currentUserId &&
    !!bookOwnerId &&
    currentUserId === bookOwnerId;

  const canManageBook = isAdmin || isOwner;

  // Load Book Details
  const loadBook = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getBook(id);

      setBook(response.data);
    } catch (err) {
      setBook(null);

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
    if (!id) return;

    void loadBook();
  }, [id, loadBook]);

  // Borrow Book
  const handleBorrow = async () => {
    if (!book || borrowing || book.availableCopies < 1) {
      return;
    }

    try {
      setBorrowing(true);
      setError("");
      setMessage("");

      const response = await borrowBook(id);

      setConfirmBorrow(false);

      setMessage(
        response.message || "Book borrowed successfully."
      );

      await loadBook();
    } catch (err) {
      setConfirmBorrow(false);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to borrow book."
      );
    } finally {
      setBorrowing(false);
    }
  };

  // Delete Book
  const handleDelete = async () => {
    if (!book || !canManageBook || deleting) {
      return;
    }

    try {
      setDeleting(true);
      setError("");
      setMessage("");

      await deleteBook(id);

      setConfirmDelete(false);

      router.replace("/books");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete book."
      );

      setConfirmDelete(false);
      setDeleting(false);
    }
  };

  // Loading
  if (loading || sessionPending) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-amber-700 border-t-transparent" />

          <p className="mt-4 text-gray-600">
            Loading book details...
          </p>
        </div>
      </main>
    );
  }

  // Book Not Found
  if (!book) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-20">
        <div className="rounded-xl border bg-white p-10 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-gray-900">
            Book Not Found
          </h1>

          <p className="mt-3 text-gray-500">
            {error || "This book could not be found."}
          </p>

          <Link
            href="/books"
            className="mt-6 inline-block rounded-lg bg-indigo-600 px-6 py-3 text-white transition hover:bg-indigo-700"
          >
            Back to Books
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">

      {/* Back Navigation */}
      <Link
        href="/books"
        className="mb-8 inline-block text-sm font-medium text-indigo-600 hover:underline"
      >
        ← Back to Books
      </Link>

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700"
        >
          {error}
        </div>
      )}

      {/* Success Message */}
      {message && (
        <div
          role="status"
          className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 text-green-700"
        >
          {message}
        </div>
      )}

      <div className="grid gap-10 md:grid-cols-2">

        {/* Book Cover */}
        <div className="flex min-h-[400px] items-center justify-center rounded-2xl bg-gray-100 p-8">

          {book.coverImage ? (
            <Image
              src={book.coverImage}
              alt={book.title}
              width={450}
              height={600}
              unoptimized
              className="max-h-[450px] w-auto rounded-lg object-contain shadow-lg"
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

          {/* Description */}
          <div>
            <h2 className="text-lg font-semibold">
              Book Description
            </h2>

            <p className="mt-3 leading-7 text-gray-600">
              {book.description || "No description available."}
            </p>
          </div>

          <div className="my-7 border-t" />

          {/* Book Information */}
          <div className="grid grid-cols-2 gap-5">

            <div>
              <p className="text-sm text-gray-500">
                ISBN
              </p>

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

          {/* Availability */}
          <div className="mt-8 rounded-lg bg-gray-50 p-4">
            <p className="font-medium">
              {book.availableCopies > 0
                ? "Available for borrowing"
                : "Currently unavailable"}
            </p>
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-wrap gap-3">

            {/* Borrow Button - All Logged-in Users */}
            {session && (
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setConfirmBorrow(true);
                }}
                disabled={
                  book.availableCopies < 1 || borrowing
                }
                className="rounded-lg bg-amber-700 px-6 py-3 font-medium text-white transition hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {borrowing
                  ? "Borrowing..."
                  : book.availableCopies < 1
                    ? "Unavailable"
                    : "Borrow This Book"}
              </button>
            )}

            {/* Guest Login */}
            {!session && (
              <Link
                href="/login"
                className="rounded-lg bg-amber-700 px-6 py-3 font-medium text-white transition hover:bg-amber-800"
              >
                Log in to Borrow
              </Link>
            )}

            {/* Edit and Delete - Owner or Admin Only */}
            {canManageBook && (
              <>
                <Link
                  href={`/books/${id}/edit`}
                  className="rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white transition hover:bg-indigo-700"
                >
                  Edit Book
                </Link>

                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  disabled={deleting}
                  className="rounded-lg border border-red-300 px-6 py-3 font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  Delete Book
                </button>
              </>
            )}

          </div>
        </div>
      </div>

      {/* Borrow Confirmation Modal */}
      {confirmBorrow && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !borrowing) {
              setConfirmBorrow(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="borrow-dialog-title"
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
          >
            <h2
              id="borrow-dialog-title"
              className="text-xl font-bold text-gray-900"
            >
              Borrow this book?
            </h2>

            <p className="mt-3 text-gray-600">
              Borrow &quot;{book.title}&quot;? One available copy will be reserved for you.
            </p>

            <div className="mt-6 flex justify-end gap-3">

              <button
                type="button"
                onClick={() => setConfirmBorrow(false)}
                disabled={borrowing}
                className="rounded-lg border px-4 py-2 font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => void handleBorrow()}
                disabled={
                  borrowing || book.availableCopies < 1
                }
                className="rounded-lg bg-amber-700 px-4 py-2 font-medium text-white hover:bg-amber-800 disabled:opacity-50"
              >
                {borrowing ? "Borrowing..." : "Confirm Borrow"}
              </button>

            </div>
          </section>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
          >
            <h2
              id="delete-dialog-title"
              className="text-xl font-bold text-gray-900"
            >
              Delete this book?
            </h2>

            <p className="mt-3 text-gray-600">
              Are you sure you want to delete &quot;{book.title}&quot;?
              This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">

              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                disabled={deleting}
                className="rounded-lg border px-4 py-2 font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={deleting}
                className="rounded-lg bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Confirm Delete"}
              </button>

            </div>
          </section>
        </div>
      )}

    </main>
  );
}
