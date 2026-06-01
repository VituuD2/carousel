import { BadgeCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export function VerifiedBadge({ className }: { className?: string }) {
  return <BadgeCheck className={cn("h-4 w-4 fill-sky-500 text-white", className)} aria-label="Verified" />;
}

export function StatusBadge({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("rounded-full border border-zinc-700 px-2 py-0.5 text-xs text-zinc-300", className)}>{children}</span>;
}
