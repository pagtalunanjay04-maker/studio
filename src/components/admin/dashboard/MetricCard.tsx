import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import type { LucideIcon } from "lucide-react";

type MetricCardProps = {
  title: string;
  value: string;
  icon: LucideIcon;
  description?: string;
};

export function MetricCard({ title, value, icon: Icon, description }: MetricCardProps) {
  return (
    <Card className="bg-card/70 backdrop-blur-sm border-white/10 text-white">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-white/80">{title}</CardTitle>
        <Icon className="h-4 w-4 text-white/60" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {description && <p className="text-xs text-white/60">{description}</p>}
      </CardContent>
    </Card>
  );
}
