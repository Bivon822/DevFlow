import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { updateProjectDetails, deleteProject, removeMember, leaveProject } from "./actions";
import { InviteForm } from "./invite-form";
import { getCurrentUser } from "@/lib/current-user";
import { DeleteProjectButton } from "./delete-project-button";
import { RemoveMemberButton } from "./remove-member-button";
import { LeaveProjectButton } from "./leave-project-button";
import { ProjectBoardShell } from "./project-board-shell";
import { buildTaskSearchWhere } from "./task-search";

export default async function ProjectDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ assignee?: string; priority?: string; q?: string }>;
}) {
  const { id } = await params;
  const { assignee, priority, q } = await searchParams;
  const user = await getCurrentUser();

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      tasks: {
        where: {
          ...(assignee ? { assigneeId: assignee } : {}),
          ...(priority ? { priority: priority as "LOW" | "MEDIUM" | "HIGH" } : {}),
          ...(q ? buildTaskSearchWhere(q) : {}),
        },
        orderBy: { createdAt: "desc" },
        take: 25,
      },
      members: { include: { user: true } },
      activities: {
        include: { user: true },
        orderBy: { createdAt: "desc" },
        take: 20,
      },
    },
  });

  if (!project) notFound();

  const isMember = project.members.some((m) => m.userId === user.id);
  if (!isMember) notFound();

  const currentMembership = project.members.find((m) => m.userId === user.id);
  const isOwner = currentMembership?.role === "OWNER";

  return (
    <main className="page-shell">
      <form action={updateProjectDetails} className="mb-3 rounded-2xl border border-[var(--border)] bg-white/70 p-4 shadow-sm">
        <input type="hidden" name="projectId" value={project.id} />
        <input
          name="name"
          defaultValue={project.name}
          required
          className="w-full border-none bg-transparent p-0 text-2xl font-semibold text-aphrc-green-dark shadow-none focus:border-none"
        />
        <textarea
          name="description"
          defaultValue={project.description ?? ""}
          rows={1}
          className="mt-1 w-full resize-none border-none bg-transparent p-0 text-sm text-muted shadow-none"
        />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="submit" className="btn text-sm">
            Save
          </button>
          <Link href={`/projects/${project.id}/stats`} className="link-action text-sm">
            View stats
          </Link>
        </div>
      </form>

      {isOwner && (
        <form action={deleteProject} className="mb-6">
          <input type="hidden" name="projectId" value={project.id} />
          <DeleteProjectButton />
        </form>
      )}

      <section className="panel-card mb-8">
        <h3 className="section-title mb-3">Members</h3>
        <ul className="space-y-2">
          {project.members.map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--panel-2)] px-3 py-2 text-sm">
              <span className="text-[var(--foreground)]">
                {m.user.name ?? m.user.email}{" "}
                <span className="text-muted">— {m.role}</span>
              </span>
              {isOwner && m.role !== "OWNER" && (
                <form action={removeMember}>
                  <input type="hidden" name="projectId" value={project.id} />
                  <input type="hidden" name="memberUserId" value={m.userId} />
                  <RemoveMemberButton />
                </form>
              )}
            </li>
          ))}
        </ul>

        <div className="mt-3">
          <InviteForm projectId={project.id} />
        </div>

        {!isOwner && (
          <form action={leaveProject} className="mt-3">
            <input type="hidden" name="projectId" value={project.id} />
            <LeaveProjectButton />
          </form>
        )}
      </section>

      <ProjectBoardShell
        projectId={project.id}
        initialTasks={project.tasks}
        initialActivities={project.activities}
        members={project.members}
        assigneeFilter={assignee}
        priorityFilter={priority}
        searchQuery={q}
      />
    </main>
  );
}