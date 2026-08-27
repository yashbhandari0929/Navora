import { ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ResponsiveContainer } from 'recharts';

interface ChartCardProps {
  title: string;
  description?: string;
  children: ReactNode;
  height?: number | string;
  action?: ReactNode;
}

export const ChartCard = ({ title, description, children, height = 300, action }: ChartCardProps) => {
  return (
    <Card className="shadow-sm border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-col overflow-hidden transition-200">
      <CardHeader className="flex flex-row items-center justify-between p-6 pb-4 border-b border-slate-100 dark:border-slate-800/50">
        <div>
          <CardTitle className="text-[16px] font-semibold text-slate-900 dark:text-white">
            {title}
          </CardTitle>
          {description && (
            <CardDescription className="text-[13px] font-medium text-slate-500 mt-1.5">
              {description}
            </CardDescription>
          )}
        </div>
        {action && <div>{action}</div>}
      </CardHeader>
      <CardContent className="p-6">
        <div style={{ height, width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            {children as any}
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};
