import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import ChartCard from '../common/ChartCard';
import { formatCurrency, formatNumber } from '../../utils/formatters';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-white border border-surface-200 rounded-lg shadow-lg p-3 text-xs">
      <p className="font-semibold text-surface-900 mb-1.5">{label}</p>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center gap-2 py-0.5">
          <div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-surface-600">{entry.name}:</span>
          <span className="font-medium text-surface-900">
            {entry.name.includes('revenue') || entry.name.includes('profit')
              ? formatCurrency(entry.value, true)
              : formatNumber(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function RevenueChart({ data, loading, error, onRetry }) {
  const [showProfit, setShowProfit] = useState(false);

  return (
    <ChartCard
      title="Revenue Over Time"
      subtitle="Revenue and order trends"
      loading={loading}
      error={error}
      onRetry={onRetry}
      height={350}
      actions={
        <button
          onClick={() => setShowProfit(!showProfit)}
          className={`text-xs px-2 py-1 rounded-md transition-colors ${
            showProfit
              ? 'bg-brand-100 text-brand-700'
              : 'bg-surface-100 text-surface-600 hover:bg-surface-200'
          }`}
        >
          {showProfit ? 'Hide Profit' : 'Show Profit'}
        </button>
      }
    >
      <ResponsiveContainer width="100%" height={350}>
        <ComposedChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e9ecef" vertical={false} />
          <XAxis
            dataKey="period"
            tick={{ fontSize: 11, fill: '#868e96' }}
            tickLine={false}
            axisLine={{ stroke: '#dee2e6' }}
          />
          <YAxis
            yAxisId="revenue"
            tick={{ fontSize: 11, fill: '#868e96' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => formatCurrency(v, true)}
          />
          <YAxis
            yAxisId="orders"
            orientation="right"
            tick={{ fontSize: 11, fill: '#868e96' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => formatNumber(v, true)}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: 11 }}
            iconType="circle"
            iconSize={8}
          />
          <Bar
            yAxisId="revenue"
            dataKey="revenue"
            name="Revenue"
            fill="#4263eb"
            radius={[4, 4, 0, 0]}
            barSize={20}
          />
          {showProfit && (
            <Bar
              yAxisId="revenue"
              dataKey="profit"
              name="Profit"
              fill="#37b24d"
              radius={[4, 4, 0, 0]}
              barSize={20}
            />
          )}
          <Line
            yAxisId="orders"
            dataKey="orders"
            name="Orders"
            stroke="#f76707"
            strokeWidth={2}
            dot={{ r: 3, fill: '#f76707' }}
            activeDot={{ r: 5 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
