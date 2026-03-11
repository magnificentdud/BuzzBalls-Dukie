import React from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle, Clock, XCircle, AlertCircle } from 'lucide-react';

const statusConfig = {
  pending: { icon: Clock, bg: 'bg-yellow-500/10', text: 'text-yellow-400', border: 'border-yellow-500/20', label: 'Pending' },
  approved: { icon: CheckCircle, bg: 'bg-green-500/10', text: 'text-green-400', border: 'border-green-500/20', label: 'Approved' },
  rejected: { icon: XCircle, bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20', label: 'Rejected' },
  waitlisted: { icon: AlertCircle, bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/20', label: 'Waitlisted' },
};

export default function StatusBadge({ status }) {
  const config = statusConfig[status] || statusConfig.pending;
  const Icon = config.icon;

  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium',
      config.bg, config.text, config.border
    )}>
      <Icon className="w-3 h-3" />
      {config.label}
    </span>
  );
}