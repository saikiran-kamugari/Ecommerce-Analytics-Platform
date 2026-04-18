import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import ChartCard from '../common/ChartCard';
import { formatCurrency, truncate, CHART_COLORS } from '../../utils/formatters';

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-white border border-surface-200 rounded-lg shadow-lg p-3 text-xs max-w-60">
      <p className="font-semibold text-surface-900 mb-1">{d.product_name}</p>
      <p className="text-surface-500 mb-1.5">{d.category} — {d.brand}</p>
      <div className="space-y-0.5">
        <p>Revenue: <span className="font-medium">{formatCurrency(d.total_revenue)}</span></p>
        <p>Profit: <span className="font-medium">{formatCurrency(d.total_profit)}</span></p>
        <p>Units Sold: <span className="font-medium">{d.total_units?.toLocaleString()}</span></p>
        <p>Orders: <span className="font-medium">{d.times_ordered?.toLocaleString()}</span></p>
      </div>
    </div>
  );
}

export default function ProductChart({ data, loading, error, onRetry }) {
  const chartData = (data || []).slice(0, 10).map((d) => ({
    ...d,
    short_name: truncate(d.product_name, 20),
  }));

  return (
    <ChartCard
      title="Top Products by Revenue"
      subtitle="Top 10 products"
      loading={loading}
      error={error}
      onRetry={onRetry}
      height={350}
    >
      <ResponsiveContainer width="100%" height={350}>
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e9ecef" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fontSize: 11, fill: '#868e96' }}
            tickFormatter={(v) => formatCurrency(v, true)}
            tickLine={false}
            axisLine={{ stroke: '#dee2e6' }}
          />
          <YAxis
            type="category"
            dataKey="short_name"
            width={140}
            tick={{ fontSize: 10, fill: '#495057' }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="total_revenue" name="Revenue" radius={[0, 4, 4, 0]} barSize={18}>
            {chartData.map((_, i) => (
              <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
