import React from 'react';
import { useAnalytics } from '../hooks/useAnalytics';
import CustomerChart from '../components/charts/CustomerChart';
import FilterBar from '../components/filters/FilterBar';
import DataTable from '../components/common/DataTable';
import ChartCard from '../components/common/ChartCard';
import KpiCard from '../components/common/KpiCard';
import { CardSkeleton } from '../components/common/Skeleton';
import { formatCurrency, formatNumber } from '../utils/formatters';
import { Users, Crown, Award, Shield } from 'lucide-react';

const tierIcons = { platinum: Crown, gold: Award, silver: Shield, bronze: Users };

const columns = [
  {
    key: 'tier',
    label: 'Tier',
    render: (v) => (
      <span className="inline-flex items-center gap-1.5 capitalize font-medium">
        <span className={`w-2 h-2 rounded-full ${
          v === 'platinum' ? 'bg-violet-500' :
          v === 'gold' ? 'bg-yellow-500' :
          v === 'silver' ? 'bg-gray-400' : 'bg-orange-500'
        }`} />
        {v}
      </span>
    ),
  },
  { key: 'customer_count', label: 'Customers', align: 'right', render: (v) => formatNumber(v) },
  { key: 'total_orders', label: 'Orders', align: 'right', render: (v) => formatNumber(v) },
  { key: 'total_revenue', label: 'Revenue', align: 'right', render: (v) => formatCurrency(v) },
  { key: 'avg_order_value', label: 'Avg Order', align: 'right', render: (v) => formatCurrency(v) },
  { key: 'total_profit', label: 'Profit', align: 'right', render: (v) => formatCurrency(v) },
];

export default function CustomersPage() {
  const { data, loading, error, refetch } = useAnalytics('customers');

  const totalCustomers = (data || []).reduce((s, d) => s + (d.customer_count || 0), 0);
  const totalRevenue = (data || []).reduce((s, d) => s + (d.total_revenue || 0), 0);

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-surface-900">Customer Segments</h1>
        <p className="text-sm text-surface-500 mt-0.5">Understand your customer base and spending patterns</p>
      </div>

      <FilterBar />

      {/* Tier KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          (data || []).map((tier) => {
            const Icon = tierIcons[tier.tier] || Users;
            return (
              <KpiCard
                key={tier.tier}
                title={`${tier.tier} Tier`}
                value={formatNumber(tier.customer_count)}
                subtitle={`${formatCurrency(tier.total_revenue, true)} revenue`}
                icon={Icon}
                color={tier.tier === 'platinum' ? 'purple' : tier.tier === 'gold' ? 'orange' : 'brand'}
              />
            );
          })
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
        <CustomerChart data={data} loading={loading} error={error} onRetry={refetch} />

        <ChartCard title="Segment Details" subtitle="Tier comparison" loading={loading} error={error} onRetry={refetch}>
          <DataTable
            columns={columns}
            data={data || []}
            defaultSort={{ key: 'total_revenue', dir: 'desc' }}
          />
        </ChartCard>
      </div>
    </div>
  );
}
