
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  Search,
  ChevronLeft,
  ChevronRight,
  Loader2,
  ArrowLeft,
  RefreshCw,
  Mail,
  User,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { getLoginRedirectUrl } from "@/lib/auth-navigation";
import {
  getAllBorrows,
  Borrow,
} from "@/lib/book-api";

export default function AdminBorrowsPage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [borrows, setBorrows] = useState<Borrow[]>([]);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const loadBorrows = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllBorrows(
        page,
        10,
        search,
        status === "all" ? "" : status
      );

      setBorrows(response.data.borrows);
      setTotal(response.data.total);
      setTotalPages(response.data.totalPages || 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load borrowing records."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  // Authentication and authorization
  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace(getLoginRedirectUrl("/admin/borrows"));
      return;
    }

    if (session.user.role !== "admin") {
      router.replace("/");
    }
  }, [session, isPending, router]);

  // Load borrowing records
  useEffect(() => {
    if (
      isPending ||
      !session ||
      session.user.role !== "admin"
    ) {
      return;
    }

    let active = true;
    getAllBorrows(
      page,
      10,
      search,
      status === "all" ? "" : status
    )
      .then((response) => {
        if (!active) return;
        setBorrows(response.data.borrows);
        setTotal(response.data.total);
        setTotalPages(response.data.totalPages || 1);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load borrowing records."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isPending, session, page, search, status]);

  const handleSearch = (
    value: string
  ) => {
    setLoading(true);
    setError("");
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (
    value: string
  ) => {
    setLoading(true);
    setError("");
    setStatus(value);
    setPage(1);
  };

  const formatDate = (
    date: string | null
  ) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "—";
    }

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (
    isPending ||
    !session ||
    session.user.role !== "admin"
  ) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Loader2
          className="animate-spin text-orange-600"
          size={36}
        />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 sm:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Back Navigation */}
        <Link
          href="/admin"
          className="mb-6 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-orange-600"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Borrow Management
            </h1>

            <p className="mt-2 text-gray-500">
              Manage and monitor all book borrowing records.
            </p>
          </div>

          <button
            onClick={() => void loadBorrows()}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border bg-white px-4 py-3 text-sm font-medium hover:bg-gray-100 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">
              Total Borrowing Records
            </p>

            <h2 className="mt-2 text-3xl font-bold text-gray-900">
              {loading ? "..." : total}
            </h2>
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">
              Records on Current Page
            </p>

            <h2 className="mt-2 text-3xl font-bold text-orange-600">
              {loading ? "..." : borrows.length}
            </h2>
          </div>

        </div>

        {/* Search and Filter */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row">

          <div className="relative flex-1">
            <Search
              className="absolute left-3 top-3 text-gray-400"
              size={19}
            />

            <input
              type="text"
              placeholder="Search student name, email or book..."
              value={search}
              onChange={(e) =>
                handleSearch(e.target.value)
              }
              className="w-full rounded-lg border bg-white py-3 pl-10 pr-4 outline-none focus:border-orange-500"
            />
          </div>

          <select
            value={status}
            onChange={(e) =>
              handleStatusChange(e.target.value)
            }
            className="rounded-lg border bg-white px-4 py-3 outline-none focus:border-orange-500"
          >
            <option value="all">All Status</option>
            <option value="borrowed">Borrowed</option>
            <option value="returned">Returned</option>
          </select>

        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
            <button
              onClick={() => void loadBorrows()}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Borrowing Table */}
        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

          <div className="border-b px-6 py-5">
            <h2 className="font-semibold text-gray-900">
              Borrowing Records
            </h2>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2
                size={32}
                className="animate-spin text-orange-600"
              />
            </div>
          ) : borrows.length === 0 ? (
            <div className="py-20 text-center">
              <BookOpen
                size={44}
                className="mx-auto mb-4 text-gray-300"
              />

              <p className="font-medium text-gray-700">
                No borrowing records found.
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Try changing your search or status filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">

                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-5 py-4">Student</th>
                    <th className="px-5 py-4">Book Title</th>
                    <th className="px-5 py-4">Borrowed Date</th>
                    <th className="px-5 py-4">Returned Date</th>
                    <th className="px-5 py-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {borrows.map((borrow) => (
                    <tr
                      key={borrow._id}
                      className="hover:bg-gray-50"
                    >
                      {/* Student */}
                      <td className="px-5 py-4">
                        <div className="min-w-44">
                          <div className="flex items-center gap-2 font-medium text-gray-900">
                            <User
                              size={16}
                              className="text-orange-600"
                            />

                            {borrow.studentName || "Unknown Student"}
                          </div>

                          <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                            <Mail size={14} />

                            {borrow.studentEmail || "Email unavailable"}
                          </div>
                        </div>
                      </td>

                      {/* Book */}
                      <td className="px-5 py-4 font-medium text-gray-900">
                        <div className="flex min-w-40 items-center gap-2">
                          <BookOpen
                            size={18}
                            className="shrink-0 text-orange-600"
                          />

                          {borrow.bookTitle}
                        </div>
                      </td>

                      {/* Borrowed Date */}
                      <td className="px-5 py-4 text-gray-600">
                        <span className="flex items-center gap-2 whitespace-nowrap">
                          <CalendarDays size={15} />
                          {formatDate(borrow.borrowedAt)}
                        </span>
                      </td>

                      {/* Returned Date */}
                      <td className="px-5 py-4 text-gray-600">
                        {formatDate(borrow.returnedAt)}
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <span
                          className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                            borrow.status === "borrowed"
                              ? "bg-orange-100 text-orange-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {borrow.status === "borrowed"
                            ? "Borrowed"
                            : "Returned"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}

          {/* Pagination */}
          <div className="flex items-center justify-between border-t px-5 py-4">

            <button
              onClick={() =>
                setPage((current) =>
                  Math.max(1, current - 1)
                )
              }
              disabled={page <= 1 || loading}
              className="flex items-center gap-2 rounded-lg border px-4 py-2 disabled:opacity-40"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <span className="text-sm text-gray-500">
              Page {page} of {totalPages}
            </span>

            <button
              onClick={() =>
                setPage((current) =>
                  Math.min(totalPages, current + 1)
                )
              }
              disabled={page >= totalPages || loading}
              className="flex items-center gap-2 rounded-lg border px-4 py-2 disabled:opacity-40"
            >
              Next
              <ChevronRight size={16} />
            </button>

          </div>

        </div>
      </div>
    </main>
  );
}
