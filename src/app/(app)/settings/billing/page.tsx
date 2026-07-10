import { auth } from "@/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/lib/db";

const plans = [
  { name: "Solo", price: "$19/mo", description: "More saved estimates and branding." },
  { name: "Agency", price: "$49/mo", description: "Team seats and shared workspace." },
  { name: "Agency Pro", price: "$99/mo", description: "Higher limits, API reserved for v2." },
];

export default async function BillingSettingsPage() {
  const session = await auth();
  const membership = session?.user?.id
    ? await db.workspaceMember.findFirst({
        where: { userId: session.user.id },
        include: { workspace: true },
      })
    : null;

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Billing</h1>
        <p className="text-muted-foreground">
          Stripe checkout is a later phase. This page is ready for the billing routes.
        </p>
      </div>
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle>Current plan</CardTitle>
        </CardHeader>
        <CardContent>
          <Badge>{membership?.workspace.plan ?? "FREE"}</Badge>
        </CardContent>
      </Card>
      <div className="grid gap-4 lg:grid-cols-3">
        {plans.map((plan) => (
          <Card className="border-0 shadow-sm" key={plan.name}>
            <CardHeader>
              <CardTitle>{plan.name}</CardTitle>
              <p className="text-2xl font-semibold">{plan.price}</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">{plan.description}</p>
              <Button disabled type="button" variant="outline">
                Stripe checkout coming soon
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  );
}
