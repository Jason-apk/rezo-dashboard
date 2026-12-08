import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PanelProps {
  title: string;
  icon?: LucideIcon;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Panel({ title, icon: Icon, action, className, children }: PanelProps) {
  return (
    <section
      className={cn(
        "flex min-h-0 flex-col rounded-xl border bg-card p-[21px] text-card-foreground shadow-xs",
        className,
      )}
    >
      <header className="mb-[13px] flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          {Icon && <Icon className="size-4 shrink-0" />}
          {title}
        </h2>
        {action}
      </header>
      {children}
    </section>
  );
}