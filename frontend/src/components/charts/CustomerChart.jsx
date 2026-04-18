import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import ChartCard from '../common/ChartCard';
import { formatCurrency, formatNumber } from '../../utils/formatters';

const TIER_COLORS = {
  platinum: '#845ef7',
  gold: '#f59f00',
  silver: '#adb5bd',
  bronze: '#e8590c',
};

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-white border border-surface-200 rounded-lg shadow-lg p-3 text-xs">
      <p className="font-semibold text-surface-900 mb-1 capitalize">{d.tier} Tier</p>
      <div className="space-y-0.5">
        <p>Customers: <span className="font-medium">{formatNumber(d.customer_count)}</span></p>
        <p>Revenue: <span className="font-medium">{formatCurrency(d.total_revenue)}</span></p>
        <p>Avg Order: <span className="font-medium">{formatCurrency(d.avg_order_value)}</span></p>
        <p>Orders: <span className="font-medium">{formatNumber(d.total_orders)}</span></p>
      </div>
    </div>
  );
}

function renderCustomLabel({ cx, cy, midAngle, innerRadius, outerRadius, percent }) {
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  if (percent < 0.08) return null;

  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={600}>
      {(percent * 100).toFixed(0)}%
    </text>
  );
}

export default function CustomerChart({ data, loading, error, onRetry }) {
  return (
    <ChartCard
      title="Customer Segments"
      subtitle="Revenue distribution by tier"
      loading={loading}
      error={error}
      onRetry={onRetry}
      height={320}
    >
      <ResponsiveContainer width="100%" height={320}>
        <PieChart>
          <Pie
            data={data || []}
            cx="50%"
            cy="50%"
            innerRadius={65}
            outerRadius={110}
            paddingAngle={3}
            dataKey="total_revenue"
            nameKey="tier"
            labelLine={false}
            label={renderCustomLabel}
          >
            {(data || []).map((entry) => (
              <Cell
                key={entry.tier}
                fill={TIER_COLORS[entry.tier] || '#868e96'}
                stroke="white"
                strokeWidth={2}
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={(value) => <span className="text-xs capitalize text-surface-700">{value}</span>}
            iconType="circle"
            iconSize={8}
          />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
