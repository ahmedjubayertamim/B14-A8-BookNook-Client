import type { Metadata } from "next";

export const metadata: Metadata = { title: "Authentication Check" };

export default function AuthCheckLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
