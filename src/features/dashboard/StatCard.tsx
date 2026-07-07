import { type LucideIcon } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  color: "blue" | "green" | "red" | "purple";
  subtitle?: string;
  isCurrency?: boolean;
}

const colorStyles = {
  blue: {
    bg: "bg-blue-50",
    icon: "text-blue-600",
    iconBg: "bg-blue-100",
    value: "text-blue-700",
  },
  green: {
    bg: "bg-green-50",
    icon: "text-green-600",
    iconBg: "bg-green-100",
    value: "text-green-700",
  },
  red: {
    bg: "bg-red-50",
    icon: "text-red-600",
    iconBg: "bg-red-100",
    value: "text-red-700",
  },
  purple: {
    bg: "bg-purple-50",
    icon: "text-purple-600",
    iconBg: "bg-purple-100",
    value: "text-purple-700",
  },
};

export function StatCard({
  title,
  value,
  icon: Icon,
  color,
  subtitle,
  isCurrency = true,
}: StatCardProps) {
  const styles = colorStyles[color];

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-500 font-medium">{title}</p>
          <p className={cn("text-2xl font-bold mt-1.5 truncate", styles.value)}>
            {isCurrency ? formatCurrency(value) : value.toLocaleString("es-AR")}
          </p>
          {subtitle && (
            <p className="text-xs text-gray-400 mt-1">{subtitle}</p>
          )}
        </div>
        <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ml-4", styles.iconBg)}>
          <Icon className={cn("w-5 h-5", styles.icon)} />
        </div>
      </div>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm animate-pulse">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="h-4 bg-gray-100 rounded w-24 mb-3" />
          <div className="h-7 bg-gray-100 rounded w-36" />
          <div className="h-3 bg-gray-100 rounded w-20 mt-2" />
        </div>
        <div className="w-10 h-10 bg-gray-100 rounded-lg ml-4" />
      </div>
    </div>
  );
}
