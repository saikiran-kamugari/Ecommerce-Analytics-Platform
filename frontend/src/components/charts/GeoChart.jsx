import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import ChartCard from '../common/ChartCard';
import { formatCurrency, formatNumber } from '../../utils/formatters';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-white border border-surface-200 rounded-lg shadow-lg p-3 text-xs">
      <p className="font-semibold text-surface-900 mb-1">{label}</p>
      <div className="space-y-0.5">
        <p>Revenue: <span className="font-medium">{formatCurrency(d.total_revenue)}</span></p>
        <p>Orders: <span className="font-medium">{formatNumber(d.order_count)}</span></p>
        <p>Customers: <span className="font-medium">{formatNumber(d.unique_customers)}</span></p>
        <p>Avg Order: <span className="font-medium">{formatCurrency(d.avg_order_value)}</span></p>
      </div>
    </div>
  );
}

export default function GeoChart({ data, loading, error, onRetry }) {
  return (
    <ChartCard
      title="Revenue by State"
      subtitle="Geographic distribution"
      loading={loading}
      error={error}
      onRetry={onRetry}
      height={350}
    >
      <ResponsiveContainer width="100%" height={350}>
        <BarChart data={(data || []).slice(0, 15)} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e9ecef" vertical={false} />
          <XAxis
            dataKey="state"
            tick={{ fontSize: 11, fill: '#868e96' }}
            tickLine={false}
            axisLine={{ stroke: '#dee2e6' }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#868e96' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => formatCurrency(v, true)}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar
            dataKey="total_revenue"
            name="Revenue"
            fill="#4263eb"
            radius={[4, 4, 0, 0]}
            barSize={28}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
