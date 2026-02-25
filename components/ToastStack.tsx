import React from 'react';
import { CheckCircle2, CircleAlert, XCircle } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: number;
  type: ToastType;
  message: string;
}

interface ToastStackProps {
  toasts: ToastMessage[];
}

export const ToastStack: React.FC<ToastStackProps> = ({ toasts }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[80] space-y-2 pointer-events-none">
      {toasts.map((toast) => {
        const classes =
          toast.type === 'success'
            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
            : toast.type === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-800'
              : 'border-blue-200 bg-blue-50 text-blue-800';

        const accent =
          toast.type === 'success'
            ? 'bg-emerald-500'
            : toast.type === 'error'
              ? 'bg-rose-500'
              : 'bg-blue-500';

        const iconTone =
          toast.type === 'success'
            ? 'bg-emerald-100 text-emerald-700'
            : toast.type === 'error'
              ? 'bg-rose-100 text-rose-700'
              : 'bg-blue-100 text-blue-700';

        const Icon = toast.type === 'success' ? CheckCircle2 : toast.type === 'error' ? XCircle : CircleAlert;

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto relative min-w-[300px] max-w-[380px] overflow-hidden rounded-2xl border shadow-[0_16px_40px_-18px_rgba(15,23,42,0.55)] backdrop-blur-sm ${classes}`}
          >
            <div className={`absolute inset-x-0 top-0 h-0.5 ${accent}`} />
            <div className="flex items-start gap-3 px-3 py-2.5">
              <div className={`mt-0.5 flex h-6 w-6 items-center justify-center rounded-full ${iconTone}`}>
                <Icon size={14} className="shrink-0" />
              </div>
              <p className="text-sm font-semibold leading-relaxed">{toast.message}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};
