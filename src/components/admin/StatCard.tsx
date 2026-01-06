import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  colorClass?: string;
}

export function StatCard({ title, value, icon: Icon, trend, colorClass = "from-primary to-primary/60" }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
        <Card className="relative overflow-hidden py-2">
          <div className={cn("absolute inset-0 bg-gradient-to-br opacity-5", colorClass)} />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 pt-2 px-4">
            <CardTitle className="text-xs font-medium text-muted-foreground">{title}</CardTitle>
            <Icon className="h-3.5 w-3.5 text-muted-foreground" />
          </CardHeader>
          <CardContent className="pb-2 px-4">
            <div className="text-lg font-bold">{value}</div>
            {trend && (
              <div className={cn("flex items-center text-[10px] mt-0.5", trend.isPositive ? "text-green-600" : "text-red-600")}>
                {trend.isPositive ? (
                  <TrendingUp className="h-2.5 w-2.5 mr-0.5" />
                ) : (
                  <TrendingDown className="h-2.5 w-2.5 mr-0.5" />
                )}
                <span>{Math.abs(trend.value)}%</span>
              </div>
            )}
          </CardContent>
        </Card>
    </motion.div>
  );
}
