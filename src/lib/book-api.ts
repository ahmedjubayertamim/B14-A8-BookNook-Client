
import { getAuthToken } from "./get-token";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8800";

// ==============================
// BOOK TYPES
// ==============================

export interface Book {
  _id: string;
  title: string;
  author: string;
  description?: string;
  category: string;
  isbn?: string;
  coverImage?: string;
  publishedYear?: number;
  totalCopies: number;
  availableCopies: number;
  createdBy?: string;
  createdByName?: string;
  createdByEmail?: string;
  createdAt?: string;
}

// ==============================
// API RESPONSE
// ==============================

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

// ==============================
// COMMON API REQUEST
// ==============================

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  authenticated = false
): Promise<T> {
  const headers = new Headers(options.headers);

  if (
    options.body &&
    !(options.body instanceof FormData)
  ) {
    headers.set("Content-Type", "application/json");
  }

  if (authenticated) {
    const token = await getAuthToken();

    if (!token) {
      throw new Error(
        "Please login before performing this action."
      );
    }

    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message ||
        result.errors?.title ||
        "Something went wrong."
    );
  }

  return result;
}

// ==============================
// BOOK API
// ==============================

// Get all books with search and category filter

export async function getBooks(
  search = "",
  category = "",
  page = 1,
  limit = 10
) {
  const params = new URLSearchParams();

  params.set("page", String(page));
  params.set("limit", String(limit));

  if (search.trim()) {
    params.set("search", search.trim());
  }

  if (category.trim()) {
    params.set("category", category.trim());
  }

  const query = params.toString();

  return request<
    ApiResponse<{
      books: Book[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>
  >(`/api/books${query ? `?${query}` : ""}`);
}

// Get single book by ID

export async function getBook(id: string) {
  return request<ApiResponse<Book>>(
    `/api/books/${id}`
  );
}

// Upload book cover image

export async function uploadBookImage(file: File) {
  const token = await getAuthToken();

  if (!token) {
    throw new Error(
      "Please login before uploading an image."
    );
  }

  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(
    `${API_URL}/api/upload/image`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
      cache: "no-store",
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        "Failed to upload book image."
    );
  }

  return result as ApiResponse<{
    imageUrl: string;
    displayUrl: string;
  }>;
}

// Get books created by logged-in user

export async function getMyBooks(
  page = 1,
  limit = 10
) {
  return request<
    ApiResponse<{
      books: Book[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>
  >(
    `/api/books/my-books?page=${page}&limit=${limit}`,
    {},
    true
  );
}

// Create book

export async function createBook(
  book: Omit<Book, "_id" | "createdAt">
) {
  return request<ApiResponse<Book>>(
    "/api/books",
    {
      method: "POST",
      body: JSON.stringify(book),
    },
    true
  );
}

// Update book

export async function updateBook(
  id: string,
  book: Partial<Book>
) {
  return request<ApiResponse<Book>>(
    `/api/books/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify(book),
    },
    true
  );
}

// Delete book

export async function deleteBook(id: string) {
  return request<ApiResponse<null>>(
    `/api/books/${id}`,
    {
      method: "DELETE",
    },
    true
  );
}

// ==============================
// BORROW TYPES
// ==============================

export interface Borrow {
  _id: string;
  userId: string;
  bookId: string;
  bookTitle: string;
  bookImage?: string;
  userEmail?: string;

  studentName?: string;
  studentEmail?: string;

  status: "borrowed" | "returned";
  borrowedAt: string;
  returnDate?: string;
  returnedAt: string | null;
}

export interface BorrowListResponse {
  borrows: Borrow[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ==============================
// BORROW API
// ==============================

// Borrow a book

export async function borrowBook(bookId: string, returnDate: string) {
  return request<ApiResponse<Borrow>>(
    "/api/borrows",
    {
      method: "POST",
      body: JSON.stringify({ bookId, returnDate }),
    },
    true
  );
}

// Get my borrowing history

export async function getMyBorrows(
  page = 1,
  limit = 10
) {
  return request<
    ApiResponse<BorrowListResponse>
  >(
    `/api/borrows?page=${page}&limit=${limit}`,
    {},
    true
  );
}

// Return a borrowed book

export async function returnBook(id: string) {
  return request<ApiResponse<null>>(
    `/api/borrows/${id}`,
    {
      method: "DELETE",
    },
    true
  );
}

// ==============================
// ADMIN BORROW API
// ==============================

// Get all borrowing records

export async function getAllBorrows(
  page = 1,
  limit = 10,
  search = "",
  status = ""
) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (search.trim()) {
    params.set("search", search.trim());
  }

  if (status) {
    params.set("status", status);
  }

  return request<
    ApiResponse<BorrowListResponse>
  >(
    `/api/borrows/admin?${params.toString()}`,
    {},
    true
  );
}
