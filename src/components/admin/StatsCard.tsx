import { type LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
}

export function StatsCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  className,
}: StatsCardProps) {
  return (
    <Card className={cn("bg-white/10 backdrop-blur-lg border-white/15", className)}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-white/60">{title}</p>
            <p className="mt-1 text-3xl font-semibold text-white">{value}</p>
            {description && (
              <p className="mt-1 text-sm text-white/50">{description}</p>
            )}
            {trend && (
              <p
                className={cn(
                  "mt-1 text-sm font-medium",
                  trend.isPositive ? "text-green-400" : "text-red-400"
                )}
              >
                {trend.isPositive ? "+" : "-"}
                {Math.abs(trend.value)}% vs mes anterior
              </p>
            )}
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-500/20 backdrop-blur-sm">
            <Icon className="h-6 w-6 text-emerald-400" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
