import React from 'react';
import { ChartSkeleton, ErrorState } from './Skeleton';

export default function ChartCard({ title, subtitle, loading, error, onRetry, height = 300, children, actions }) {
  if (loading) return <ChartSkeleton height={height} />;
  if (error) return <ErrorState message={error} onRetry={onRetry} />;

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-display text-sm font-semibold text-surface-900">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-surface-500 mt-0.5">{subtitle}</p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
      {children}
    </div>
  );
}
