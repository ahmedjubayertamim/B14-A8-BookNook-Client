
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  RotateCcw,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { getLoginRedirectUrl } from "@/lib/auth-navigation";
import ConfirmDialog from "@/components/Shared/ConfirmDialog";
import Image from "next/image";
import { toast } from "sonner";
import {
  getMyBorrows,
  returnBook,
  Borrow,
} from "@/lib/book-api";

export default function MyBorrowsPage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [borrows, setBorrows] = useState<Borrow[]>([]);
  const [loading, setLoading] = useState(true);
  const [returningId, setReturningId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [borrowToReturn, setBorrowToReturn] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const loadBorrows = useCallback(async () => {
    try {
      const response = await getMyBorrows(page, 10);

      setBorrows(response.data.borrows);
      setTotalPages(response.data.totalPages || 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load borrowing history."
      );
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace(getLoginRedirectUrl("/my-borrows"));
      return;
    }

    let active = true;
    getMyBorrows(page, 10)
      .then((response) => {
        if (!active) return;
        setBorrows(response.data.borrows);
        setTotalPages(response.data.totalPages || 1);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load borrowing history."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [session, isPending, router, page]);

  const handleReturn = async (id: string) => {
    try {
      setReturningId(id);
      setError("");
      setMessage("");

      await returnBook(id);

      setBorrowToReturn(null);
      setMessage("Book returned successfully.");
      toast.success("Book returned successfully.");

      await loadBorrows();
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to return book.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setReturningId("");
    }
  };

  if (isPending || (!session && !error)) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="animate-spin" size={32} />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-6xl">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              My Borrowed Books
            </h1>

            <p className="mt-2 text-gray-500">
              Manage your borrowing history and return books.
            </p>
          </div>

          <Link
            href="/books"
            className="rounded-lg bg-orange-600 px-5 py-3 font-medium text-white hover:bg-orange-700"
          >
            Browse Books
          </Link>
        </div>

        {message && (
          <div className="mb-5 rounded-lg bg-green-100 p-4 text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">
              Total Borrowing Records
            </p>

            <h2 className="mt-2 text-3xl font-bold text-gray-900">
              {loading ? "..." : borrows.length}
            </h2>
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">
              Currently Borrowed
            </p>

            <h2 className="mt-2 text-3xl font-bold text-orange-600">
              {loading
                ? "..."
                : borrows.filter(
                    (item) => item.status === "borrowed"
                  ).length}
            </h2>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

          <div className="border-b px-6 py-5">
            <h2 className="text-xl font-semibold text-gray-900">
              Borrowing History
            </h2>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2
                className="animate-spin text-orange-600"
                size={32}
              />
            </div>
          ) : borrows.length === 0 ? (
            <div className="py-20 text-center">
              <BookOpen
                size={48}
                className="mx-auto mb-4 text-gray-300"
              />

              <h3 className="text-lg font-semibold text-gray-800">
                No borrowed books yet
              </h3>

              <p className="mt-2 text-gray-500">
                Browse our library and borrow your first book.
              </p>

              <Link
                href="/books"
                className="mt-5 inline-block rounded-lg bg-orange-600 px-5 py-3 text-white hover:bg-orange-700"
              >
                Explore Books
              </Link>
            </div>
          ) : (
            <>
              <div className="divide-y">

                {borrows.map((borrow) => (
                  <div
                    key={borrow._id}
                    className="flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-4">

                      <div className="relative flex h-20 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-orange-50">
                        {borrow.bookImage ? (
                          <Image
                            src={borrow.bookImage}
                            alt={borrow.bookTitle}
                            fill
                            unoptimized
                            sizes="64px"
                            className="object-cover"
                          />
                        ) : (
                          <BookOpen size={28} className="text-orange-600" />
                        )}
                      </div>

                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {borrow.bookTitle}
                        </h3>

                        <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                          <CalendarDays size={15} />

                          Borrowed:{" "}
                          {new Date(
                            borrow.borrowedAt
                          ).toLocaleDateString()}
                        </p>

                        {borrow.returnDate && (
                          <p className="mt-1 text-sm text-gray-500">
                            Return by:{" "}
                            {new Date(borrow.returnDate).toLocaleDateString()}
                          </p>
                        )}

                        {borrow.returnedAt && (
                          <p className="mt-1 text-sm text-gray-500">
                            Returned:{" "}
                            {new Date(
                              borrow.returnedAt
                            ).toLocaleDateString()}
                          </p>
                        )}

                        <span
                          className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                            borrow.status === "borrowed"
                              ? "bg-orange-100 text-orange-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {borrow.status === "borrowed"
                            ? "Borrowed"
                            : "Returned"}
                        </span>
                      </div>
                    </div>

                    {borrow.status === "borrowed" && (
                      <button
                        onClick={() => setBorrowToReturn(borrow._id)}
                        disabled={returningId === borrow._id}
                        className="flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-5 py-3 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
                      >
                        {returningId === borrow._id ? (
                          <Loader2
                            size={16}
                            className="animate-spin"
                          />
                        ) : (
                          <RotateCcw size={16} />
                        )}

                        Return Book
                      </button>
                    )}
                  </div>
                ))}

              </div>

              <div className="flex items-center justify-between border-t px-6 py-4">

                <button
                  onClick={() => {
                    setLoading(true);
                    setPage((p) => p - 1);
                  }}
                  disabled={page <= 1 || loading}
                  className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <span className="text-sm text-gray-500">
                  Page {page} of {totalPages}
                </span>

                <button
                  onClick={() => {
                    setLoading(true);
                    setPage((p) => p + 1);
                  }}
                  disabled={page >= totalPages || loading}
                  className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>

              </div>
            </>
          )}
        </div>

      </div>
      {borrowToReturn && (
        <ConfirmDialog
          title="Return this book?"
          message="Confirm that you are returning this book to the library."
          confirmLabel="Return Book"
          busy={returningId === borrowToReturn}
          onCancel={() => setBorrowToReturn(null)}
          onConfirm={() => void handleReturn(borrowToReturn)}
        />
      )}
    </main>
  );
}
