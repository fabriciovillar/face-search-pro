import * as React from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn("h-4 w-4 animate-spin", className)} />;
}

function Alert({
  variant = "default",
  className,
  children,
}: {
  variant?: "default" | "destructive" | "success";
  className?: string;
  children: React.ReactNode;
}) {
  const Icon = variant === "destructive" ? AlertCircle : variant === "success" ? CheckCircle2 : AlertCircle;
  return (
    <div
      className={cn(
        "flex items-start gap-2 rounded-md border p-3 text-sm",
        variant === "destructive" && "border-destructive/50 bg-destructive/10 text-destructive",
        variant === "success" && "border-emerald-300 bg-emerald-50 text-emerald-800",
        variant === "default" && "border-border bg-muted text-foreground",
        className
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

export { Spinner, Alert };
