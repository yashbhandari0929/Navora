import { ReactNode } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export interface Column<T> {
  header: string;
  accessorKey: keyof T | string;
  cell?: (item: T) => ReactNode;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  title?: string;
  description?: string;
  emptyMessage?: string;
  action?: ReactNode;
}

export function DataTable<T>({ 
  data, 
  columns, 
  title, 
  description,
  emptyMessage = 'No results found.',
  action
}: DataTableProps<T>) {
  return (
    <Card className="shadow-sm border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden">
      {(title || description || action) && (
        <CardHeader className="flex flex-row items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800/50">
          <div>
            {title && <CardTitle className="text-[16px] font-semibold text-slate-900 dark:text-white">{title}</CardTitle>}
            {description && <CardDescription className="text-[13px] font-medium mt-1">{description}</CardDescription>}
          </div>
          {action && <div>{action}</div>}
        </CardHeader>
      )}
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50 dark:bg-slate-900/80 sticky top-0 z-10 border-b border-slate-200 dark:border-slate-800">
              <TableRow className="hover:bg-transparent">
                {columns.map((col, index) => (
                  <TableHead 
                    key={index} 
                    className="h-11 px-6 whitespace-nowrap text-[13px] font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {col.header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-32 text-center text-[14px] font-medium text-slate-500">
                    {emptyMessage}
                  </TableCell>
                </TableRow>
              ) : (
                data.map((item, rowIndex) => (
                  <TableRow 
                    key={rowIndex} 
                    className="border-b border-slate-100 dark:border-slate-800 hover:bg-blue-50/50 dark:hover:bg-slate-800/50 transition-colors even:bg-slate-50/30 dark:even:bg-slate-900/30"
                  >
                    {columns.map((col, colIndex) => (
                      <TableCell key={colIndex} className="px-6 py-4 text-[14px] font-medium text-slate-700 dark:text-slate-300">
                        {col.cell ? col.cell(item) : String(item[col.accessorKey as keyof T] || '')}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
