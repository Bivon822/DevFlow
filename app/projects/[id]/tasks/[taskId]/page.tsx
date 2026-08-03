import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { addComment, updateTaskDetails, deleteTask } from "./actions";
import { DeleteTaskButton } from "./delete-task-button";

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string; taskId: string }>;
}) {
  const { id: projectId, taskId } = await params;

  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: {
      comments: {
        include: { author: true },
        orderBy: { createdAt: "asc" },
      },
      assignee: true,
      project: {
        include: {
          members: { include: { user: true } },
        },
      },
    },
  });

  if (!task) notFound();

  const statusStyles: Record<string, string> = {
    TODO: "bg-[var(--accent-soft)] text-[var(--accent-dark)]",
    IN_PROGRESS: "bg-[var(--warning)]/20 text-amber-700",
    DONE: "bg-emerald-100 text-emerald-700",
  };

  return (
    <main className="page-shell">
      <Link href={`/projects/${projectId}`} className="link-action text-sm">
        &larr; Back to board
      </Link>

      <div className="mt-4 mb-2">
        <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[task.status]}`}>
          {task.status.replace("_", " ")}
        </span>
      </div>

      <form action={updateTaskDetails} className="panel-card">
        <input type="hidden" name="taskId" value={task.id} />
        <input type="hidden" name="projectId" value={projectId} />

        <div>
          <label htmlFor="title" className="text-xs font-semibold uppercase tracking-wide text-muted">
            Title
          </label>
          <input
            id="title"
            name="title"
            defaultValue={task.title}
            required
            className="input mt-1 text-lg font-medium"
          />
        </div>

        <div className="mt-4">
          <label htmlFor="description" className="text-xs font-semibold uppercase tracking-wide text-muted">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            rows={3}
            defaultValue={task.description ?? ""}
            className="input mt-1 text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-4 mt-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted">Assignee</label>
            <select name="assigneeId" defaultValue={task.assigneeId ?? ""}>
              <option value="">Unassigned</option>
              {task.project.members.map((m) => (
                <option key={m.userId} value={m.userId}>
                  {m.user.name ?? m.user.email}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted">Due date</label>
            <input
              type="date"
              name="dueDate"
              defaultValue={
                task.dueDate ? task.dueDate.toISOString().split("T")[0] : ""
              }
            />
          </div>
        </div>

        <button type="submit" className="btn mt-4 text-sm">
          Save
        </button>
      </form>

      <form action={deleteTask} className="mt-4">
        <input type="hidden" name="taskId" value={task.id} />
        <input type="hidden" name="projectId" value={projectId} />
        <DeleteTaskButton />
      </form>

      <h3 className="section-title mt-10 mb-3">Comments</h3>
      <ul className="space-y-3">
        {task.comments.map((comment) => (
          <li key={comment.id} className="border-b border-[var(--border)] pb-3">
            <p className="text-sm font-semibold text-aphrc-green-dark">
              {comment.author.name ?? comment.author.email}
            </p>
            <p className="mt-1 text-sm text-muted">{comment.body}</p>
          </li>
        ))}
      </ul>

      <form action={addComment} className="mt-4">
        <input type="hidden" name="taskId" value={task.id} />
        <input type="hidden" name="projectId" value={projectId} />
        <textarea
          name="body"
          placeholder="Add a comment..."
          rows={3}
          required
          className="input w-full"
        />
        <button type="submit" className="btn mt-2 text-sm">
          Comment
        </button>
      </form>
    </main>
  );
}