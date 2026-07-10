import Link from "next/link";
import { ArrowRight, FileText, Layers3, Users } from "lucide-react";

import { auth } from "@/auth";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { db } from "@/lib/db";
import { cn } from "@/lib/utils";

const nextSteps = [
  {
    title: "Add template data",
    description: "Import your Shopify, WordPress, and React + Strapi matrices.",
    icon: Layers3,
    href: "/settings/templates",
  },
  {
    title: "Create estimates",
    description: "Save client projects once the estimate engine is wired.",
    icon: FileText,
    href: "/projects/new",
  },
  {
    title: "Invite teammates",
    description: "Agency plans will unlock shared workspace seats.",
    icon: Users,
    href: "/settings/team",
  },
];

export default async function DashboardPage() {
  const session = await auth();
  const membership = session?.user?.id
    ? await db.workspaceMember.findFirst({
        where: { userId: session.user.id },
        include: {
          workspace: true,
        },
      })
    : null;
  const projectCount = membership
    ? await db.project.count({ where: { workspaceId: membership.workspaceId } })
    : 0;
  const templateCount = await db.template.count();
  const memberCount = membership
    ? await db.workspaceMember.count({ where: { workspaceId: membership.workspaceId } })
    : 0;

  return (
    <main className="space-y-6">
      <div className="rounded-xl bg-[#171717] p-6 text-white shadow-xl shadow-black/10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="space-y-3">
            <Badge className="bg-white text-[#171717] hover:bg-white">
              Phase 1 ready
            </Badge>
            <div>
              <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
              <p className="mt-2 max-w-2xl text-white/65">
                Your auth, workspace shell, and protected routes are set up. Next
                comes template data and the estimate engine.
              </p>
            </div>
          </div>
          <Link
            className={cn(
              buttonVariants({ variant: "outline" }),
              "border-white bg-white px-4 text-[#171717] shadow-sm hover:bg-white/90 hover:text-[#171717]",
            )}
            href="/settings/workspace"
          >
            Open settings
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Link href="/settings/workspace">
          <Card className="h-full border-0 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <CardHeader>
              <CardTitle>Workspace</CardTitle>
              <CardDescription>Current agency profile</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="font-medium">{membership?.workspace.name ?? "Not connected"}</p>
              <p className="text-sm text-muted-foreground">{membership?.role ?? "No role"}</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/settings/billing">
          <Card className="h-full border-0 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <CardHeader>
              <CardTitle>Plan</CardTitle>
              <CardDescription>Billing gate</CardDescription>
            </CardHeader>
            <CardContent>
              <Badge>{membership?.workspace.plan ?? "FREE"}</Badge>
            </CardContent>
          </Card>
        </Link>
        <Link href="/projects">
          <Card className="h-full border-0 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <CardHeader>
              <CardTitle>Projects</CardTitle>
              <CardDescription>Saved estimates</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold">{projectCount}</p>
            </CardContent>
          </Card>
        </Link>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {nextSteps.map((step) => {
          const Icon = step.icon;

          return (
            <Link href={step.href} key={step.title}>
              <Card className="h-full border-0 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <CardHeader>
                  <div className="mb-2 grid size-10 place-items-center rounded-lg bg-muted">
                    <Icon className="size-5" />
                  </div>
                  <CardTitle className="text-base">{step.title}</CardTitle>
                  <CardDescription>{step.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  {step.href === "/settings/templates" ? (
                    <p className="text-sm text-muted-foreground">
                      {templateCount} templates seeded
                    </p>
                  ) : null}
                  {step.href === "/settings/team" ? (
                    <p className="text-sm text-muted-foreground">
                      {memberCount} workspace member{memberCount === 1 ? "" : "s"}
                    </p>
                  ) : null}
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
