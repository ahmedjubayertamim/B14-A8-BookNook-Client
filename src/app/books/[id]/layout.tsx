import type { Metadata } from "next";

export const metadata: Metadata = { title: "Book Details" };

export default function BookDetailsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
