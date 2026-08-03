export function formatRelativeTime(date: Date | string): string {
  const normalizedDate = typeof date === "string" ? new Date(date) : date;

  if (!(normalizedDate instanceof Date) || Number.isNaN(normalizedDate.getTime())) {
    return "just now";
  }

  const now = new Date();
  const seconds = Math.floor((now.getTime() - normalizedDate.getTime()) / 1000);

  if (seconds < 60) return "just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;

  return normalizedDate.toLocaleDateString("en", { year: "numeric", month: "short", day: "numeric" });
}