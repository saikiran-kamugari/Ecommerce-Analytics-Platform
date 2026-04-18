import React from 'react';

export function CardSkeleton() {
  return (
    <div className="card p-5 animate-pulse">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="h-3 w-20 bg-surface-200 rounded mb-3" />
          <div className="h-7 w-32 bg-surface-200 rounded mb-2" />
          <div className="h-3 w-24 bg-surface-200 rounded" />
        </div>
        <div className="w-10 h-10 bg-surface-200 rounded-xl" />
      </div>
    </div>
  );
}

export function ChartSkeleton({ height = 300 }) {
  return (
    <div className="card p-5 animate-pulse">
      <div className="h-4 w-40 bg-surface-200 rounded mb-4" />
      <div className="bg-surface-100 rounded-lg" style={{ height }} />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="card p-5 animate-pulse">
      <div className="h-4 w-40 bg-surface-200 rounded mb-4" />
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex gap-4">
            <div className="h-4 flex-1 bg-surface-200 rounded" />
            <div className="h-4 w-20 bg-surface-200 rounded" />
            <div className="h-4 w-24 bg-surface-200 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="card p-8 text-center">
      <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-3">
        <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      </div>
      <p className="text-sm text-surface-600 mb-3">{message || 'Something went wrong'}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary text-sm">
          Try Again
        </button>
      )}
    </div>
  );
}
