import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { GitHubSignInButton } from "./github-button";

export const metadata: Metadata = {
  title: "Sign in · DevFlow",
};

const HIGHLIGHTS = [
  "No new password to remember: your GitHub account is your DevFlow account.",
  "Sign in once and teammates can invite you to their projects by your email.",
  "Pick up where you left off: your projects, Kanban boards, tasks and activity.",
];

const ERROR_MESSAGES: Record<string, string> = {
  OAuthAccountNotLinked:
    "This email is already linked to another sign-in method. Use the account you signed in with originally.",
  AccessDenied: "Access was denied. Please try again.",
};

const DEFAULT_ERROR = "Something went wrong while signing in with GitHub. Please try again.";

// Only allow relative in-app paths so the redirect can't be pointed at another site.
function safeRedirect(callbackUrl: string | undefined) {
  if (callbackUrl && callbackUrl.startsWith("/") && !callbackUrl.startsWith("//")) {
    return callbackUrl;
  }
  return "/projects";
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) {
  const { callbackUrl, error } = await searchParams;
  const redirectTo = safeRedirect(callbackUrl);

  const session = await auth();
  if (session?.user) {
    redirect(redirectTo);
  }

  const errorMessage = error ? (ERROR_MESSAGES[error] ?? DEFAULT_ERROR) : null;

  return (
    <main className="grid min-h-[calc(100vh-65px)] lg:grid-cols-2">
      {/* Brand panel */}
      <section className="flex flex-col justify-between gap-12 bg-[var(--accent-dark)] px-8 py-10 text-white sm:px-12">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)]">
            <BoardIcon />
          </span>
          <span className="text-xl font-semibold">DevFlow</span>
        </div>

        <div className="max-w-lg">
          <h2 className="text-4xl font-bold leading-tight text-white sm:text-5xl">
            Your Projects, Your Team, One Sign-In
          </h2>
          <ul className="mt-10 space-y-6">
            {HIGHLIGHTS.map((text) => (
              <li key={text} className="flex items-start gap-4">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]">
                  <CheckIcon />
                </span>
                <span className="text-base leading-relaxed text-white/90">{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sm text-white/70">A learning project built with Next.js.</p>
      </section>

      {/* Sign-in panel */}
      <section className="flex items-center justify-center bg-white px-6 py-12">
        <div className="w-full max-w-md">
          <p className="section-title">Welcome</p>
          <h1 className="mt-3 text-4xl font-bold">Sign in to DevFlow</h1>
          <p className="mt-3 leading-relaxed text-[var(--foreground)]/80">
            Continue with your GitHub account to open your projects.
          </p>

          {errorMessage && (
            <p
              role="alert"
              className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {errorMessage}
            </p>
          )}

          <GitHubSignInButton redirectTo={redirectTo} />

          <div className="mt-8 flex gap-3 rounded-xl border border-[var(--border)] bg-[var(--accent-soft)] px-4 py-4 text-sm leading-relaxed text-[var(--foreground)]/80">
            <LockIcon />
            <p className="m-0">
              DevFlow only asks GitHub for your name, avatar and email address. It never reads or
              writes your repositories.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

function BoardIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
      <path d="M5 4v10M12 4v16M19 4v6" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12l5 5L20 7" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg className="mt-0.5 shrink-0 text-[var(--accent-dark)]" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}
