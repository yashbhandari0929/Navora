import { Badge } from '@/components/ui/badge';

interface StatusBadgeProps {
  status: string;
}

export const StatusBadge = ({ status }: StatusBadgeProps) => {
  let variant: 'default' | 'secondary' | 'destructive' | 'outline' = 'default';
  let className = '';

  switch (status.toUpperCase()) {
    case 'PENDING':
    case 'WAITING':
    case 'DRAFT':
    case 'NEGOTIATION':
    case 'PENDING_APPROVAL':
      variant = 'secondary';
      className = 'bg-amber-100 text-amber-800 hover:bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400';
      break;
    case 'APPROVED':
    case 'ACCEPTED':
    case 'DELIVERED':
    case 'COMPLETED':
      variant = 'secondary';
      className = 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400';
      break;
    case 'REJECTED':
    case 'CRITICAL':
      variant = 'destructive';
      break;
    case 'PUBLISHED':
    case 'SOURCED':
    case 'BERTHED':
    case 'LOADING':
      variant = 'secondary';
      className = 'bg-blue-100 text-blue-800 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400';
      break;
    default:
      variant = 'outline';
  }

  return (
    <Badge variant={variant} className={`font-medium ${className}`}>
      {status.replace(/_/g, ' ')}
    </Badge>
  );
};
