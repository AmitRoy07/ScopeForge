import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewProjectPage() {
  return (
    <main className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Create Estimate</h1>
        <p className="text-muted-foreground">
          The estimate engine is ready. Template data and the builder UI are the next
          pieces needed to create projects.
        </p>
      </div>
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle>Template picker coming next</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            Send the Shopify, WordPress, and React + Strapi Excel export so templates
            can be seeded before this flow is wired end to end.
          </p>
          <Link className={buttonVariants({ variant: "outline" })} href="/settings/templates">
            View template data status
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
