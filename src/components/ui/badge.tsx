import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  variant?: "default" | "success" | "warning" | "danger" | "info";
  className?: string;
}

const variantStyles = {
  default: "bg-gray-100 text-gray-700",
  success: "bg-green-100 text-green-700",
  warning: "bg-yellow-100 text-yellow-700",
  danger: "bg-red-100 text-red-700",
  info: "bg-blue-100 text-blue-700",
};

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

// Specific status badges
export function StatusBadge({ status }: { status: "new" | "unreplied" | "replied" }) {
  const config = {
    new: { label: "新しい", variant: "info" as const },
    unreplied: { label: "未返信", variant: "warning" as const },
    replied: { label: "返信済み", variant: "success" as const },
  };
  
  const { label, variant } = config[status];
  return <Badge variant={variant}>{label}</Badge>;
}

export function UrgencyBadge({ urgency }: { urgency: "high" | "medium" | "low" }) {
  const config = {
    high: { label: "高い", variant: "danger" as const },
    medium: { label: "中", variant: "warning" as const },
    low: { label: "低い", variant: "success" as const },
  };
  
  const { label, variant } = config[urgency];
  return <Badge variant={variant}>{label}</Badge>;
}

export function RiskBadge({ hasRisk }: { hasRisk: boolean }) {
  if (!hasRisk) return null;
  return (
    <Badge variant="danger" className="gap-1">
      <span className="text-red-500">⚠</span>
      炎上リスク
    </Badge>
  );
}

