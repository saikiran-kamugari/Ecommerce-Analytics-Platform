import React from 'react';
import { useAnalytics } from '../hooks/useAnalytics';
import ProductChart from '../components/charts/ProductChart';
import FilterBar from '../components/filters/FilterBar';
import DataTable from '../components/common/DataTable';
import ChartCard from '../components/common/ChartCard';
import { formatCurrency, formatNumber, truncate } from '../utils/formatters';

const columns = [
  { key: 'product_name', label: 'Product', render: (v) => truncate(v, 35) },
  { key: 'category', label: 'Category' },
  { key: 'brand', label: 'Brand' },
  { key: 'times_ordered', label: 'Orders', align: 'right', render: (v) => formatNumber(v) },
  { key: 'total_units', label: 'Units', align: 'right', render: (v) => formatNumber(v) },
  { key: 'total_revenue', label: 'Revenue', align: 'right', render: (v) => formatCurrency(v) },
  { key: 'total_profit', label: 'Profit', align: 'right', render: (v) => formatCurrency(v) },
  { key: 'avg_order_value', label: 'Avg Order', align: 'right', render: (v) => formatCurrency(v) },
];

export default function ProductsPage() {
  const { data, loading, error, refetch } = useAnalytics('products');

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-surface-900">Product Performance</h1>
        <p className="text-sm text-surface-500 mt-0.5">Analyze top-performing products and categories</p>
      </div>

      <FilterBar />

      <div className="mb-6">
        <ProductChart data={data} loading={loading} error={error} onRetry={refetch} />
      </div>

      <ChartCard title="All Products" subtitle="Sortable product data" loading={loading} error={error} onRetry={refetch}>
        <DataTable
          columns={columns}
          data={data || []}
          defaultSort={{ key: 'total_revenue', dir: 'desc' }}
          pageSize={10}
        />
      </ChartCard>
    </div>
  );
}
