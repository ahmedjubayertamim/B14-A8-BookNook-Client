import type { Metadata } from "next";

export const metadata: Metadata = { title: "All Books" };

export default function BooksLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
