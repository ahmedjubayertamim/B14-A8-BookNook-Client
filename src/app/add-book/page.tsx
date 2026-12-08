"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, BookPlus, Loader2, Upload } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { createBook, uploadBookImage } from "@/lib/book-api";
import { getLoginRedirectUrl } from "@/lib/auth-navigation";
import { toast } from "sonner";

const categories = [
  "Fiction",
  "Science",
  "History",
  "Kids",
  "Others",
];

interface BookForm {
  title: string;
  author: string;
  category: string;
  isbn: string;
  description: string;
  publishedYear: string;
  totalCopies: string;
  availableCopies: string;
}

const initialForm: BookForm = {
  title: "",
  author: "",
  category: "",
  isbn: "",
  description: "",
  publishedYear: "",
  totalCopies: "1",
  availableCopies: "1",
};

const imageTypes = ["image/jpeg", "image/png", "image/webp"];
const maxImageSize = 5 * 1024 * 1024;

export default function AddBookPage() {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = authClient.useSession();

  const [form, setForm] = useState<BookForm>(initialForm);
  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [availableCopiesEdited, setAvailableCopiesEdited] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const reportError = (message: string) => {
    setError(message);
    toast.error(message);
  };

  useEffect(() => {
    if (!sessionPending && !session) {
      router.replace(getLoginRedirectUrl("/add-book"));
    }
  }, [router, session, sessionPending]);

  useEffect(() => {
    if (success) {
      const timeout = window.setTimeout(() => {
        router.push("/my-books");
        router.refresh();
      }, 1500);

      return () => window.clearTimeout(timeout);
    }

    return undefined;
  }, [router, success]);

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;
    setError("");

    if (name === "totalCopies") {
      setForm((previous) => ({
        ...previous,
        totalCopies: value,
        availableCopies: availableCopiesEdited
          ? previous.availableCopies
          : value || "1",
      }));
      return;
    }

    if (name === "availableCopies") {
      setAvailableCopiesEdited(true);
    }

    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setError("");

    if (!file) {
      setCoverImage(null);
      return;
    }

    if (!imageTypes.includes(file.type)) {
      setCoverImage(null);
      event.target.value = "";
      reportError("Choose a JPG, PNG, or WEBP image.");
      return;
    }

    if (file.size > maxImageSize) {
      setCoverImage(null);
      event.target.value = "";
      reportError("The cover image must be 5 MB or smaller.");
      return;
    }

    setCoverImage(file);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    setError("");

    const title = form.title.trim();
    const author = form.author.trim();
    const totalCopies = Number(form.totalCopies);
    const availableCopies = Number(form.availableCopies);
    const publishedYear =
      form.publishedYear.trim() === "" ? undefined : Number(form.publishedYear);

    if (!title) {
      reportError("Enter the book title.");
      return;
    }

    if (!author) {
      reportError("Enter the author’s name.");
      return;
    }

    if (!form.category) {
      reportError("Choose a book category.");
      return;
    }

    if (!Number.isInteger(totalCopies) || totalCopies < 1) {
      reportError("Total copies must be a whole number of at least 1.");
      return;
    }

    if (
      !Number.isInteger(availableCopies) ||
      availableCopies < 0 ||
      availableCopies > totalCopies
    ) {
      reportError(
        `Available copies must be a whole number between 0 and ${totalCopies}.`
      );
      return;
    }

    if (
      publishedYear !== undefined &&
      (!Number.isInteger(publishedYear) ||
        publishedYear < 0 ||
        publishedYear > new Date().getFullYear())
    ) {
      reportError("Enter a valid published year.");
      return;
    }

    setSubmitting(true);

    try {
      let uploadedCoverUrl: string | undefined;

      if (coverImage) {
        setUploadingImage(true);
        const uploadResponse = await uploadBookImage(coverImage);
        uploadedCoverUrl = uploadResponse.data.imageUrl;
        setUploadingImage(false);
      }

      await createBook({
        title,
        author,
        category: form.category,
        isbn: form.isbn.trim() || undefined,
        description: form.description.trim() || undefined,
        publishedYear,
        totalCopies,
        availableCopies,
        coverImage: uploadedCoverUrl,
      });

      setSuccess(true);
      toast.success("Book added successfully.");
    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : "Unable to add this book. Please try again.";
      reportError(message);
    } finally {
      setUploadingImage(false);
      setSubmitting(false);
    }
  };

  if (sessionPending || !session) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#faf9f6] px-4">
        {sessionPending ? (
          <Loader2 className="animate-spin text-amber-700" size={32} />
        ) : (
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">Login Required</h1>
            <p className="mt-3 text-gray-600">
              Log in to add a book to BookNook.
            </p>
            <Link
              href={getLoginRedirectUrl("/add-book")}
              className="mt-6 inline-block rounded-lg bg-amber-700 px-6 py-3 font-semibold text-white hover:bg-amber-800"
            >
              Log In
            </Link>
          </div>
        )}
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <button
          type="button"
          onClick={() => router.back()}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-amber-800 hover:underline"
        >
          <ArrowLeft size={17} />
          Cancel and go back
        </button>

        <div className="mb-8">
          <div className="mb-2 flex items-center gap-2 text-amber-700">
            <BookPlus size={22} />
            <span className="text-sm font-semibold uppercase tracking-wider">
              Contribute to the Library
            </span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            Add a Book
          </h1>
          <p className="mt-2 text-gray-600">
            Share a new book with the BookNook community.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 text-green-700"
          >
            Book added successfully. Taking you to My Books...
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8"
        >
          <div className="grid gap-5 rounded-xl bg-amber-50 p-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contributor-name" className="mb-2 block text-sm font-medium text-gray-800">
                Your Name
              </label>
              <input
                id="contributor-name"
                value={session.user.name || ""}
                readOnly
                className="w-full rounded-lg border border-amber-100 bg-white px-4 py-3 text-gray-600"
              />
            </div>
            <div>
              <label htmlFor="contributor-email" className="mb-2 block text-sm font-medium text-gray-800">
                Your Email
              </label>
              <input
                id="contributor-email"
                value={session.user.email || ""}
                readOnly
                className="w-full rounded-lg border border-amber-100 bg-white px-4 py-3 text-gray-600"
              />
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="title"
                className="mb-2 block text-sm font-medium text-gray-800"
              >
                Book Title <span className="text-red-600">*</span>
              </label>
              <input
                id="title"
                name="title"
                type="text"
                required
                maxLength={200}
                value={form.title}
                onChange={handleChange}
                disabled={submitting || success}
                placeholder="Enter the book title"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-100 disabled:bg-gray-100"
              />
            </div>

            <div>
              <label
                htmlFor="author"
                className="mb-2 block text-sm font-medium text-gray-800"
              >
                Author <span className="text-red-600">*</span>
              </label>
              <input
                id="author"
                name="author"
                type="text"
                required
                maxLength={120}
                value={form.author}
                onChange={handleChange}
                disabled={submitting || success}
                placeholder="Enter the author’s name"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-100 disabled:bg-gray-100"
              />
            </div>

            <div>
              <label
                htmlFor="category"
                className="mb-2 block text-sm font-medium text-gray-800"
              >
                Category <span className="text-red-600">*</span>
              </label>
              <select
                id="category"
                name="category"
                required
                value={form.category}
                onChange={handleChange}
                disabled={submitting || success}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-100 disabled:bg-gray-100"
              >
                <option value="" disabled>
                  Select a category
                </option>
                {categories.map((category) => (
                  <option value={category} key={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="isbn"
                className="mb-2 block text-sm font-medium text-gray-800"
              >
                ISBN
              </label>
              <input
                id="isbn"
                name="isbn"
                type="text"
                maxLength={32}
                value={form.isbn}
                onChange={handleChange}
                disabled={submitting || success}
                placeholder="Enter ISBN (optional)"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-100 disabled:bg-gray-100"
              />
            </div>

            <div>
              <label
                htmlFor="publishedYear"
                className="mb-2 block text-sm font-medium text-gray-800"
              >
                Published Year
              </label>
              <input
                id="publishedYear"
                name="publishedYear"
                type="number"
                min="0"
                max={new Date().getFullYear()}
                step="1"
                value={form.publishedYear}
                onChange={handleChange}
                disabled={submitting || success}
                placeholder="e.g. 2020"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-100 disabled:bg-gray-100"
              />
            </div>

            <div>
              <label
                htmlFor="coverImage"
                className="mb-2 block text-sm font-medium text-gray-800"
              >
                Book Cover Image
              </label>
              <label
                htmlFor="coverImage"
                className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-dashed border-gray-300 px-4 py-3 text-sm text-gray-600 transition hover:border-amber-600 hover:bg-amber-50/50"
              >
                <Upload size={18} className="shrink-0 text-amber-700" />
                <span className="min-w-0 truncate">
                  {coverImage
                    ? coverImage.name
                    : "Choose JPG, PNG, or WEBP (max 5 MB)"}
                </span>
              </label>
              <input
                id="coverImage"
                name="coverImage"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                disabled={submitting || success}
                className="sr-only"
              />
            </div>

            <div>
              <label
                htmlFor="totalCopies"
                className="mb-2 block text-sm font-medium text-gray-800"
              >
                Total Copies <span className="text-red-600">*</span>
              </label>
              <input
                id="totalCopies"
                name="totalCopies"
                type="number"
                min="1"
                step="1"
                required
                value={form.totalCopies}
                onChange={handleChange}
                disabled={submitting || success}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-100 disabled:bg-gray-100"
              />
            </div>

            <div>
              <label
                htmlFor="availableCopies"
                className="mb-2 block text-sm font-medium text-gray-800"
              >
                Available Copies
              </label>
              <input
                id="availableCopies"
                name="availableCopies"
                type="number"
                min="0"
                max={form.totalCopies || "0"}
                step="1"
                value={form.availableCopies}
                onChange={handleChange}
                disabled={submitting || success}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-100 disabled:bg-gray-100"
              />
              <p className="mt-1 text-xs text-gray-500">
                Defaults to your total copies; cannot be greater than total.
              </p>
            </div>
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-medium text-gray-800"
            >
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={5}
              maxLength={5000}
              value={form.description}
              onChange={handleChange}
              disabled={submitting || success}
              placeholder="Share a short description of the book (optional)"
              className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-100 disabled:bg-gray-100"
            />
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => router.back()}
              disabled={submitting}
              className="rounded-lg border border-gray-300 px-6 py-3 font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || success}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-700 px-6 py-3 font-semibold text-white transition hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && <Loader2 size={18} className="animate-spin" />}
              {uploadingImage
                ? "Uploading image..."
                : submitting
                  ? "Adding Book..."
                  : "Add Book"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
