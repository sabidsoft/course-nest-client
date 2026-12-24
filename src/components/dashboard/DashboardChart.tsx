'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface DashboardChartProps {
  title: string;
  data: {
    month: string;
    value: number;
  }[];
  isCurrency?: boolean;
}

export default function DashboardChart({
  title,
  data,
  isCurrency = false,
}: DashboardChartProps) {
  const chartData = data.map((item) => ({
    month: new Date(`${item.month}-01T00:00:00Z`).toLocaleDateString(
      'en-US',
      {
        month: 'short',
        timeZone: 'UTC',
      }
    ),
    value: item.value,
  }));

  return (
    <div className="min-w-0 rounded-2xl border border-border bg-white p-5 sm:p-6">
      <div className="mb-8">
        <h2 className="text-lg font-bold text-heading">
          {title}
        </h2>

        <p className="mt-1 text-sm text-muted">
          Last 6 months
        </p>
      </div>

      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData}>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#e2e8f0"
          />

          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#64748b', fontSize: 12 }}
          />

          <YAxis
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
            tick={{ fill: '#64748b', fontSize: 12 }}
            tickFormatter={(value) =>
              isCurrency
                ? `৳${Number(value).toLocaleString('en-US')}`
                : String(value)
            }
          />

          <Tooltip
            cursor={{ fill: '#eef2ff' }}
            formatter={(value) =>
              isCurrency
                ? `৳${Number(value).toLocaleString('en-US')}`
                : String(value)
            }
          />

          <Bar
            dataKey="value"
            name={isCurrency ? 'Revenue' : 'Enrollments'}
            fill="#4f46e5"
            radius={[8, 8, 0, 0]}
            maxBarSize={50}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}