"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const tokenError = searchParams.get("error");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!success) return;

    const timeout = window.setTimeout(() => {
      router.replace("/login?passwordReset=success");
    }, 2000);

    return () => window.clearTimeout(timeout);
  }, [router, success]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading || !token) return;

    setError("");

    if (
      newPassword.length < 6 ||
      !/[A-Z]/.test(newPassword) ||
      !/[a-z]/.test(newPassword)
    ) {
      const message =
        "Use at least 6 characters, including one uppercase and one lowercase letter.";
      setError(message);
      toast.error(message);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("The passwords do not match.");
      toast.error("The passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { error: resetError } = await authClient.resetPassword({
        newPassword,
        token,
      });

      if (resetError) {
        setError(
          "This reset link is invalid or has expired. Request a new password reset link."
        );
        toast.error("This reset link is invalid or has expired.");
        return;
      }

      setSuccess(true);
      toast.success("Your password has been reset.");
    } catch {
      setError(
        "We could not reset your password. The link may be invalid or expired; request a new one and try again."
      );
      toast.error("We could not reset your password. Request a new link and try again.");
    } finally {
      setLoading(false);
    }
  };

  const invalidToken = !token || tokenError === "INVALID_TOKEN";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#faf9f6] px-4">
      <div className="w-full max-w-md rounded-2xl border bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-gray-900">
          Reset Password
        </h1>

        {invalidToken ? (
          <>
            <p className="mt-3 text-gray-600">
              This password reset link is invalid or has expired. Request a
              new link to continue.
            </p>
            <Link
              href="/forgot-password"
              className="mt-6 inline-block rounded-lg bg-amber-700 px-5 py-3 font-semibold text-white hover:bg-amber-800"
            >
              Request a New Link
            </Link>
          </>
        ) : success ? (
          <div
            role="status"
            className="mt-6 rounded-lg bg-green-50 p-4 text-green-700"
          >
            Your password has been reset. Redirecting you to Login...
          </div>
        ) : (
          <>
            <p className="mt-3 text-gray-600">
              Choose a new password for your BookNook account.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="new-password"
                  className="mb-2 block text-sm font-medium"
                >
                  New Password
                </label>
                <input
                  id="new-password"
                  name="newPassword"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className="w-full rounded-lg border px-4 py-3 outline-none focus:border-amber-600"
                />
              </div>

              <div>
                <label
                  htmlFor="confirm-password"
                  className="mb-2 block text-sm font-medium"
                >
                  Confirm Password
                </label>
                <input
                  id="confirm-password"
                  name="confirmPassword"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="w-full rounded-lg border px-4 py-3 outline-none focus:border-amber-600"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-amber-700 px-5 py-3 font-semibold text-white hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Resetting..." : "Reset Password"}
              </button>
            </form>
          </>
        )}

        <div className="mt-6 text-center">
          <Link
            href="/login"
            className="text-sm font-medium text-amber-700 hover:underline"
          >
            Back to Login
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#faf9f6] px-4">
          Loading password reset...
        </main>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
