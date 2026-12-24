import type { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  color: string;
  isCurrency?: boolean;
}

export default function StatsCard({
  title,
  value,
  icon: Icon,
  color,
  isCurrency = false,
}: StatsCardProps) {
  return (
    <div className="rounded-2xl border border-border bg-white p-6 transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-muted">
          {title}
        </p>

        <div
          className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${color}`}
        >
          <Icon size={24} />
        </div>
      </div>

      <h2 className="mt-4 text-3xl font-bold text-heading">
        {isCurrency && '৳'}
        {value.toLocaleString('en-US')}
      </h2>
    </div>
  );
}