"use client";

export default function ProjectError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main style={{ padding: "2rem" }}>
      <h1>Couldn't load this project</h1>
      <p style={{ color: "#888", marginTop: "0.5rem" }}>
        {error.message || "An unexpected error occurred."}
      </p>
      <button onClick={() => reset()} style={{ marginTop: "1rem" }}>
        Try again
      </button>
    </main>
  );
}