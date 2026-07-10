import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function TemplateSettingsPage() {
  const templates = await db.template.findMany({
    include: {
      categories: {
        include: { features: true },
        orderBy: { order: "asc" },
      },
    },
    orderBy: { name: "asc" },
  });

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Template Data</h1>
        <p className="text-muted-foreground">
          Read-only view of seeded Shopify, WordPress, and React + Strapi matrices.
        </p>
      </div>
      {templates.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle>No templates seeded yet</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Attach the Excel export so the template seed script can be built.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {templates.map((template) => (
            <Card className="border-0 shadow-sm" key={template.id}>
              <CardHeader>
                <CardTitle>{template.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {template.categories.map((category) => (
                  <div key={category.id}>
                    <p className="font-medium">{category.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {category.features.length} features
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
