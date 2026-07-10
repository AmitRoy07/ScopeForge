import Link from "next/link";
import { redirect } from "next/navigation";
import { FolderKanban, LayoutDashboard, Settings } from "lucide-react";

import { auth } from "@/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { BrandMark } from "@/components/shared/brand-mark";
import { db } from "@/lib/db";
import { logoutAction } from "@/server/actions/auth.actions";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/settings/workspace", label: "Settings", icon: Settings },
];

export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const membership = await db.workspaceMember.findFirst({
    where: { userId: session.user.id },
    include: { workspace: true },
  });

  return (
    <div className="min-h-screen bg-[#f7f6f2]">
      <header className="border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <BrandMark href="/dashboard" />
          <div className="flex items-center gap-3">
            {membership ? (
              <Badge variant="secondary">{membership.workspace.plan}</Badge>
            ) : null}
            <form action={logoutAction}>
              <Button size="sm" type="submit" variant="outline">
                Log out
              </Button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-6 px-6 py-8 md:grid-cols-[240px_1fr]">
        <aside className="rounded-xl border bg-background p-4 shadow-sm">
          <div className="rounded-lg bg-muted/60 p-3">
            <p className="truncate text-sm font-medium">
              {membership?.workspace.name ?? "Workspace"}
            </p>
            <p className="mt-1 truncate text-xs text-muted-foreground">{session.user.email}</p>
          </div>
          <Separator className="my-4" />
          <nav className="grid gap-1 text-sm">
            {navItems.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                  href={item.href}
                  key={item.href}
                >
                  <Icon className="size-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>
        {children}
      </div>
    </div>
  );
}
