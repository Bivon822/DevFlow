"use server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { buildTaskSearchWhere } from "./task-search";

export async function createTask(formData: FormData) {
  const title = (formData.get("title") as string)?.trim();
  const projectId = formData.get("projectId") as string;

  if (!title || !projectId) {
    return { ok: false, error: "Title and projectId are required" };
  }

  const user = await getCurrentUser();

  const task = await prisma.task.create({
    data: { title, projectId },
  });

  const activity = await prisma.activity.create({
    data: {
      action: "TASK_CREATED",
      metadata: { title },
      projectId,
      userId: user.id,
    },
    include: { user: true },
  });

  revalidatePath(`/projects/${projectId}`);
  return {
    ok: true,
    task: {
      id: task.id,
      title: task.title,
      status: task.status,
    },
    activity: {
      id: activity.id,
      action: activity.action,
      metadata: activity.metadata as Record<string, string>,
      createdAt: activity.createdAt.toISOString(),
      user: {
        name: activity.user.name,
        email: activity.user.email,
      },
    },
  };
}

export async function updateProjectDetails(formData: FormData) {
  const projectId = formData.get("projectId") as string;
  const name = (formData.get("name") as string)?.trim();
  const description = (formData.get("description") as string)?.trim();

  if (!name) {
    throw new Error("Project name is required");
  }

  const user = await getCurrentUser();

  await prisma.project.update({
    where: { id: projectId },
    data: { name, description: description || null },
  });

  await prisma.activity.create({
    data: {
      action: "PROJECT_UPDATED",
      metadata: { name },
      projectId,
      userId: user.id,
    },
  });

  revalidatePath(`/projects/${projectId}`);
}

export async function deleteProject(formData: FormData) {
  const projectId = formData.get("projectId") as string;
  const user = await getCurrentUser();

  const membership = await prisma.projectMember.findUnique({
    where: {
      userId_projectId: { userId: user.id, projectId },
    },
  });

  if (membership?.role !== "OWNER") {
    throw new Error("Only the project owner can delete this project.");
  }

  await prisma.project.delete({ where: { id: projectId } });

  redirect("/projects");
}

export async function inviteMember(
  prevState: { error?: string } | undefined,
  formData: FormData
) {
  const email = (formData.get("email") as string)?.trim().toLowerCase();
  const projectId = formData.get("projectId") as string;

  if (!email || !projectId) {
    return { error: "Email and projectId are required" };
  }

  const currentUser = await getCurrentUser();

  const invitedUser = await prisma.user.findUnique({ where: { email } });

  if (!invitedUser) {
    return {
      error: `No DevFlow user found with email ${email}. They need to sign in at least once before you can invite them.`,
    };
  }

  const existingMembership = await prisma.projectMember.findUnique({
    where: {
      userId_projectId: {
        userId: invitedUser.id,
        projectId,
      },
    },
  });

  if (existingMembership) {
    return { error: `${email} is already a member of this project.` };
  }

  await prisma.projectMember.create({
    data: {
      userId: invitedUser.id,
      projectId,
      role: "MEMBER",
    },
  });

  await prisma.activity.create({
    data: {
      action: "MEMBER_INVITED",
      metadata: { email },
      projectId,
      userId: currentUser.id,
    },
  });

  revalidatePath(`/projects/${projectId}`);
  return { error: undefined };
}

export async function removeMember(formData: FormData) {
  const projectId = formData.get("projectId") as string;
  const memberUserId = formData.get("memberUserId") as string;

  const currentUser = await getCurrentUser();

  const currentMembership = await prisma.projectMember.findUnique({
    where: { userId_projectId: { userId: currentUser.id, projectId } },
  });

  if (currentMembership?.role !== "OWNER") {
    throw new Error("Only the project owner can remove members.");
  }

  const targetMembership = await prisma.projectMember.findUnique({
    where: { userId_projectId: { userId: memberUserId, projectId } },
    include: { user: true },
  });

  if (!targetMembership) return;

  if (targetMembership.role === "OWNER") {
    throw new Error("The project owner can't be removed.");
  }

  await prisma.projectMember.delete({
    where: { userId_projectId: { userId: memberUserId, projectId } },
  });

  await prisma.activity.create({
    data: {
      action: "MEMBER_REMOVED",
      metadata: { email: targetMembership.user.email },
      projectId,
      userId: currentUser.id,
    },
  });

  revalidatePath(`/projects/${projectId}`);
}

export async function leaveProject(formData: FormData) {
  const projectId = formData.get("projectId") as string;
  const user = await getCurrentUser();

  const membership = await prisma.projectMember.findUnique({
    where: { userId_projectId: { userId: user.id, projectId } },
  });

  if (!membership) return;

  if (membership.role === "OWNER") {
    throw new Error(
      "As the owner, you can't leave this project. Delete it instead, or transfer ownership first."
    );
  }

  await prisma.projectMember.delete({
    where: { userId_projectId: { userId: user.id, projectId } },
  });

  await prisma.activity.create({
    data: {
      action: "MEMBER_LEFT",
      metadata: { email: user.email ?? "" },
      projectId,
      userId: user.id,
    },
  });

  redirect("/projects");
}

export async function getMoreActivities(projectId: string, skip: number) {
  return prisma.activity.findMany({
    where: { projectId },
    include: { user: true },
    orderBy: { createdAt: "desc" },
    skip,
    take: 20,
  });
}

export async function getMoreTasks(
  projectId: string,
  skip: number,
  assigneeId?: string,
  priority?: string,
  q?: string
) {
  return prisma.task.findMany({
    where: {
      projectId,
      ...(assigneeId ? { assigneeId } : {}),
      ...(priority ? { priority: priority as "LOW" | "MEDIUM" | "HIGH" } : {}),
      ...(q ? buildTaskSearchWhere(q) : {}),
    },
    orderBy: { createdAt: "desc" },
    skip,
    take: 25,
  });
}