import React, { createContext, useContext, useReducer, useEffect } from 'react';
import ApiService from '../services/api';

const AuthContext = createContext();

const initialState = {
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN_START':
      return {
        ...state,
        isLoading: true,
        error: null,
      };
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    case 'LOGIN_FAILURE':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload,
      };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      };
    case 'LOAD_USER_SUCCESS':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    case 'LOAD_USER_FAILURE':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const loadUser = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const response = await ApiService.getCurrentUser(token);
        dispatch({
          type: 'LOAD_USER_SUCCESS',
          payload: response.user,
        });
      } catch (error) {
        localStorage.removeItem('token');
        dispatch({ type: 'LOAD_USER_FAILURE' });
      }
    } else {
      dispatch({ type: 'LOAD_USER_FAILURE' });
    }
  };

  // Load user from token on app start
  useEffect(() => {
    loadUser();
  }, []);

  const refreshUser = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const response = await ApiService.getCurrentUser(token);
        dispatch({
          type: 'LOAD_USER_SUCCESS',
          payload: response.user,
        });
        return response.user;
      } catch (error) {
        console.error('Failed to refresh user:', error);
      }
    }
  };

  const adminLogin = async (credentials) => {
    try {
      dispatch({ type: 'LOGIN_START' });
      const response = await ApiService.adminLogin(credentials);
      
      localStorage.setItem('token', response.token);
      
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: {
          user: response.user,
          token: response.token,
        },
      });
      
      return response;
    } catch (error) {
      dispatch({
        type: 'LOGIN_FAILURE',
        payload: error.message,
      });
      throw error;
    }
  };

  const createAdmin = async (adminData) => {
    try {
      dispatch({ type: 'LOGIN_START' });
      const response = await ApiService.createAdmin(adminData);
      
      // After creating admin, automatically login
      const loginResponse = await ApiService.adminLogin({
        email: adminData.email,
        password: adminData.password
      });
      
      localStorage.setItem('token', loginResponse.token);
      
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: {
          user: loginResponse.user,
          token: loginResponse.token,
        },
      });
      
      return { ...response, ...loginResponse };
    } catch (error) {
      dispatch({
        type: 'LOGIN_FAILURE',
        payload: error.message,
      });
      throw error;
    }
  };

  const userLogin = async (credentials) => {
    try {
      dispatch({ type: 'LOGIN_START' });
      const response = await ApiService.userLogin(credentials);
      
      localStorage.setItem('token', response.token);
      
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: {
          user: response.user,
          token: response.token,
        },
      });
      
      return response;
    } catch (error) {
      dispatch({
        type: 'LOGIN_FAILURE',
        payload: error.message,
      });
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    dispatch({ type: 'LOGOUT' });
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const value = {
    ...state,
    adminLogin,
    createAdmin,
    userLogin,
    logout,
    clearError,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
