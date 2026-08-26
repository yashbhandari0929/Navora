import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
}

export const KPICard = ({ title, value, icon: Icon, description, trend, className }: KPICardProps) => {
  return (
    <Card className={`shadow-sm border-slate-200 dark:border-slate-800 hover-lift bg-white dark:bg-slate-950 ${className || ''}`}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-6 pb-2">
        <CardTitle className="text-[16px] font-semibold text-slate-600 dark:text-slate-400">
          {title}
        </CardTitle>
        <div className="h-10 w-10 bg-blue-50 dark:bg-slate-800 rounded-lg flex items-center justify-center">
          <Icon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
        </div>
      </CardHeader>
      <CardContent className="p-6 pt-2">
        <div className="text-[32px] font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {value}
        </div>
        {(description || trend) && (
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 flex items-center font-medium">
            {trend && (
              <span className={`mr-2 px-1.5 py-0.5 rounded text-[11px] font-bold ${trend.isPositive ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                {trend.isPositive ? '+' : '-'}{Math.abs(trend.value)}%
              </span>
            )}
            {description}
          </p>
        )}
      </CardContent>
    </Card>
  );
};
