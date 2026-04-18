import React from 'react';
import { useAnalytics } from '../hooks/useAnalytics';
import RevenueChart from '../components/charts/RevenueChart';
import FilterBar from '../components/filters/FilterBar';
import DataTable from '../components/common/DataTable';
import ChartCard from '../components/common/ChartCard';
import { formatCurrency, formatNumber } from '../utils/formatters';

const columns = [
  { key: 'period', label: 'Period' },
  { key: 'orders', label: 'Orders', align: 'right', render: (v) => formatNumber(v) },
  { key: 'customers', label: 'Customers', align: 'right', render: (v) => formatNumber(v) },
  { key: 'revenue', label: 'Revenue', align: 'right', render: (v) => formatCurrency(v) },
  { key: 'profit', label: 'Profit', align: 'right', render: (v) => formatCurrency(v) },
  { key: 'avg_order_value', label: 'Avg Order', align: 'right', render: (v) => formatCurrency(v) },
];

export default function RevenuePage() {
  const { data, loading, error, refetch } = useAnalytics('revenue');

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-surface-900">Revenue Analytics</h1>
        <p className="text-sm text-surface-500 mt-0.5">Track revenue trends and growth over time</p>
      </div>

      <FilterBar showGroupBy />

      <div className="mb-6">
        <RevenueChart data={data} loading={loading} error={error} onRetry={refetch} />
      </div>

      <ChartCard title="Revenue Breakdown" subtitle="Detailed period data" loading={loading} error={error} onRetry={refetch}>
        <DataTable
          columns={columns}
          data={data || []}
          defaultSort={{ key: 'period', dir: 'desc' }}
          pageSize={12}
        />
      </ChartCard>
    </div>
  );
}
