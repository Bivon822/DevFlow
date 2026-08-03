import type { Metadata } from "next";
import Link from "next/link";
import { auth, signOut } from "@/auth";
import "./globals.css";

export const metadata: Metadata = {
  title: "DevFlow",
  description: "A lean project management tool for developers",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <html lang="en">
      <body>
        <nav className="sticky top-0 z-50 flex items-center justify-between border-b border-[var(--border)] bg-white/80 px-8 py-4 shadow-sm backdrop-blur-sm">
          <Link href="/projects" className="text-lg font-semibold text-aphrc-green-dark no-underline">
            DevFlow
          </Link>

          {session?.user ? (
            <form
              action={async () => {
                "use server";
                await signOut();
              }}
              className="flex items-center gap-4"
            >
              <span className="text-sm text-muted">
                {session.user.name ?? session.user.email}
              </span>
              <button type="submit" className="btn btn-secondary px-3 py-2 text-sm">
                Sign out
              </button>
            </form>
          ) : (
            <Link href="/api/auth/signin" className="link-action text-sm">
              Sign in
            </Link>
          )}
        </nav>

        {children}
      </body>
    </html>
  );
}