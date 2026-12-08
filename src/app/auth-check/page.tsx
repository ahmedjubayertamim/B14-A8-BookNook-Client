
"use client";

import { useState } from "react";
import { getAuthToken } from "@/lib/get-token";

export default function AuthCheckPage() {
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const checkAdmin = async () => {
    try {
      setLoading(true);
      setResult("");

      const token = await getAuthToken();

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8800"}/api/test/profile`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      setResult(JSON.stringify(data, null, 2));
    } catch (error) {
      setResult(
        error instanceof Error ? error.message : "Authentication failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-2xl px-6 py-20">
      <h1 className="text-3xl font-bold">
        Admin Authentication Check
      </h1>

      <p className="mt-3 text-gray-600">
        Verify the logged-in user&apos;s JWT and role.
      </p>

      <button
        onClick={checkAdmin}
        disabled={loading}
        className="mt-6 rounded-lg bg-amber-700 px-6 py-3 text-white"
      >
        {loading ? "Checking..." : "Verify Authentication"}
      </button>

      {result && (
        <pre className="mt-6 overflow-auto rounded-lg bg-gray-100 p-5 text-sm">
          {result}
        </pre>
      )}
    </main>
  );
}
