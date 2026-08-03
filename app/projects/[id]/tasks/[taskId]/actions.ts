"use server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function addComment(formData: FormData) {
  const body = (formData.get("body") as string)?.trim();
  const taskId = formData.get("taskId") as string;
  const projectId = formData.get("projectId") as string;

  if (!body || !taskId) {
    throw new Error("Comment body and taskId are required");
  }

  const user = await getCurrentUser();

  await prisma.comment.create({
    data: { body, taskId, authorId: user.id },
  });

  await prisma.activity.create({
    data: {
      action: "COMMENT_ADDED",
      metadata: { taskId },
      projectId,
      userId: user.id,
    },
  });

  revalidatePath(`/projects/${projectId}/tasks/${taskId}`);
}

export async function updateTaskDetails(formData: FormData) {
  const taskId = formData.get("taskId") as string;
  const projectId = formData.get("projectId") as string;
  const title = (formData.get("title") as string)?.trim();
  const description = (formData.get("description") as string)?.trim();
  const assigneeId = formData.get("assigneeId") as string;
  const dueDateRaw = formData.get("dueDate") as string;

  if (!title) {
    throw new Error("Title is required");
  }

  const user = await getCurrentUser();

  await prisma.task.update({
    where: { id: taskId },
    data: {
      title,
      description: description || null,
      assigneeId: assigneeId || null,
      dueDate: dueDateRaw ? new Date(dueDateRaw) : null,
    },
  });

  await prisma.activity.create({
    data: {
      action: "TASK_UPDATED",
      metadata: { title },
      projectId,
      userId: user.id,
    },
  });

  revalidatePath(`/projects/${projectId}/tasks/${taskId}`);
  revalidatePath(`/projects/${projectId}`);
}

export async function deleteTask(formData: FormData) {
  const taskId = formData.get("taskId") as string;
  const projectId = formData.get("projectId") as string;

  const user = await getCurrentUser();
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) return;

  await prisma.task.delete({ where: { id: taskId } });

  await prisma.activity.create({
    data: {
      action: "TASK_DELETED",
      metadata: { title: task.title },
      projectId,
      userId: user.id,
    },
  });

  revalidatePath(`/projects/${projectId}`);
  redirect(`/projects/${projectId}`);
}