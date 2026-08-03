"use server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createProject(formData: FormData) {
  const name = (formData.get("name") as string)?.trim();
  const description = (formData.get("description") as string)?.trim();

  if (!name) {
    throw new Error("Project name is required");
  }

  const user = await getCurrentUser();

  const project = await prisma.project.create({
    data: {
      name,
      description: description || null,
      members: {
        create: {
          userId: user.id,
          role: "OWNER",
        },
      },
    },
  });

  revalidatePath("/projects");
  redirect(`/projects/${project.id}`);
}

export async function updateProject(formData: FormData) {
  const projectId = formData.get("projectId") as string;
  const name = (formData.get("name") as string)?.trim();
  const description = (formData.get("description") as string)?.trim();

  if (!projectId || !name) {
    throw new Error("Project name and projectId are required");
  }

  await prisma.project.update({
    where: { id: projectId },
    data: {
      name,
      description: description || null,
    },
  });

  revalidatePath("/projects");
  revalidatePath(`/projects/${projectId}`);
}

export async function deleteProject(formData: FormData) {
  const projectId = formData.get("projectId") as string;

  if (!projectId) {
    throw new Error("Project ID is required");
  }

  await prisma.project.delete({ where: { id: projectId } });

  revalidatePath("/projects");
  redirect("/projects");
}

export async function createTask(formData: FormData) {
  const title = (formData.get("title") as string)?.trim();
  const projectId = formData.get("projectId") as string;

  if (!title || !projectId) {
    throw new Error("Title and projectId are required");
  }

  await prisma.task.create({
    data: {
      title,
      projectId,
    },
  });

  revalidatePath(`/projects/${projectId}`);
}

export async function inviteMember(formData: FormData) {
  const email = (formData.get("email") as string)?.trim().toLowerCase();
  const projectId = formData.get("projectId") as string;

  if (!email || !projectId) {
    throw new Error("Email and projectId are required");
  }

  const invitedUser = await prisma.user.findUnique({ where: { email } });

  if (!invitedUser) {
    throw new Error(
      `No DevFlow user found with email ${email}. They need to sign in at least once before you can invite them.`
    );
  }

  await prisma.projectMember.create({
    data: {
      userId: invitedUser.id,
      projectId,
      role: "MEMBER",
    },
  });

  revalidatePath(`/projects/${projectId}`);
}
