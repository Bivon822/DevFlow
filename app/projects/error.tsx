"use client";

export default function ProjectsError({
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
        We couldn't load your projects. This is usually temporary.
      </p>
      <button onClick={() => reset()} style={{ marginTop: "1rem" }}>
        Try again
      </button>
    </main>
  );
}