import type { Metadata } from "next";

export const metadata: Metadata = { title: "Add a Book" };

export default function AddBookLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
