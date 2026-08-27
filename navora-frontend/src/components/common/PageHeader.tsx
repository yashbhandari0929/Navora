import { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
  breadcrumbs?: { label: string; href?: string }[];
}

export const PageHeader = ({ title, description, action, breadcrumbs }: PageHeaderProps) => {
  return (
    <div className="mb-8 flex flex-col gap-2">
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav className="flex items-center text-[14px] text-slate-500 dark:text-slate-400 font-medium mb-1">
          {breadcrumbs.map((crumb, index) => (
            <div key={index} className="flex items-center">
              {index > 0 && <span className="mx-2 text-slate-300 dark:text-slate-600">/</span>}
              {crumb.href ? (
                <a href={crumb.href} className="hover:text-blue-600 dark:hover:text-blue-400 transition-200">
                  {crumb.label}
                </a>
              ) : (
                <span className="text-slate-800 dark:text-slate-200">
                  {crumb.label}
                </span>
              )}
            </div>
          ))}
        </nav>
      )}
      
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-[28px] leading-tight font-semibold tracking-tight text-slate-900 dark:text-white">
            {title}
          </h1>
          {description && (
            <p className="text-[14px] font-medium text-slate-500 dark:text-slate-400 max-w-3xl">
              {description}
            </p>
          )}
        </div>
        {action && <div className="mt-1">{action}</div>}
      </div>
    </div>
  );
};
