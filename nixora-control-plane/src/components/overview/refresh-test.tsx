"use client";

import { useState } from "react";
import { refreshSession } from "@/lib/api";

export function RefreshTest() {
  const [message, setMessage] = useState("Not tested");
  const [loading, setLoading] = useState(false);

  async function handleTest() {
    setLoading(true);
    setMessage("Testing refresh...");

    try {
      await refreshSession();
      setMessage("Refresh function successful!");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Refresh failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-4">
      <button
        onClick={handleTest}
        disabled={loading}
        className="rounded-md border px-4 py-2 text-sm"
      >
        {loading ? "Testing..." : "Test Refresh Function"}
      </button>

      <p className="mt-2 text-sm">{message}</p>
    </div>
  );
}
