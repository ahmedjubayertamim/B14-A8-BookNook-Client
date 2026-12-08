"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";

export default function OAuthFeedback() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error")?.toLowerCase().replaceAll(" ", "_");
  const linked = searchParams.get("googleLinked");
  const linkError = searchParams.get("googleLinkError");

  if (error === "account_not_linked") {
    return (
      <div
        role="alert"
        className="mx-auto mt-6 max-w-7xl rounded-xl border border-amber-300 bg-amber-50 px-6 py-4 text-amber-950"
      >
        <p className="font-semibold">
          This Google email already has a BookNook account.
        </p>
        <p className="mt-1 text-sm">
          Sign in with that account&apos;s email and password first, then choose
          “Link Google Account” from your profile menu. This keeps accounts from
          being linked without your permission.
        </p>
        <Link
          href="/login"
          className="mt-3 inline-block text-sm font-semibold text-amber-800 underline"
        >
          Sign in with email
        </Link>
      </div>
    );
  }

  if (linked === "success") {
    return (
      <div
        role="status"
        className="mx-auto mt-6 max-w-7xl rounded-xl border border-green-200 bg-green-50 px-6 py-4 text-green-800"
      >
        Google is now linked to your BookNook account. You can use Google the
        next time you sign in.
      </div>
    );
  }

  if (linkError) {
    return (
      <div
        role="alert"
        className="mx-auto mt-6 max-w-7xl rounded-xl border border-red-200 bg-red-50 px-6 py-4 text-red-800"
      >
        Google could not be linked. Make sure you are signed in to the
        BookNook account that uses the same email, then try again.
      </div>
    );
  }

  return null;
}
