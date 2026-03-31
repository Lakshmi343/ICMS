import { useState, useEffect } from 'react';
import ApiService from '../services/api';

export const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const request = async (apiCall, ...args) => {
    try {
      setLoading(true);
      setError(null);
      const result = await apiCall(...args);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { request, loading, error };
};

export const useUsers = (token, filters = {}) => {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const { request, loading, error } = useApi();

  const fetchUsers = async (newFilters = {}) => {
    try {
      const response = await request(
        ApiService.getUsers,
        token,
        { ...filters, ...newFilters }
      );
      setUsers(response.users || response.data || []);
      setPagination(response.pagination);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    }
  };

  const fetchAllUsersPublic = async () => {
    try {
      const response = await request(ApiService.getAllUsersPublic);
      setUsers(response.data || []);
      return response;
    } catch (err) {
      console.error('Failed to fetch public users:', err);
      throw err;
    }
  };

  const createUser = async (userData) => {
    try {
      const response = await request(ApiService.createUser, token, userData);
      setUsers(prev => [response.user, ...prev]);
      return response;
    } catch (err) {
      console.error('Failed to create user:', err);
      throw err;
    }
  };

  const updateUser = async (userId, userData) => {
    try {
      const response = await request(ApiService.updateUser, token, userId, userData);
      setUsers(prev => prev.map(user =>
        user._id === userId ? response.user : user
      ));
      return response;
    } catch (err) {
      console.error('Failed to update user:', err);
      throw err;
    }
  };

  const updateUserStatus = async (userId, status) => {
    try {
      const response = await request(ApiService.updateUserStatus, token, userId, status);
      setUsers(prev => prev.map(user =>
        user._id === userId ? response.user : user
      ));
      return response;
    } catch (err) {
      console.error('Failed to update user status:', err);
      throw err;
    }
  };

  const deleteUser = async (userId) => {
    try {
      await request(ApiService.deleteUser, token, userId);
      setUsers(prev => prev.filter(user => user._id !== userId));
    } catch (err) {
      console.error('Failed to delete user:', err);
      throw err;
    }
  };

  const verifyStudentProfile = async (userId, status, comments) => {
    try {
      const response = await request(ApiService.verifyStudentProfile, token, userId, status, comments);
      setUsers(prev => prev.map(user =>
        user._id === userId ? response.user : user
      ));
      return response;
    } catch (err) {
      console.error('Failed to verify student profile:', err);
      throw err;
    }
  };

  // Create a stable string representation of filters for the dependency array
  const filtersString = JSON.stringify(filters);

  useEffect(() => {
    if (token) {
      fetchUsers();
    }
  }, [token, filtersString]);

  return {
    users,
    pagination,
    loading,
    error,
    fetchUsers,
    fetchAllUsersPublic,
    createUser,
    updateUser,
    updateUserStatus,
    deleteUser,
    verifyStudentProfile,
  };
};

export const useAcademic = (token) => {
  const [departments, setDepartments] = useState([]);
  const [degrees, setDegrees] = useState([]);
  const [courses, setCourses] = useState([]);
  const { request, loading, error } = useApi();

  const fetchDepartments = async () => {
    try {
      const response = await request(ApiService.getDepartments, token);
      setDepartments(response.data || []);
    } catch (err) { console.error(err); }
  };

  const createDepartment = async (data) => {
    const response = await request(ApiService.createDepartment, token, data);
    setDepartments(prev => [...prev, response.data]);
    return response;
  };

  const fetchDegrees = async () => {
    try {
      const response = await request(ApiService.getDegreeTypes, token);
      setDegrees(response.data || []);
    } catch (err) { console.error(err); }
  };

  const createDegree = async (data) => {
    const response = await request(ApiService.createDegreeType, token, data);
    setDegrees(prev => [...prev, response.data]);
    return response;
  };

  const fetchCourses = async (filters = {}) => {
    try {
      const response = await request(ApiService.getCourses, token, filters);
      setCourses(response.data || []);
    } catch (err) { console.error(err); }
  };

  const createCourse = async (data) => {
    const response = await request(ApiService.createCourse, token, data);
    setCourses(prev => [...prev, response.data]);
    return response;
  };

  return {
    loading,
    error,
    departments,
    degrees,
    courses,
    fetchDepartments,
    createDepartment,
    fetchDegrees,
    createDegree,
    fetchCourses,
    createCourse
  };
};

export const useFees = (token) => {
  const [feePayments, setFeePayments] = useState([]);
  const [studentInfo, setStudentInfo] = useState(null);
  const { request, loading, error } = useApi();

  const fetchMyFees = async (queries = {}) => {
    try {
      const response = await request(ApiService.getMyFees, token, queries);
      setFeePayments(response.feePayments || []);
      setStudentInfo(response.studentInfo || null);
      return response;
    } catch (err) {
      console.error('Failed to fetch fees:', err);
    }
  };

  const payFeeOnline = async (data) => {
    const response = await request(ApiService.payFeeOnline, token, data);
    await fetchMyFees(); // Refresh after payment
    return response;
  };

  useEffect(() => {
    if (token) {
      fetchMyFees();
    }
  }, [token]);

  return {
    loading,
    error,
    feePayments,
    studentInfo,
    fetchMyFees,
    payFeeOnline
  };
};

export default useApi;
