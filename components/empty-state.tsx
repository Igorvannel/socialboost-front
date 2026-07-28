import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-brand-gray-light bg-brand-offwhite/50 px-6 py-14 text-center",
        className
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-card">
        <Icon className="h-5 w-5 text-brand-blue" />
      </div>
      <p className="text-sm font-semibold text-brand-navy">{title}</p>
      <p className="max-w-sm text-sm text-brand-gray">{description}</p>
      {action}
    </div>
  );
}
