"use client";

import { useEffect, useState } from "react";
import { formatRelativeTime } from "@/lib/format-time";
import { getMoreActivities } from "./actions";

type Activity = {
  id: string;
  action: string;
  metadata: unknown;
  createdAt: Date | string;
  user: { name: string | null; email: string };
};

function describeActivity(activity: Activity): string {
  const actorName = activity.user.name ?? activity.user.email;
  const meta = (activity.metadata ?? {}) as Record<string, string>;

  switch (activity.action) {
    case "TASK_CREATED":
      return `${actorName} created task "${meta.title}"`;
    case "TASK_STATUS_CHANGED":
      return `${actorName} moved "${meta.title}" from ${meta.from} to ${meta.to}`;
    case "TASK_UPDATED":
      return `${actorName} updated task "${meta.title}"`;
    case "TASK_DELETED":
      return `${actorName} deleted task "${meta.title}"`;
    case "COMMENT_ADDED":
      return `${actorName} commented on a task`;
    case "MEMBER_INVITED":
      return `${actorName} invited ${meta.email}`;
    case "MEMBER_REMOVED":
      return `${actorName} removed ${meta.email}`;
    case "MEMBER_LEFT":
      return `${actorName} left the project`;
    case "PROJECT_UPDATED":
      return `${actorName} updated the project`;
    default:
      return `${actorName} did something (${activity.action})`;
  }
}

export function ActivityFeed({
  initialActivities,
  projectId,
}: {
  initialActivities: Activity[];
  projectId: string;
}) {
  const [activities, setActivities] = useState(initialActivities);
  const [isPending, setIsPending] = useState(false);
  const [hasMore, setHasMore] = useState(initialActivities.length >= 20);

  useEffect(() => {
    setActivities(initialActivities);
    setHasMore(initialActivities.length >= 20);
  }, [initialActivities]);

  async function loadMore() {
    setIsPending(true);
    const more = await getMoreActivities(projectId, activities.length);
    setActivities((prev) => [...prev, ...more]);
    setHasMore(more.length === 20);
    setIsPending(false);
  }

  if (activities.length === 0) {
    return <p className="text-muted">No activity yet.</p>;
  }

  return (
    <>
      <ul className="space-y-3">
        {activities.map((activity) => (
          <li
            key={activity.id}
            className="border-b border-[var(--border)] pb-3 text-sm"
          >
            <span>{describeActivity(activity)}</span>
            <span className="ml-2 text-muted">{formatRelativeTime(activity.createdAt)}</span>
          </li>
        ))}
      </ul>

      {hasMore && (
        <button onClick={loadMore} disabled={isPending} className="btn btn-secondary mt-4 px-4 py-2 text-sm">
          {isPending ? "Loading..." : "Load more"}
        </button>
      )}
    </>
  );
}