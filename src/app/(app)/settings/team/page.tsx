import { auth } from "@/auth";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/lib/db";

export default async function TeamSettingsPage() {
  const session = await auth();
  const membership = session?.user?.id
    ? await db.workspaceMember.findFirst({
        where: { userId: session.user.id },
        include: { workspace: true },
      })
    : null;
  const members = membership
    ? await db.workspaceMember.findMany({
        where: { workspaceId: membership.workspaceId },
        include: { user: true },
        orderBy: { role: "asc" },
      })
    : [];
  const canInvite = membership?.workspace.plan === "AGENCY" || membership?.workspace.plan === "AGENCY_PRO";

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Team</h1>
        <p className="text-muted-foreground">
          Manage workspace seats. Invites unlock on Agency plans.
        </p>
      </div>
      <div className="grid gap-4">
        {members.map((member) => (
          <Card className="border-0 shadow-sm" key={member.id}>
            <CardContent className="flex items-center justify-between gap-4 p-6">
              <div>
                <p className="font-medium">{member.user.name ?? member.user.email}</p>
                <p className="text-sm text-muted-foreground">{member.user.email}</p>
              </div>
              <Badge>{member.role}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle>{canInvite ? "Invite teammate" : "Team invites are locked"}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            {canInvite
              ? "Invite sending will be connected when the Resend invite flow is built."
              : "Upgrade to Agency to invite teammates into this workspace."}
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
