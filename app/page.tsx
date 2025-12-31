"use client";

import { useState } from "react";

interface CreatePasteResponse {
  id: string;
  url: string;
}

export default function HomePage() {
  const [content, setContent] = useState("");
  const [ttl, setTtl] = useState("");
  const [maxViews, setMaxViews] = useState("");
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResultUrl(null);
    setLoading(true);

    const payload: {
      content: string;
      ttl_seconds?: number;
      max_views?: number;
    } = { content };

    if (ttl) payload.ttl_seconds = Number(ttl);
    if (maxViews) payload.max_views = Number(maxViews);

    try {
      const res = await fetch("/api/pastes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to create paste");
      }

      const data: CreatePasteResponse = await res.json();
      setResultUrl(data.url);
      setContent("");
      setTtl("");
      setMaxViews("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 700, margin: "40px auto" }}>
      <h1>Pastebin-Lite</h1>

      <form onSubmit={handleSubmit}>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={10}
          style={{ width: "100%" }}
          placeholder="Paste your text here..."
          required
        />

        <div style={{ marginTop: 12 }}>
          <label>
            TTL (seconds, optional):{" "}
            <input
              type="number"
              min="1"
              value={ttl}
              onChange={(e) => setTtl(e.target.value)}
            />
          </label>
        </div>

        <div style={{ marginTop: 8 }}>
          <label>
            Max views (optional):{" "}
            <input
              type="number"
              min="1"
              value={maxViews}
              onChange={(e) => setMaxViews(e.target.value)}
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{ marginTop: 16 }}
        >
          {loading ? "Creating..." : "Create Paste"}
        </button>
      </form>

      {resultUrl && (
        <p style={{ marginTop: 20 }}>
          ✅ Paste created:{" "}
          <a href={resultUrl} target="_blank">
            {resultUrl}
          </a>
        </p>
      )}

      {error && (
        <p style={{ marginTop: 20, color: "red" }}>
          ❌ {error}
        </p>
      )}
    </main>
  );
}
