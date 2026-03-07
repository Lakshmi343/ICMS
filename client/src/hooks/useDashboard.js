import { useState, useEffect } from 'react';
import ApiService from '../services/api';

export const useDashboard = (token) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await ApiService.getDashboardStats(token);
      setStats(response.data);
    } catch (err) {
      setError(err.message);
      console.error('Failed to fetch dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchDashboardStats();
    }
  }, [token]);

  return {
    stats,
    loading,
    error,
    fetchDashboardStats,
  };
};

export default useDashboard;
