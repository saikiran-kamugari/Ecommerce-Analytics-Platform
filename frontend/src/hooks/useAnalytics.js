import { useState, useEffect, useCallback } from 'react';
import { fetchOverview, fetchRevenue, fetchProducts, fetchCustomers, fetchGeo, setTokenProvider } from '../services/api';
import { getMockData } from '../services/mockData';
import { useAuth } from '../context/AuthContext';
import { useFilters } from '../context/FilterContext';
import config from '../utils/config';

const useMock = !config.api.endpoint || config.api.endpoint === 'http://localhost:3001';

const fetchFns = {
  overview: fetchOverview,
  revenue: fetchRevenue,
  products: fetchProducts,
  customers: fetchCustomers,
  geo: fetchGeo,
};

export function useAnalytics(endpoint) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { getToken } = useAuth();
  const { filters } = useFilters();

  // Set token provider once
  useEffect(() => {
    if (!useMock) {
      setTokenProvider(getToken);
    }
  }, [getToken]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      let result;
      if (useMock) {
        result = await getMockData(endpoint);
      } else {
        const params = {};
        if (filters.startDate) params.startDate = filters.startDate;
        if (filters.endDate) params.endDate = filters.endDate;
        if (filters.category) params.category = filters.category;
        if (filters.groupBy) params.groupBy = filters.groupBy;

        result = await fetchFns[endpoint](params);
      }

      setData(result?.data || []);
    } catch (err) {
      setError(err.message);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [endpoint, filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}
