import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";

export default async function ProjectStatsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const project = await prisma.project.findUnique({
    where: { id },
    include: { tasks: true },
  });

  if (!project) notFound();

  const total = project.tasks.length;
  const done = project.tasks.filter((t) => t.status === "DONE").length;
  const inProgress = project.tasks.filter((t) => t.status === "IN_PROGRESS").length;
  const todo = project.tasks.filter((t) => t.status === "TODO").length;
  const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;

  const byPriority = {
    HIGH: project.tasks.filter((t) => t.priority === "HIGH").length,
    MEDIUM: project.tasks.filter((t) => t.priority === "MEDIUM").length,
    LOW: project.tasks.filter((t) => t.priority === "LOW").length,
  };

  return (
    <main className="page-shell">
      <Link href={`/projects/${id}`} className="link-action text-sm">
        &larr; Back to board
      </Link>

      <h1 className="mt-4 text-2xl font-semibold text-aphrc-green-dark">
        {project.name} — Stats
      </h1>

      <div className="mt-6 flex flex-wrap gap-4">
        <div className="panel-card min-w-[180px]">
          <p className="text-3xl font-semibold text-aphrc-green-dark">{total}</p>
          <p className="mt-1 text-sm text-muted">Total tasks</p>
        </div>
        <div className="panel-card min-w-[180px]">
          <p className="text-3xl font-semibold text-aphrc-green">{completionRate}%</p>
          <p className="mt-1 text-sm text-muted">Completion rate</p>
        </div>
      </div>

      <h3 className="section-title mt-8 mb-3">By status</h3>
      <div className="space-y-2">
        {[
          { label: "To Do", value: todo, dot: "bg-[var(--muted)]" },
          { label: "In Progress", value: inProgress, dot: "bg-[var(--warning)]" },
          { label: "Done", value: done, dot: "bg-[var(--accent)]" },
        ].map((row) => (
          <div key={row.label} className="flex items-center gap-2 text-sm">
            <span className={`h-2 w-2 rounded-full ${row.dot}`} />
            <span className="w-24 text-[var(--foreground)]">{row.label}</span>
            <span className="text-muted">{row.value}</span>
          </div>
        ))}
      </div>

      <h3 className="section-title mt-6 mb-3">By priority</h3>
      <div className="space-y-2">
        {[
          { label: "High", value: byPriority.HIGH, dot: "bg-red-500" },
          { label: "Medium", value: byPriority.MEDIUM, dot: "bg-[var(--warning)]" },
          { label: "Low", value: byPriority.LOW, dot: "bg-[var(--muted)]" },
        ].map((row) => (
          <div key={row.label} className="flex items-center gap-2 text-sm">
            <span className={`h-2 w-2 rounded-full ${row.dot}`} />
            <span className="w-24 text-[var(--foreground)]">{row.label}</span>
            <span className="text-muted">{row.value}</span>
          </div>
        ))}
      </div>
    </main>
  );
}