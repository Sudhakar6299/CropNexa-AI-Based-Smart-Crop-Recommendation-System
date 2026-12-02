import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown, AlertCircle, Database } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: string | number;
  unit?: string;
  description: string;
  icon: LucideIcon;
  accent?: 'green' | 'blue' | 'brown' | 'amber' | 'red';
  trend?: { label: string; positive?: boolean } | null;
}

const ACCENT_MAP = {
  green: { bg: 'bg-[#237A4B]/10', text: 'text-[#237A4B]', border: 'border-[#237A4B]/20' },
  blue: { bg: 'bg-[#3186C8]/10', text: 'text-[#3186C8]', border: 'border-[#3186C8]/20' },
  brown: { bg: 'bg-[#A8794F]/10', text: 'text-[#A8794F]', border: 'border-[#A8794F]/20' },
  amber: { bg: 'bg-[#E6A23C]/12', text: 'text-[#B87B1B]', border: 'border-[#E6A23C]/25' },
  red: { bg: 'bg-[#D9534F]/10', text: 'text-[#D9534F]', border: 'border-[#D9534F]/20' },
};

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  unit,
  description,
  icon: Icon,
  accent = 'green',
  trend,
}) => {
  const palette = ACCENT_MAP[accent];
  return (
    <div className="agri-card agri-card-hover p-4 flex flex-col justify-between h-full">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#68766B] tracking-wide uppercase truncate">
            {title}
          </p>
          <div className="mt-1.5 flex items-baseline gap-1.5 flex-wrap">
            <span className="text-2xl font-bold text-[#243329] tabular-nums leading-tight">
              {value}
            </span>
            {unit && (
              <span className="text-xs font-medium text-[#68766B]">{unit}</span>
            )}
          </div>
        </div>
        <div className={`p-2.5 rounded-xl border shrink-0 ${palette.bg} ${palette.text} ${palette.border}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-[#E4EAE2] flex items-center justify-between gap-2">
        <p className="text-xs text-[#68766B] leading-snug line-clamp-2">{description}</p>
        {trend && (
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
              trend.positive
                ? 'bg-[#237A4B]/10 text-[#237A4B]'
                : 'bg-[#E6A23C]/15 text-[#A76D11]'
            }`}
          >
            {trend.positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {trend.label}
          </span>
        )}
      </div>
    </div>
  );
};

export const LoadingSkeleton: React.FC<{ rows?: number; height?: string }> = ({
  rows = 3,
  height = 'h-28',
}) => (
  <div className="space-y-4 animate-pulse">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className={`agri-card ${height} bg-[#EEF3EC]`} />
      ))}
    </div>
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="agri-card h-56 bg-[#EEF3EC]" />
    ))}
  </div>
);

export const EmptyStateCard: React.FC<{
  title: string;
  message: string;
  icon?: 'alert' | 'database';
}> = ({ title, message, icon = 'database' }) => (
  <div className="agri-card p-8 text-center flex flex-col items-center justify-center">
    <div className="w-11 h-11 rounded-full bg-[#E6A23C]/12 text-[#B87B1B] flex items-center justify-center mb-3">
      {icon === 'alert' ? <AlertCircle className="w-5 h-5" /> : <Database className="w-5 h-5" />}
    </div>
    <h3 className="text-sm font-semibold text-[#243329]">{title}</h3>
    <p className="text-xs text-[#68766B] mt-1 max-w-md leading-relaxed">{message}</p>
  </div>
);

export const StatusBadge: React.FC<{
  status: string;
  tone?: 'green' | 'blue' | 'brown' | 'amber' | 'red' | 'neutral';
}> = ({ status, tone }) => {
  const inferred =
    tone ||
    (/high|sufficient|neutral|non saline|complete|optimal/i.test(status)
      ? 'green'
      : /medium|partial|modelled|farmer/i.test(status)
      ? 'amber'
      : /low|deficient|acidic|alkaline|saline|critical/i.test(status)
      ? 'red'
      : /measured|nasa|cgwb/i.test(status)
      ? 'blue'
      : 'neutral');

  const styles = {
    green: 'bg-[#237A4B]/10 text-[#164B35] border-[#237A4B]/20',
    blue: 'bg-[#3186C8]/10 text-[#1D5E94] border-[#3186C8]/20',
    brown: 'bg-[#A8794F]/12 text-[#734E2D] border-[#A8794F]/25',
    amber: 'bg-[#E6A23C]/15 text-[#9C650D] border-[#E6A23C]/30',
    red: 'bg-[#D9534F]/12 text-[#A8322E] border-[#D9534F]/25',
    neutral: 'bg-[#F5F8F2] text-[#68766B] border-[#E4EAE2]',
  }[inferred];

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${styles}`}>
      {status}
    </span>
  );
};
