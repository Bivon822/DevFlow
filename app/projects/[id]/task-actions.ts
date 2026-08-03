"use server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { revalidatePath } from "next/cache";

const VALID_STATUSES = ["TODO", "IN_PROGRESS", "DONE"] as const;
type TaskStatus = (typeof VALID_STATUSES)[number];

export async function updateTaskStatus(
  taskId: string,
  newStatus: TaskStatus,
  projectId: string
) {
  if (!VALID_STATUSES.includes(newStatus)) {
    throw new Error(`Invalid status: ${newStatus}`);
  }

  const user = await getCurrentUser();
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) return;

  await prisma.task.update({
    where: { id: taskId },
    data: { status: newStatus },
  });

  await prisma.activity.create({
    data: {
      action: "TASK_STATUS_CHANGED",
      metadata: { title: task.title, from: task.status, to: newStatus },
      projectId,
      userId: user.id,
    },
  });

  revalidatePath(`/projects/${projectId}`);
}