
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  BookOpen,
  LayoutDashboard,
  PlusCircle,
  Library,
  Users,
  ClipboardList,
  ArrowRight,
  Loader2,
  BookMarked,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { getLoginRedirectUrl } from "@/lib/auth-navigation";
import { getBooks } from "@/lib/book-api";

export default function AdminDashboard() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [totalBooks, setTotalBooks] = useState(0);
  const [loadingBooks, setLoadingBooks] = useState(true);

  // Admin authentication
  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace(getLoginRedirectUrl("/admin"));
      return;
    }

    if (session.user.role !== "admin") {
      router.replace("/");
    }
  }, [session, isPending, router]);

  // Load dashboard statistics
  useEffect(() => {
    if (isPending || !session || session.user.role !== "admin") {
      return;
    }

    const loadDashboard = async () => {
      try {
        const response = await getBooks();
        setTotalBooks(response.data.total);
      } catch (error) {
        console.error("Dashboard loading failed:", error);
      } finally {
        setLoadingBooks(false);
      }
    };

    void loadDashboard();
  }, [session, isPending]);

  if (
    isPending ||
    !session ||
    session.user.role !== "admin"
  ) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Loader2 className="animate-spin text-amber-700" size={36} />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-6 py-10">

        {/* Header */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-amber-700">
              <LayoutDashboard size={22} />
              <span className="font-semibold">
                Administration
              </span>
            </div>

            <h1 className="mt-3 text-3xl font-bold text-gray-900">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-gray-500">
              Welcome back, {session.user.name}.
              Manage your BookNook library from here.
            </p>
          </div>

          <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700">
            Administrator
          </span>
        </div>

        {/* Statistics */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

          {/* Total Books */}
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Total Books
              </p>
              <BookOpen className="text-amber-700" size={25} />
            </div>

            <h2 className="mt-4 text-3xl font-bold text-gray-900">
              {loadingBooks ? "..." : totalBooks}
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Books in your collection
            </p>
          </div>

          {/* User Management */}
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                User Management
              </p>
              <Users className="text-blue-600" size={25} />
            </div>

            <h2 className="mt-4 text-xl font-semibold text-gray-900">
              Coming Soon
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Manage registered members
            </p>
          </div>

          {/* Borrow Management */}
          <Link
            href="/admin/borrows"
            className="rounded-xl border bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Borrow Management
              </p>
              <ClipboardList className="text-purple-600" size={25} />
            </div>

            <h2 className="mt-4 text-xl font-semibold text-gray-900">
              Manage Borrows
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              View and monitor borrowing records
            </p>
          </Link>

          {/* Library Status */}
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Library Status
              </p>
              <Library className="text-green-600" size={25} />
            </div>

            <h2 className="mt-4 text-xl font-semibold text-green-700">
              Active
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Library management system
            </p>
          </div>

        </div>

        {/* Library Management */}
        <section className="mt-12">
          <h2 className="mb-6 text-xl font-bold text-gray-900">
            Library Management
          </h2>

          <div className="grid gap-6 md:grid-cols-2">

            {/* Manage Books */}
            <Link
              href="/books"
              className="group rounded-xl border bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-amber-100 p-3 text-amber-700">
                  <Library size={28} />
                </div>

                <ArrowRight className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-amber-700" />
              </div>

              <h3 className="mt-6 text-xl font-bold text-gray-900">
                Manage Books
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                View, search, add, update and remove books
                from your library collection.
              </p>
            </Link>

            {/* Add New Book */}
            <Link
              href="/books"
              className="group rounded-xl border bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-green-100 p-3 text-green-700">
                  <PlusCircle size={28} />
                </div>

                <ArrowRight className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-green-700" />
              </div>

              <h3 className="mt-6 text-xl font-bold text-gray-900">
                Add New Book
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Add new books with title, author, category,
                ISBN and available copies.
              </p>
            </Link>

            {/* Borrow Management */}
            <Link
              href="/admin/borrows"
              className="group rounded-xl border bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
                  <BookMarked size={28} />
                </div>

                <ArrowRight className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-purple-700" />
              </div>

              <h3 className="mt-6 text-xl font-bold text-gray-900">
                Borrow Management
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                View borrowing history, monitor return status
                and manage library borrowing records.
              </p>
            </Link>

          </div>
        </section>

        {/* Account Information */}
        <section className="mt-10 rounded-xl border bg-white p-6">
          <h2 className="text-lg font-bold text-gray-900">
            Administrator Information
          </h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-gray-500">Name</p>
              <p className="mt-1 font-medium text-gray-900">
                {session.user.name}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Email</p>
              <p className="mt-1 font-medium text-gray-900">
                {session.user.email}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Role</p>
              <p className="mt-1 font-medium text-green-700">
                Administrator
              </p>
            </div>
          </div>
        </section>

      </div>
    </main>
  );
}
