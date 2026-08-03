"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createTask } from "./actions";
import { ActivityFeed } from "./activity-feed";
import { KanbanBoard } from "./kanban-board";
import { LiveUpdates } from "./live-updates";
import { SearchBox } from "@/components/search-box";
import { TaskFilters } from "./task-filters";

type Task = {
  id: string;
  title: string;
  status: "TODO" | "IN_PROGRESS" | "DONE";
};

type Activity = {
  id: string;
  action: string;
  metadata: unknown;
  createdAt: Date | string;
  user: { name: string | null; email: string };
};

type Member = {
  userId: string;
  user: { name: string | null; email: string };
};

export function ProjectBoardShell({
  projectId,
  initialTasks,
  initialActivities,
  members,
  assigneeFilter,
  priorityFilter,
  searchQuery,
}: {
  projectId: string;
  initialTasks: Task[];
  initialActivities: Activity[];
  members: Member[];
  assigneeFilter?: string;
  priorityFilter?: string;
  searchQuery?: string;
}) {
  const router = useRouter();
  const [tasks, setTasks] = useState(initialTasks);
  const [activities, setActivities] = useState(initialActivities);
  const [draftTitle, setDraftTitle] = useState("");

  useEffect(() => {
    setTasks(initialTasks);
  }, [initialTasks]);

  useEffect(() => {
    setActivities(initialActivities);
  }, [initialActivities]);

  const [formState, formAction, isPending] = useActionState(
    async (_prev: { error?: string } | undefined, formData: FormData) => {
      const result = await createTask(formData);

      if (!result?.ok) {
        return { error: result?.error ?? "Unable to create task." };
      }

      setTasks((prev) => [result.task as Task, ...prev]);
      setActivities((prev) => [result.activity as Activity, ...prev]);
      setDraftTitle("");
      router.refresh();
      return { error: undefined };
    },
    undefined
  );

  return (
    <>
      <LiveUpdates
        projectId={projectId}
        initialTasks={tasks}
        initialActivities={activities}
        onTasksChange={setTasks}
        onActivitiesChange={setActivities}
      />

      <form action={formAction} className="mb-4 flex flex-col gap-2 sm:flex-row">
        <input type="hidden" name="projectId" value={projectId} />
        <input
          name="title"
          value={draftTitle}
          onChange={(event) => setDraftTitle(event.target.value)}
          placeholder="New task title"
          required
          className="input flex-1"
        />
        <button type="submit" className="btn" disabled={isPending}>
          {isPending ? "Adding..." : "Add Task"}
        </button>
      </form>

      {formState?.error ? (
        <p className="mb-4 text-sm text-red-600">{formState.error}</p>
      ) : null}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <SearchBox placeholder="Search tasks..." />
        <TaskFilters members={members} />
      </div>

      <KanbanBoard
        initialTasks={tasks}
        projectId={projectId}
        assigneeFilter={assigneeFilter}
        priorityFilter={priorityFilter}
        searchQuery={searchQuery}
      />

      <section className="mt-10 panel-card">
        <h3 className="section-title mb-3">Activity</h3>
        <ActivityFeed initialActivities={activities} projectId={projectId} />
      </section>
    </>
  );
}
