
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Menu,
  LogOut,
  Library,
  BookMarked,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

import { authClient } from "@/lib/auth-client";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Browse Books", href: "/books" },
  { name: "My Books", href: "/my-books" },
  { name: "My Borrows", href: "/my-borrows" },
];

export default function Navbar() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const handleSignout = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="rounded-xl bg-amber-700 p-2 text-white">
            <BookOpen size={25} />
          </div>

          <span className="text-2xl font-bold tracking-tight text-gray-900">
            Book<span className="text-amber-700">Nook</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-sm font-medium text-gray-600 transition hover:text-amber-700"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {!isPending && (
            session ? (
              <Button
                variant="outline"
                onClick={handleSignout}
                className="gap-2"
              >
                <LogOut size={16} />
                Sign Out
              </Button>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  className="rounded-lg bg-amber-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-800"
                >
                  Get Started
                </Link>
              </>
            )
          )}
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden">
          <Sheet>
            <SheetTrigger
              render={
                <Button variant="ghost" size="icon">
                  <Menu size={24} />
                </Button>
              }
            />

            <SheetContent side="right" className="w-80">
              <div className="mt-10 flex flex-col gap-6">

                <Link
                  href="/"
                  className="flex items-center gap-2 text-xl font-bold"
                >
                  <BookOpen className="text-amber-700" />
                  BookNook
                </Link>

                <div className="flex flex-col gap-5 border-t pt-6">
                  {navLinks.map((link) => (
                    <Link
                      key={link.name}
                      href={link.href}
                      className="font-medium text-gray-700 hover:text-amber-700"
                    >
                      {link.name}
                    </Link>
                  ))}
                </div>

                <div className="flex flex-col gap-3 border-t pt-6">
                  {!isPending && (
                    session ? (
                      <Button
                        variant="outline"
                        onClick={handleSignout}
                        className="gap-2"
                      >
                        <LogOut size={16} />
                        Sign Out
                      </Button>
                    ) : (
                      <>
                        <Link
                          href="/login"
                          className="rounded-lg border px-4 py-2.5 text-center font-medium"
                        >
                          Login
                        </Link>

                        <Link
                          href="/register"
                          className="rounded-lg bg-amber-700 px-4 py-2.5 text-center font-medium text-white"
                        >
                          Get Started
                        </Link>
                      </>
                    )
                  )}
                </div>

              </div>
            </SheetContent>
          </Sheet>
        </div>

      </nav>
    </header>
  );
}
