"use client";

import { useEffect, useState } from "react";
import { DndContext, DragEndEvent, useDraggable, useDroppable } from "@dnd-kit/core";
import Link from "next/link";
import { updateTaskStatus } from "./task-actions";
import { getMoreTasks } from "./actions";

type Task = {
  id: string;
  title: string;
  status: "TODO" | "IN_PROGRESS" | "DONE";
};

const COLUMNS = [
  { status: "TODO", label: "To Do", dot: "bg-[var(--muted)]" },
  { status: "IN_PROGRESS", label: "In Progress", dot: "bg-[var(--warning)]" },
  { status: "DONE", label: "Done", dot: "bg-[var(--accent)]" },
] as const;

function dedupeTasks(items: Task[]) {
  const seen = new Map<string, Task>();

  items.forEach((item) => {
    if (!seen.has(item.id)) {
      seen.set(item.id, item);
    }
  });

  return Array.from(seen.values());
}

function TaskCard({ task, projectId }: { task: Task; projectId: string }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: task.id });

  return (
    <li
      ref={setNodeRef}
      className="mb-2 flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--panel-2)] p-3 transition-colors hover:border-[var(--accent)]"
      style={{
        opacity: isDragging ? 0.4 : 1,
        transform: transform
          ? `translate(${transform.x}px, ${transform.y}px)`
          : undefined,
      }}
    >
      <span
        {...listeners}
        {...attributes}
        className="cursor-grab select-none text-[var(--muted)] hover:text-[var(--accent)]"
      >
        ⠿
      </span>
      <Link
        href={`/projects/${projectId}/tasks/${task.id}`}
        className="flex-1 text-sm text-[var(--foreground)] no-underline transition-colors hover:text-[var(--accent)]"
      >
        {task.title}
      </Link>
    </li>
  );
}

function Column({
  status,
  label,
  dot,
  tasks,
  projectId,
}: {
  status: string;
  label: string;
  dot: string;
  tasks: Task[];
  projectId: string;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div
      ref={setNodeRef}
      className={`min-h-[220px] flex-1 rounded-2xl border border-[var(--border)] bg-[linear-gradient(145deg,var(--panel),var(--panel-2))] p-3 shadow-sm transition-colors ${
        isOver ? "bg-[var(--accent-soft)]" : "bg-[linear-gradient(145deg,var(--panel),var(--panel-2))]"
      }`}
    >
      <div className="flex items-center gap-2 mb-3">
        <span className={`w-2 h-2 rounded-full ${dot}`} />
        <h3 className="text-sm font-semibold text-aphrc-green-dark">{label}</h3>
        <span className="text-xs text-muted">{tasks.length}</span>
      </div>
      {tasks.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--border)] bg-[var(--panel)]/70 px-3 py-4 text-center text-sm text-muted">
          No tasks in this lane yet.
        </div>
      ) : (
        <ul className="list-none p-0">
          {tasks.map((task) => (
            <TaskCard key={`${task.id}-${task.status}`} task={task} projectId={projectId} />
          ))}
        </ul>
      )}
    </div>
  );
}

export function KanbanBoard({
  initialTasks,
  projectId,
  assigneeFilter,
  priorityFilter,
  searchQuery,
}: {
  initialTasks: Task[];
  projectId: string;
  assigneeFilter?: string;
  priorityFilter?: string;
  searchQuery?: string;
}) {
  const [tasks, setTasks] = useState(() => dedupeTasks(initialTasks));
  const [hasMore, setHasMore] = useState(initialTasks.length >= 25);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const hasActiveFilters = Boolean(assigneeFilter || priorityFilter || searchQuery);

  useEffect(() => {
    setTasks(dedupeTasks(initialTasks));
    setHasMore(initialTasks.length >= 25);
  }, [initialTasks]);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;

    const taskId = active.id as string;
    const newStatus = over.id as Task["status"];

    setTasks((prev) =>
      dedupeTasks(prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)))
    );

    updateTaskStatus(taskId, newStatus, projectId);
  }

  async function loadMore() {
    setIsLoadingMore(true);
    const more = await getMoreTasks(
      projectId,
      tasks.length,
      assigneeFilter,
      priorityFilter,
      searchQuery
    );
    setTasks((prev) => dedupeTasks([...prev, ...more]));
    setHasMore(more.length === 25);
    setIsLoadingMore(false);
  }

  return (
    <>
      <DndContext id="kanban-board" onDragEnd={handleDragEnd}>
        <div className="flex gap-4">
          {COLUMNS.map((col) => (
            <Column
              key={col.status}
              status={col.status}
              label={col.label}
              dot={col.dot}
              tasks={tasks.filter((t) => t.status === col.status)}
              projectId={projectId}
            />
          ))}
        </div>
      </DndContext>

      {tasks.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-[var(--border)] bg-[var(--panel)]/70 px-4 py-5 text-sm text-muted">
          {hasActiveFilters
            ? "No tasks match your current search or filters."
            : "No tasks are available in this project yet."}
        </div>
      ) : null}

      {hasMore && (
        <button
          onClick={loadMore}
          disabled={isLoadingMore}
          className={`mt-4 inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--accent-soft)] px-4 py-2 text-sm font-semibold text-[var(--accent-dark)] transition-colors ${isLoadingMore ? "cursor-wait opacity-90" : "hover:bg-[var(--panel)]"}`}
        >
          {isLoadingMore ? (
            <>
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent" />
              <span>Loading board...</span>
            </>
          ) : (
            "Load more tasks"
          )}
        </button>
      )}
    </>
  );
}