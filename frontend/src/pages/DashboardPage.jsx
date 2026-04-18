import React from 'react';
import { DollarSign, ShoppingCart, Users, TrendingUp, Package, BarChart3 } from 'lucide-react';
import { useAnalytics } from '../hooks/useAnalytics';
import KpiCard from '../components/common/KpiCard';
import { CardSkeleton } from '../components/common/Skeleton';
import RevenueChart from '../components/charts/RevenueChart';
import CustomerChart from '../components/charts/CustomerChart';
import ProductChart from '../components/charts/ProductChart';
import GeoChart from '../components/charts/GeoChart';
import FilterBar from '../components/filters/FilterBar';
import { formatCurrency, formatNumber } from '../utils/formatters';

export default function DashboardPage() {
  const overview = useAnalytics('overview');
  const revenue = useAnalytics('revenue');
  const products = useAnalytics('products');
  const customers = useAnalytics('customers');
  const geo = useAnalytics('geo');

  const kpis = overview.data?.[0] || {};

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-surface-900">Dashboard</h1>
        <p className="text-sm text-surface-500 mt-0.5">Overview of your e-commerce performance</p>
      </div>

      <FilterBar />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        {overview.loading ? (
          Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          <>
            <KpiCard
              title="Total Revenue"
              value={formatCurrency(kpis.total_revenue, true)}
              icon={DollarSign}
              color="brand"
            />
            <KpiCard
              title="Total Orders"
              value={formatNumber(kpis.total_orders)}
              icon={ShoppingCart}
              color="orange"
            />
            <KpiCard
              title="Customers"
              value={formatNumber(kpis.total_customers)}
              icon={Users}
              color="purple"
            />
            <KpiCard
              title="Avg Order Value"
              value={formatCurrency(kpis.avg_order_value)}
              icon={TrendingUp}
              color="green"
            />
            <KpiCard
              title="Total Profit"
              value={formatCurrency(kpis.total_profit, true)}
              icon={BarChart3}
              color="brand"
            />
            <KpiCard
              title="Units Sold"
              value={formatNumber(kpis.total_units_sold)}
              icon={Package}
              color="orange"
            />
          </>
        )}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
        <div className="xl:col-span-2">
          <RevenueChart
            data={revenue.data}
            loading={revenue.loading}
            error={revenue.error}
            onRetry={revenue.refetch}
          />
        </div>
        <CustomerChart
          data={customers.data}
          loading={customers.loading}
          error={customers.error}
          onRetry={customers.refetch}
        />
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ProductChart
          data={products.data}
          loading={products.loading}
          error={products.error}
          onRetry={products.refetch}
        />
        <GeoChart
          data={geo.data}
          loading={geo.loading}
          error={geo.error}
          onRetry={geo.refetch}
        />
      </div>
    </div>
  );
}
