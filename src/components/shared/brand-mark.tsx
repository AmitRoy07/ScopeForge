import Link from "next/link";

import { cn } from "@/lib/utils";

type BrandMarkProps = {
  className?: string;
  href?: string;
};

export function BrandMark({ className, href = "/" }: BrandMarkProps) {
  return (
    <Link className={cn("inline-flex items-center gap-3", className)} href={href}>
      <span className="grid size-9 place-items-center rounded-lg bg-foreground text-sm font-semibold text-background">
        SF
      </span>
      <span className="text-lg font-semibold tracking-tight">ScopeForge</span>
    </Link>
  );
}
