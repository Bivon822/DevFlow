import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { SearchBox } from "@/components/search-box";

const PAGE_SIZE = 5;

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const user = await getCurrentUser();
  const { page: pageRaw, q } = await searchParams;
  const page = Math.max(1, parseInt(pageRaw ?? "1", 10) || 1);

  const normalizedQuery = q?.trim();

  const whereClause = {
    userId: user.id,
    ...(normalizedQuery
      ? { project: { name: { contains: normalizedQuery, mode: "insensitive" as const } } }
      : {}),
  };

  const totalCount = await prisma.projectMember.count({ where: whereClause });

  const memberships = await prisma.projectMember.findMany({
    where: whereClause,
    include: { project: true },
    orderBy: { project: { createdAt: "desc" } },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return (
    <main className="page-shell">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-aphrc-green-dark">Your Projects</h1>
        <Link href="/projects/new" className="btn text-sm no-underline">
          + New Project
        </Link>
      </div>

      <div className="panel-card">
        <SearchBox placeholder="Search projects..." />

        {memberships.length === 0 ? (
          <p className="mt-8 text-muted">No projects found.</p>
        ) : (
          <>
            <ul className="mt-6 space-y-3">
              {memberships.map(({ project }) => (
                <li key={project.id} className="rounded-2xl border border-[var(--border)] bg-[var(--panel-2)] px-4 py-4">
                  <Link
                    href={`/projects/${project.id}`}
                    className="text-lg font-semibold text-aphrc-green-dark no-underline transition-colors hover:text-[var(--accent)]"
                  >
                    {project.name}
                  </Link>
                  {project.description && (
                    <p className="mt-1 text-sm text-muted">{project.description}</p>
                  )}
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              {page > 1 && (
                <Link
                  href={`/projects?page=${page - 1}${normalizedQuery ? `&q=${encodeURIComponent(normalizedQuery)}` : ""}`}
                  className="link-action text-sm"
                >
                  &larr; Previous
                </Link>
              )}
              <span className="text-sm text-muted">
                Page {page} of {totalPages}
              </span>
              {page < totalPages && (
                <Link
                  href={`/projects?page=${page + 1}${normalizedQuery ? `&q=${encodeURIComponent(normalizedQuery)}` : ""}`}
                  className="link-action text-sm"
                >
                  Next &rarr;
                </Link>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
}