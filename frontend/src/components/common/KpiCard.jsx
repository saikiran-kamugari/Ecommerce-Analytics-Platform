import React from 'react';
import clsx from 'clsx';

export default function KpiCard({ title, value, subtitle, icon: Icon, trend, color = 'brand' }) {
  const colorMap = {
    brand: 'bg-brand-50 text-brand-600',
    green: 'bg-emerald-50 text-emerald-600',
    orange: 'bg-orange-50 text-orange-600',
    purple: 'bg-violet-50 text-violet-600',
  };

  return (
    <div className="card p-5 hover:shadow-card-hover transition-shadow duration-200">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-surface-500 uppercase tracking-wide mb-1">
            {title}
          </p>
          <p className="text-2xl font-display font-bold text-surface-900 truncate">
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-surface-500 mt-1">{subtitle}</p>
          )}
          {trend !== undefined && (
            <p
              className={clsx(
                'text-xs font-medium mt-1.5',
                trend >= 0 ? 'text-emerald-600' : 'text-red-500'
              )}
            >
              {trend >= 0 ? '↑' : '↓'} {Math.abs(trend).toFixed(1)}% vs prev
            </p>
          )}
        </div>
        {Icon && (
          <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', colorMap[color])}>
            <Icon size={20} />
          </div>
        )}
      </div>
    </div>
  );
}
