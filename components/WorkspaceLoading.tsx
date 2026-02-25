import React from 'react';
import { Loader2 } from 'lucide-react';

interface WorkspaceLoadingProps {
  message: string;
  className?: string;
}

export const WorkspaceLoading: React.FC<WorkspaceLoadingProps> = ({ message, className = '' }) => {
  return (
    <div className={`rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 shadow-sm ${className}`}>
      <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
        <Loader2 size={16} className="animate-spin text-[#002B5C]" />
        <span>{message}</span>
      </div>
    </div>
  );
};
