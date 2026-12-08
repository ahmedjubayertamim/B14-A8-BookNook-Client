import type { Metadata } from "next";

export const metadata: Metadata = { title: "Borrow Management" };

export default function AdminBorrowsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
