
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Menu,
  LogOut,
  User,
  ChevronDown,
  Library,
  PlusCircle,
  BookMarked,
  Link2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

import { authClient } from "@/lib/auth-client";

const publicLinks = [
  { name: "Home", href: "/" },
  { name: "Browse Books", href: "/books", icon: Library },
];

const privateLinks = [
  { name: "Add Book", href: "/add-book", icon: PlusCircle },
  { name: "My Books", href: "/my-books", icon: Library },
  { name: "My Borrows", href: "/my-borrows", icon: BookMarked },
];

export default function Navbar() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [profileOpen, setProfileOpen] = useState(false);
  const [linkingGoogle, setLinkingGoogle] = useState(false);
  const [linkGoogleError, setLinkGoogleError] = useState("");

  const user = session?.user;

  const handleSignout = async () => {
    await authClient.signOut();

    setProfileOpen(false);
    router.push("/");
    router.refresh();
  };

  const handleLinkGoogle = async () => {
    setLinkingGoogle(true);
    setLinkGoogleError("");

    try {
      const { error } = await authClient.linkSocial({
        provider: "google",
        callbackURL: `${window.location.origin}/?googleLinked=success`,
        errorCallbackURL: `${window.location.origin}/?googleLinkError=failed`,
      });

      if (error) {
        setLinkGoogleError(
          "Google could not be linked. Sign in again and retry."
        );
        setLinkingGoogle(false);
      }
    } catch {
      setLinkGoogleError(
        "Google could not be linked. Sign in again and retry."
      );
      setLinkingGoogle(false);
    }
  };

  const userInitial =
    user?.name?.charAt(0).toUpperCase() || "U";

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
        <div className="hidden items-center gap-7 md:flex">
          {publicLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-sm font-medium text-gray-600 transition hover:text-amber-700"
            >
              {link.name}
            </Link>
          ))}

          {!isPending &&
            user &&
            privateLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-sm font-medium text-gray-600 transition hover:text-amber-700"
              >
                {link.name}
              </Link>
            ))}
        </div>

        {/* Desktop Authentication */}
        <div className="hidden items-center gap-3 md:flex">

          {isPending ? (
            <div className="h-9 w-24 animate-pulse rounded-lg bg-gray-100" />
          ) : user ? (
            <div className="relative">

              <button
                type="button"
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 rounded-full border border-gray-200 p-1.5 pr-3 transition hover:bg-gray-50"
              >
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name || "User"}
                    className="h-9 w-9 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-700 font-semibold text-white">
                    {userInitial}
                  </div>
                )}

                <span className="max-w-32 truncate text-sm font-semibold text-gray-800">
                  {user.name}
                </span>

                <ChevronDown size={16} />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-14 z-50 w-64 rounded-xl border border-gray-200 bg-white p-3 shadow-xl">

                  <div className="border-b border-gray-100 px-3 py-3">
                    <p className="font-semibold text-gray-900">
                      {user.name}
                    </p>

                    <p className="mt-1 truncate text-xs text-gray-500">
                      {user.email}
                    </p>
                  </div>

                  <Link
                    href="/"
                    onClick={() => setProfileOpen(false)}
                    className="mt-2 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    <User size={17} />
                    My Profile
                  </Link>

                  <button
                    type="button"
                    onClick={handleLinkGoogle}
                    disabled={linkingGoogle}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                  >
                    <Link2 size={17} />
                    {linkingGoogle ? "Connecting Google..." : "Link Google Account"}
                  </button>

                  {linkGoogleError && (
                    <p role="alert" className="px-3 py-2 text-xs text-red-600">
                      {linkGoogleError}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={handleSignout}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut size={17} />
                    Sign Out
                  </button>

                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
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

                <div className="flex flex-col gap-4 border-t pt-6">

                  {publicLinks.map((link) => (
                    <Link
                      key={link.name}
                      href={link.href}
                      className="font-medium text-gray-700 transition hover:text-amber-700"
                    >
                      {link.name}
                    </Link>
                  ))}

                  {!isPending &&
                    user &&
                    privateLinks.map((link) => (
                      <Link
                        key={link.name}
                        href={link.href}
                        className="font-medium text-gray-700 transition hover:text-amber-700"
                      >
                        {link.name}
                      </Link>
                    ))}

                </div>

                <div className="flex flex-col gap-3 border-t pt-6">

                  {isPending ? (
                    <p className="text-sm text-gray-500">
                      Loading account...
                    </p>
                  ) : user ? (
                    <>
                      <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-3">

                        {user.image ? (
                          <img
                            src={user.image}
                            alt={user.name || "User"}
                            className="h-10 w-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-700 font-semibold text-white">
                            {userInitial}
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="truncate font-semibold text-gray-900">
                            {user.name}
                          </p>

                          <p className="truncate text-xs text-gray-500">
                            {user.email}
                          </p>
                        </div>

                      </div>

                      <Button
                        variant="outline"
                        onClick={handleLinkGoogle}
                        disabled={linkingGoogle}
                        className="justify-start gap-2"
                      >
                        <Link2 size={16} />
                        {linkingGoogle
                          ? "Connecting Google..."
                          : "Link Google Account"}
                      </Button>

                      {linkGoogleError && (
                        <p role="alert" className="text-sm text-red-600">
                          {linkGoogleError}
                        </p>
                      )}

                      <Button
                        variant="outline"
                        onClick={handleSignout}
                        className="gap-2"
                      >
                        <LogOut size={16} />
                        Sign Out
                      </Button>
                    </>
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