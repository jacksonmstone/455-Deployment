"use client";

import { useState } from "react";
import Link from "next/link";

export default function ScoringPage() {
  const [status, setStatus] = useState(null); // null | "loading" | "success" | "error"
  const [result, setResult] = useState(null);

  async function runScoring() {
    setStatus("loading");
    setResult(null);
    try {
      const res = await fetch("/api/run-scoring", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setStatus("success");
        setResult(data);
      } else {
        setStatus("error");
        setResult(data);
      }
    } catch (e) {
      setStatus("error");
      setResult({ error: e.message });
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Run Scoring</h1>
      <p className="text-gray-500 text-sm mb-6">
        Triggers the Python inference job (<code>run_inference.py</code>) which
        loads the trained model, scores orders, and writes predictions back to the
        database. The{" "}
        <Link href="/warehouse" className="text-indigo-600 hover:underline">
          Priority Queue
        </Link>{" "}
        will reflect the updated predictions.
      </p>

      <button
        onClick={runScoring}
        disabled={status === "loading"}
        className="bg-orange-500 text-white rounded px-6 py-3 font-semibold hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {status === "loading" ? "Running…" : "Run Scoring"}
      </button>

      {status === "loading" && (
        <p className="mt-4 text-gray-500 text-sm animate-pulse">
          Running inference pipeline, please wait…
        </p>
      )}

      {status === "success" && result && (
        <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-green-800 font-semibold mb-1">Scoring complete!</p>
          {result.count != null && (
            <p className="text-green-700 text-sm mb-2">
              Predictions written: <strong>{result.count}</strong>
            </p>
          )}
          <pre className="text-xs text-green-900 bg-green-100 rounded p-2 overflow-auto whitespace-pre-wrap">
            {result.stdout}
          </pre>
          <Link
            href="/warehouse"
            className="inline-block mt-3 bg-emerald-600 text-white rounded px-4 py-2 text-sm hover:bg-emerald-700"
          >
            View Priority Queue →
          </Link>
        </div>
      )}

      {status === "error" && result && (
        <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 font-semibold mb-1">Scoring failed</p>
          <pre className="text-xs text-red-900 bg-red-100 rounded p-2 overflow-auto whitespace-pre-wrap">
            {result.error}
            {result.stderr && "\n" + result.stderr}
          </pre>
        </div>
      )}
    </div>
  );
}
