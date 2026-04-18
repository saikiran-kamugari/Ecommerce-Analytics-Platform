import React, { createContext, useContext, useState, useCallback } from 'react';

const FilterContext = createContext(null);

const defaultFilters = {
  startDate: '2023-01-01',
  endDate: '2024-12-31',
  category: '',
  groupBy: 'month',
};

export function FilterProvider({ children }) {
  const [filters, setFilters] = useState(defaultFilters);

  const updateFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(defaultFilters);
  }, []);

  const getQueryParams = useCallback(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    return params.toString();
  }, [filters]);

  return (
    <FilterContext.Provider
      value={{ filters, updateFilter, resetFilters, getQueryParams }}
    >
      {children}
    </FilterContext.Provider>
  );
}

export function useFilters() {
  const context = useContext(FilterContext);
  if (!context) {
    throw new Error('useFilters must be used within a FilterProvider');
  }
  return context;
}
