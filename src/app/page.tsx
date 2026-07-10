import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BrandMark } from "@/components/shared/brand-mark";

const proofPoints = [
  "Template-backed estimates",
  "Basic, Standard, Premium tiers",
  "Proposal-ready output",
];

const sampleRows = [
  ["Discovery & scope", "6h", "$150"],
  ["Storefront build", "42h", "$1,050"],
  ["Payment setup", "8h", "$200"],
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f7f6f2] text-[#171717]">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <BrandMark />
        <nav className="flex items-center gap-3">
          <Link className="text-sm font-medium text-muted-foreground hover:text-foreground" href="/login">
            Log in
          </Link>
          <Link className={buttonVariants({ size: "sm" })} href="/signup">
            Start free
          </Link>
        </nav>
      </header>

      <section className="mx-auto grid min-h-[calc(100vh-88px)] w-full max-w-6xl items-center gap-12 px-6 py-12 lg:grid-cols-[1fr_440px]">
        <div className="space-y-9">
          <div className="space-y-5">
            <p className="inline-flex rounded-full border bg-background px-3 py-1 text-sm font-medium text-muted-foreground">
              Scoping and pricing for delivery teams
            </p>
            <h1 className="max-w-4xl text-5xl font-semibold tracking-tight sm:text-6xl">
              Turn feature lists into client-ready estimates.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
              ScopeForge helps agencies calculate hours, price tiers, and proposal
              summaries from repeatable Shopify, WordPress, and React + Strapi templates.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link className={buttonVariants({ size: "lg" })} href="/signup">
              Start estimating
              <ArrowRight className="size-4" />
            </Link>
            <Link
              className={buttonVariants({ size: "lg", variant: "outline" })}
              href="/login"
            >
              Open dashboard
            </Link>
          </div>

          <div className="grid max-w-2xl gap-3 sm:grid-cols-3">
            {proofPoints.map((point) => (
              <div className="flex items-center gap-2 text-sm text-muted-foreground" key={point}>
                <CheckCircle2 className="size-4 text-foreground" />
                {point}
              </div>
            ))}
          </div>
        </div>

        <Card className="overflow-hidden border-0 bg-[#171717] text-white shadow-2xl shadow-black/20">
          <CardContent className="space-y-6 p-6">
            <div className="flex items-start justify-between gap-6">
              <div>
                <p className="text-sm text-white/60">Proposal estimate</p>
                <h2 className="mt-1 text-2xl font-semibold">Shopify Launch</h2>
              </div>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#171717]">
                Standard
              </span>
            </div>

            <div className="rounded-lg bg-white/8 p-4">
              <div className="grid grid-cols-3 text-xs font-medium uppercase tracking-wide text-white/45">
                <span>Feature</span>
                <span className="text-right">Hours</span>
                <span className="text-right">Cost</span>
              </div>
              <div className="mt-3 divide-y divide-white/10">
                {sampleRows.map(([feature, hours, cost]) => (
                  <div className="grid grid-cols-3 py-3 text-sm" key={feature}>
                    <span>{feature}</span>
                    <span className="text-right text-white/70">{hours}</span>
                    <span className="text-right font-medium">{cost}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-white p-4 text-[#171717]">
                <p className="text-sm text-muted-foreground">Total hours</p>
                <p className="mt-2 text-3xl font-semibold">56</p>
              </div>
              <div className="rounded-lg border border-white/15 p-4">
                <p className="text-sm text-white/60">Estimated cost</p>
                <p className="mt-2 text-3xl font-semibold">$1.4k</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
