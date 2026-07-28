import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-xl bg-brand-gray-light/60", className)}
      {...props}
    />
  );
}

export { Skeleton };
