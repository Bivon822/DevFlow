"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main style={{ padding: "2rem" }}>
      <h1>Something went wrong</h1>
      <p style={{ color: "#888", marginTop: "0.5rem" }}>
        Please try again, or go back to your projects.
      </p>
      <button onClick={() => reset()} style={{ marginTop: "1rem" }}>
        Try again
      </button>
    </main>
  );
}