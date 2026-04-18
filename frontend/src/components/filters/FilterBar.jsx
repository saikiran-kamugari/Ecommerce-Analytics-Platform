import React from 'react';
import { SlidersHorizontal, RotateCcw } from 'lucide-react';
import { useFilters } from '../../context/FilterContext';

const CATEGORIES = [
  '', 'Electronics', 'Clothing', 'Home & Kitchen', 'Books', 'Sports', 'Beauty', 'Toys',
];

export default function FilterBar({ showGroupBy = false }) {
  const { filters, updateFilter, resetFilters } = useFilters();

  return (
    <div className="card p-4 mb-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5 text-surface-600">
          <SlidersHorizontal size={14} />
          <span className="text-xs font-medium uppercase tracking-wide">Filters</span>
        </div>

        <div className="h-5 w-px bg-surface-200 hidden sm:block" />

        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="flex items-center gap-1.5">
            <label className="text-xs text-surface-500">From</label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => updateFilter('startDate', e.target.value)}
              className="input py-1.5 px-2 text-xs w-36"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <label className="text-xs text-surface-500">To</label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => updateFilter('endDate', e.target.value)}
              className="input py-1.5 px-2 text-xs w-36"
            />
          </div>

          <select
            value={filters.category}
            onChange={(e) => updateFilter('category', e.target.value)}
            className="input py-1.5 px-2 text-xs w-40"
          >
            <option value="">All Categories</option>
            {CATEGORIES.filter(Boolean).map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {showGroupBy && (
            <select
              value={filters.groupBy}
              onChange={(e) => updateFilter('groupBy', e.target.value)}
              className="input py-1.5 px-2 text-xs w-28"
            >
              <option value="day">Daily</option>
              <option value="week">Weekly</option>
              <option value="month">Monthly</option>
            </select>
          )}
        </div>

        <button
          onClick={resetFilters}
          className="flex items-center gap-1 text-xs text-surface-500 hover:text-surface-700 transition-colors"
        >
          <RotateCcw size={12} />
          Reset
        </button>
      </div>
    </div>
  );
}
