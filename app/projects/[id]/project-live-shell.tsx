"use client";

import { useState } from "react";
import { ActivityFeed } from "./activity-feed";
import { KanbanBoard } from "./kanban-board";
import { LiveUpdates } from "./live-updates";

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

export function ProjectLiveShell({
  projectId,
  initialTasks,
  initialActivities,
}: {
  projectId: string;
  initialTasks: Task[];
  initialActivities: Activity[];
}) {
  const [tasks, setTasks] = useState(initialTasks);
  const [activities, setActivities] = useState(initialActivities);

  return (
    <>
      <LiveUpdates
        projectId={projectId}
        initialTasks={tasks}
        initialActivities={activities}
        onTasksChange={setTasks}
        onActivitiesChange={setActivities}
      />

      <KanbanBoard initialTasks={tasks} projectId={projectId} />

      <section className="mt-8">
        <h3 className="section-title mb-3">Activity</h3>
        <ActivityFeed initialActivities={activities} projectId={projectId} />
      </section>
    </>
  );
}
