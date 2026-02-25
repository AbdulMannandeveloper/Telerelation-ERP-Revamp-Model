import React from 'react';
import { LucideIcon, Search } from 'lucide-react';

interface SectionCardProps {
  children: React.ReactNode;
  className?: string;
}

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  actions?: React.ReactNode;
  className?: string;
}

interface SearchFieldProps {
  value: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
}

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: LucideIcon;
  className?: string;
}

const cn = (...values: Array<string | false | null | undefined>) => values.filter(Boolean).join(' ');

export const SectionCard: React.FC<SectionCardProps> = ({ children, className }) => {
  return (
    <section
      className={cn(
        'rounded-2xl border border-slate-100 bg-white shadow-sm',
        className
      )}
    >
      {children}
    </section>
  );
};

export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, subtitle, icon: Icon, actions, className }) => {
  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4', className)}>
      <div>
        <div className="flex items-center gap-2">
          {Icon && (
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-slate-100 text-slate-600">
              <Icon size={14} />
            </span>
          )}
          <h3 className="text-base font-bold text-slate-900">{title}</h3>
        </div>
        {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {actions}
    </div>
  );
};

export const SearchField: React.FC<SearchFieldProps> = ({ value, onChange, placeholder, className, inputClassName }) => {
  return (
    <div
      className={cn(
        'flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 focus-within:border-slate-300',
        className
      )}
    >
      <Search size={15} className="text-slate-400 shrink-0" />
      <input
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={cn('w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400', inputClassName)}
      />
    </div>
  );
};

export const EmptyState: React.FC<EmptyStateProps> = ({ title = 'No items found', description, icon: Icon, className }) => {
  return (
    <div className={cn('rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center', className)}>
      {Icon && (
        <span className="mx-auto inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm">
          <Icon size={16} />
        </span>
      )}
      <p className="mt-2 text-sm font-semibold text-slate-700">{title}</p>
      {description && <p className="mt-1 text-xs text-slate-500">{description}</p>}
    </div>
  );
};
