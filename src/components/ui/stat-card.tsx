import { cn } from "@/lib/utils";
import { type LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  subtitleColor?: "green" | "red" | "gray";
  icon: LucideIcon;
  iconBgColor?: string;
  iconColor?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  subtitleColor = "gray",
  icon: Icon,
  iconBgColor = "bg-gray-100",
  iconColor = "text-gray-600",
}: StatCardProps) {
  const subtitleColorClass = {
    green: "text-green-600",
    red: "text-red-600",
    gray: "text-gray-500",
  }[subtitleColor];

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
          {subtitle && (
            <p className={cn("mt-1 text-sm", subtitleColorClass)}>{subtitle}</p>
          )}
        </div>
        <div className={cn("rounded-xl p-3", iconBgColor)}>
          <Icon className={cn("h-6 w-6", iconColor)} />
        </div>
      </div>
    </div>
  );
}

