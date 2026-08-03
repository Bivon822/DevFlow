"use client";

import { useEffect, useRef, useState } from "react";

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

type LiveUpdatesProps = {
  projectId: string;
  initialTasks: Task[];
  initialActivities: Activity[];
  onTasksChange: (tasks: Task[]) => void;
  onActivitiesChange: (activities: Activity[]) => void;
};

export function LiveUpdates({
  projectId,
  initialTasks,
  initialActivities,
  onTasksChange,
  onActivitiesChange,
}: LiveUpdatesProps) {
  const [isSupported, setIsSupported] = useState(false);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if ("Notification" in window) {
      setIsSupported("Notification" in window);
      if (Notification.permission === "default") {
        Notification.requestPermission().catch(() => undefined);
      }
    }
  }, []);

  useEffect(() => {
    const sync = async () => {
      try {
        const response = await fetch(`/api/projects/${projectId}/live`);
        if (!response.ok) return;

        const payload = await response.json();
        const nextTasks = payload.tasks as Task[];
        const nextActivities = payload.activities as Activity[];

        if (JSON.stringify(nextTasks) !== JSON.stringify(initialTasks)) {
          onTasksChange(nextTasks);
        }

        if (JSON.stringify(nextActivities) !== JSON.stringify(initialActivities)) {
          onActivitiesChange(nextActivities);
          if (isSupported && Notification.permission === "granted") {
            const latest = nextActivities[0];
            if (latest) {
              const title = latest.user.name ?? latest.user.email;
              new Notification(`${title} updated the project`, {
                body: latest.action.replace(/_/g, " ").toLowerCase(),
              });
            }
          }
        }
      } catch {
        // Ignore polling errors and keep the page responsive.
      }
    };

    sync();
    intervalRef.current = window.setInterval(sync, 4000);

    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
      }
    };
  }, [projectId, initialTasks, initialActivities, isSupported, onTasksChange, onActivitiesChange]);

  return null;
}
