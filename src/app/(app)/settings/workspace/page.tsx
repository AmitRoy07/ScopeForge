import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { WorkspaceSettingsForm } from "@/components/settings/WorkspaceSettingsForm";
import { getCurrentWorkspaceMembership } from "@/lib/workspace";
import { updateWorkspaceSettings } from "@/server/actions/workspace.actions";

export default async function WorkspaceSettingsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const membership = await getCurrentWorkspaceMembership(session.user.id);

  if (!membership) {
    redirect("/dashboard");
  }

  const { workspace } = membership;
  const canEdit = membership.role === "OWNER" || membership.role === "ADMIN";
  const boundAction = updateWorkspaceSettings.bind(null, workspace.id);

  return (
    <main className="max-w-2xl space-y-2">
      <h1 className="text-3xl font-semibold tracking-tight">Workspace Settings</h1>
      <p className="text-muted-foreground">
        Branding and rates used across your estimates and PDF exports.
      </p>
      <WorkspaceSettingsForm
        action={boundAction}
        canEdit={canEdit}
        initialValues={{
          name: workspace.name,
          slug: workspace.slug,
          brandColor: workspace.brandColor ?? "#4F46E5",
          hourlyRate: Number(workspace.hourlyRate),
          logoUrl: workspace.logoUrl ?? "",
        }}
      />
    </main>
  );
}
