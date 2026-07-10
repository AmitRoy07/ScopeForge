import Link from "next/link";

import { auth } from "@/auth";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/lib/db";

export default async function ProjectsPage() {
  const session = await auth();
  const membership = session?.user?.id
    ? await db.workspaceMember.findFirst({
        where: { userId: session.user.id },
        include: { workspace: true },
      })
    : null;
  const projects = membership
    ? await db.project.findMany({
        where: { workspaceId: membership.workspaceId },
        orderBy: { updatedAt: "desc" },
      })
    : [];

  return (
    <main className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Projects</h1>
          <p className="text-muted-foreground">
            Saved estimates will appear here once the project builder is connected.
          </p>
        </div>
        <Link className={buttonVariants()} href="/projects/new">
          New estimate
        </Link>
      </div>

      {projects.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle>No projects yet</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              The list page is ready. Build the project builder next to create saved
              estimates.
            </p>
            <Link className={buttonVariants({ variant: "outline" })} href="/projects/new">
              Start an estimate
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {projects.map((project) => (
            <Card className="border-0 shadow-sm" key={project.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle>{project.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">{project.clientName}</p>
                  </div>
                  <Badge>{project.status}</Badge>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
