import React from 'react';
import { useAnalytics } from '../hooks/useAnalytics';
import GeoChart from '../components/charts/GeoChart';
import FilterBar from '../components/filters/FilterBar';
import DataTable from '../components/common/DataTable';
import ChartCard from '../components/common/ChartCard';
import { formatCurrency, formatNumber } from '../utils/formatters';

const columns = [
  {
    key: 'state',
    label: 'State',
    render: (v) => <span className="font-medium">{v}</span>,
  },
  { key: 'order_count', label: 'Orders', align: 'right', render: (v) => formatNumber(v) },
  { key: 'unique_customers', label: 'Customers', align: 'right', render: (v) => formatNumber(v) },
  { key: 'total_revenue', label: 'Revenue', align: 'right', render: (v) => formatCurrency(v) },
  { key: 'avg_order_value', label: 'Avg Order', align: 'right', render: (v) => formatCurrency(v) },
];

export default function GeoPage() {
  const { data, loading, error, refetch } = useAnalytics('geo');

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-surface-900">Geographic Analytics</h1>
        <p className="text-sm text-surface-500 mt-0.5">Regional distribution of orders and revenue</p>
      </div>

      <FilterBar />

      <div className="mb-6">
        <GeoChart data={data} loading={loading} error={error} onRetry={refetch} />
      </div>

      <ChartCard title="State Breakdown" subtitle="All states ranked by revenue" loading={loading} error={error} onRetry={refetch}>
        <DataTable
          columns={columns}
          data={data || []}
          defaultSort={{ key: 'total_revenue', dir: 'desc' }}
          pageSize={15}
        />
      </ChartCard>
    </div>
  );
}
