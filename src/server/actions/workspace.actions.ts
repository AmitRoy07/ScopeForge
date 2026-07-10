"use server";

import { revalidatePath } from "next/cache";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { formDataToObject } from "@/lib/form-utils";
import {
  workspaceSettingsSchema,
  type WorkspaceSettingsInput,
} from "@/lib/validators/workspace.schema";

export type WorkspaceSettingsActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<keyof WorkspaceSettingsInput, string[]>>;
};

const editableRoles = new Set(["OWNER", "ADMIN"]);

export async function updateWorkspaceSettings(
  workspaceId: string,
  _prevState: WorkspaceSettingsActionState,
  formData: FormData,
): Promise<WorkspaceSettingsActionState> {
  const session = await auth();

  if (!session?.user?.id) {
    return { status: "error", message: "Not authenticated" };
  }

  let membership: Awaited<ReturnType<typeof db.workspaceMember.findUnique>>;

  try {
    membership = await db.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId: session.user.id,
          workspaceId,
        },
      },
    });
  } catch {
    return { status: "error", message: "Unable to load workspace permissions." };
  }

  if (!membership) {
    return { status: "error", message: "Workspace not found" };
  }

  if (!editableRoles.has(membership.role)) {
    return {
      status: "error",
      message: "You do not have permission to edit workspace settings.",
    };
  }

  const raw = formDataToObject(formData, ["name", "brandColor", "hourlyRate", "logoUrl"]);
  const parsed = workspaceSettingsSchema.safeParse(raw);

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please fix the errors below.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { name, brandColor, hourlyRate, logoUrl } = parsed.data;

  try {
    await db.workspace.update({
      where: { id: workspaceId },
      data: {
        name,
        brandColor,
        hourlyRate,
        logoUrl: logoUrl ? logoUrl : null,
      },
    });
  } catch {
    return { status: "error", message: "Unable to update workspace settings." };
  }

  revalidatePath("/settings/workspace");
  revalidatePath("/dashboard");

  return { status: "success", message: "Workspace settings updated." };
}
