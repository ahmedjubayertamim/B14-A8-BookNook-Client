
"use client";

import Link from "next/link";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  Book,
  createBook,
  getBooks,
  uploadBookImage,
} from "@/lib/book-api";

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");

  const [form, setForm] = useState({
    title: "",
    author: "",
    category: "",
    isbn: "",
    description: "",
    totalCopies: 1,
  });

  // Load Books
  const loadBooks = useCallback(async (query = "") => {
    try {
      setLoading(true);
      setError("");

      const response = await getBooks(query);
      setBooks(response.data.books);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load books."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBooks();
  }, [loadBooks]);

  // Clean up image preview
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // Handle Form Input
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        name === "totalCopies" ? Number(value) : value,
    }));
  };

  // Select Image
  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    setError("");
    setMessage("");
    setUploadedImageUrl("");

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size cannot exceed 5 MB.");
      e.target.value = "";
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // Upload Image
  const handleImageUpload = async () => {
    if (!imageFile) {
      setError("Please select a book cover image first.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      setMessage("");

      const response = await uploadBookImage(imageFile);

      setUploadedImageUrl(response.data.imageUrl);
      setMessage("Book cover uploaded successfully!");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Image upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  // Create Book
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setMessage("");

      if (form.totalCopies < 1) {
        throw new Error("Total copies must be at least 1.");
      }

      if (imageFile && !uploadedImageUrl) {
        throw new Error(
          "Please upload the selected book cover before adding the book."
        );
      }

      await createBook({
        ...form,
        totalCopies: Number(form.totalCopies),
        availableCopies: Number(form.totalCopies),
        ...(uploadedImageUrl
          ? { coverImage: uploadedImageUrl }
          : {}),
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

      setImageFile(null);
      setImagePreview("");
      setUploadedImageUrl("");

      const fileInput = document.getElementById(
        "book-cover"
      ) as HTMLInputElement | null;

      if (fileInput) {
        fileInput.value = "";
      }

      await loadBooks(search);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to add book."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Search Books
  const handleSearch = (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    void loadBooks(search);
  };

  // Clear Search
  const clearSearch = () => {
    setSearch("");
    void loadBooks("");
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-12">

      {/* Page Header */}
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

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Book Information */}
          <div className="grid gap-4 md:grid-cols-2">

            <input
              required
              name="title"
              placeholder="Book title"
              value={form.title}
              onChange={handleChange}
              className="rounded-lg border p-3 outline-none focus:border-indigo-500"
            />

            <input
              required
              name="author"
              placeholder="Author name"
              value={form.author}
              onChange={handleChange}
              className="rounded-lg border p-3 outline-none focus:border-indigo-500"
            />

            <input
              required
              name="category"
              placeholder="Category"
              value={form.category}
              onChange={handleChange}
              className="rounded-lg border p-3 outline-none focus:border-indigo-500"
            />

            <input
              name="isbn"
              placeholder="ISBN"
              value={form.isbn}
              onChange={handleChange}
              className="rounded-lg border p-3 outline-none focus:border-indigo-500"
            />

            <input
              required
              name="totalCopies"
              type="number"
              min="1"
              placeholder="Total copies"
              value={form.totalCopies}
              onChange={handleChange}
              className="rounded-lg border p-3 outline-none focus:border-indigo-500"
            />

          </div>

          {/* Description */}
          <textarea
            name="description"
            placeholder="Book description"
            value={form.description}
            onChange={handleChange}
            className="min-h-24 w-full rounded-lg border p-3 outline-none focus:border-indigo-500"
          />

          {/* Book Cover Upload */}
          <div className="rounded-xl border border-dashed border-gray-300 p-5">

            <h3 className="mb-2 font-semibold text-gray-900">
              Book Cover Image
            </h3>

            <p className="mb-4 text-sm text-gray-500">
              Select JPG, PNG or WEBP. Maximum file size 5 MB.
            </p>

            <input
              id="book-cover"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="block w-full text-sm text-gray-600 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
            />

            {/* Image Preview */}
            {imagePreview && (
              <div className="mt-5">

                <div className="relative h-64 w-48 overflow-hidden rounded-lg border bg-gray-50">
                  <Image
                    src={imagePreview}
                    alt="Book cover preview"
                    fill
                    unoptimized
                    className="object-contain"
                    sizes="192px"
                  />
                </div>

                <p className="mt-2 text-sm text-gray-500">
                  {imageFile?.name}
                </p>

                {/* Upload Button */}
                <button
                  type="button"
                  onClick={handleImageUpload}
                  disabled={uploading || submitting || !!uploadedImageUrl}
                  className="mt-4 rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {uploading
                    ? "Uploading Image..."
                    : uploadedImageUrl
                      ? "Image Uploaded"
                      : "Upload Image"}
                </button>

                {uploadedImageUrl && (
                  <p className="mt-3 text-sm font-medium text-green-600">
                    Image successfully uploaded to ImgBB.
                  </p>
                )}

              </div>
            )}

          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting || uploading}
            className="rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "Adding Book..." : "Add Book"}
          </button>

        </form>
      </section>

      {/* Success Message */}
      {message && (
        <div className="mb-5 rounded-lg bg-green-50 p-3 text-green-700">
          {message}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-5 rounded-lg bg-red-50 p-3 text-red-700">
          {error}
        </div>
      )}

      {/* Search */}
      <form
        onSubmit={handleSearch}
        className="mb-8 flex flex-col gap-3 sm:flex-row"
      >

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title, author or ISBN..."
          className="w-full rounded-lg border p-3 outline-none focus:border-indigo-500"
        />

        <div className="flex gap-2">

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-gray-900 px-6 py-3 text-white hover:bg-gray-700 disabled:opacity-50"
          >
            Search
          </button>

          {search && (
            <button
              type="button"
              onClick={clearSearch}
              className="rounded-lg border px-5 py-3 text-gray-700 hover:bg-gray-50"
            >
              Clear
            </button>
          )}

        </div>
      </form>

      {/* Books Header */}
      <div className="mb-5">
        <h2 className="text-xl font-semibold">
          All Books ({books.length})
        </h2>
      </div>

      {/* Loading */}
      {loading ? (

        <div className="py-10 text-center text-gray-500">
          Loading books...
        </div>

      ) : books.length === 0 ? (

        <div className="rounded-xl border border-dashed p-12 text-center">
          <h3 className="text-lg font-semibold">
            No books found
          </h3>

          <p className="mt-2 text-gray-500">
            Add your first book to get started.
          </p>
        </div>

      ) : (

        /* Books Grid */
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

          {books.map((book) => (

            <article
              key={book._id}
              className="flex flex-col rounded-xl border bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >

              {/* Book Cover */}
              {book.coverImage && (
                <div className="relative mb-4 h-56 w-full overflow-hidden rounded-lg bg-gray-50">
                  <Image
                    src={book.coverImage}
                    alt={book.title}
                    fill
                    unoptimized
                    className="object-contain"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                </div>
              )}

              <span className="text-sm font-medium text-indigo-600">
                {book.category}
              </span>

              <h3 className="mt-3 text-xl font-semibold text-gray-900">
                {book.title}
              </h3>

              <p className="mt-2 text-gray-600">
                By {book.author}
              </p>

              {book.description && (
                <p className="mt-3 line-clamp-3 text-sm text-gray-500">
                  {book.description}
                </p>
              )}

              <div className="mt-5 border-t pt-4 text-sm text-gray-600">

                <p>
                  ISBN: {book.isbn || "Not provided"}
                </p>

                <p className="mt-2">
                  Available: {book.availableCopies} / {book.totalCopies}
                </p>

                <p
                  className={`mt-2 font-medium ${
                    book.availableCopies > 0
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {book.availableCopies > 0
                    ? "Available"
                    : "Out of Stock"}
                </p>

              </div>

              <Link
                href={`/books/${book._id}`}
                className="mt-5 inline-block rounded-lg bg-indigo-600 px-5 py-2.5 text-center text-sm font-medium text-white transition hover:bg-indigo-700"
              >
                View Details
              </Link>

            </article>

          ))}

        </div>

      )}

    </main>
  );
}
