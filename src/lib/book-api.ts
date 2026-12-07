
import { getAuthToken } from "./get-token";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8800";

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
  createdAt?: string;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  authenticated = false
): Promise<T> {
  const headers = new Headers(options.headers);

  if (options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (authenticated) {
    const token = await getAuthToken();

    if (!token) {
      throw new Error("Please login before performing this action.");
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

// Get all books
export async function getBooks(search = "") {
  const params = new URLSearchParams();

  if (search.trim()) {
    params.set("search", search.trim());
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

// Get single book
export async function getBook(id: string) {
  return request<ApiResponse<Book>>(`/api/books/${id}`);
}

// Upload book cover image
export async function uploadBookImage(file: File) {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Please login before uploading an image.");
  }

  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(`${API_URL}/api/upload/image`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to upload book image."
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
  return request<ApiResponse<{
    books: Book[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>>(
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

export interface Borrow {
  _id: string;
  userId: string;
  bookId: string;
  bookTitle: string;
  status: "borrowed" | "returned";
  borrowedAt: string;
  returnedAt: string | null;
}

export interface BorrowListResponse {
  borrows: Borrow[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Borrow a book
export async function borrowBook(bookId: string) {
  return request<ApiResponse<Borrow>>(
    "/api/borrows",
    {
      method: "POST",
      body: JSON.stringify({ bookId }),
    },
    true
  );
}

// Get my borrowing history
export async function getMyBorrows(
  page = 1,
  limit = 10
) {
  return request<ApiResponse<BorrowListResponse>>(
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

// Admin: Get all borrowing records
export async function getAllBorrows(
  page = 1,
  limit = 10
) {
  return request<ApiResponse<BorrowListResponse>>(
    `/api/borrows/admin?page=${page}&limit=${limit}`,
    {},
    true
  );
}
