import axios from 'axios';

// Get the backend URL - use environment variable or fallback to local
const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 
  `${window.location.protocol}//${window.location.hostname}:8000`;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Patients API
export const patientsAPI = {
  getAll: (params = {}) => api.get('/patients/', { params }),
  getById: (id) => api.get(`/patients/${id}`),
  create: (data) => api.post('/patients/', data),
  update: (id, data) => api.put(`/patients/${id}`, data),
  delete: (id) => api.delete(`/patients/${id}`),
};

// Appointments API
export const appointmentsAPI = {
  getAll: (params = {}) => api.get('/appointments/', { params }),
  getById: (id) => api.get(`/appointments/${id}`),
  create: (data) => api.post('/appointments/', data),
  update: (id, data) => api.put(`/appointments/${id}`, data),
  delete: (id) => api.delete(`/appointments/${id}`),
};

// Payments API
export const paymentsAPI = {
  getAll: (params = {}) => api.get('/payments/', { params }),
  getById: (id) => api.get(`/payments/${id}`),
  getByPatient: (patientId) => api.get(`/payments/patient/${patientId}`),
  create: (data) => api.post('/payments/', data),
  update: (id, data) => api.put(`/payments/${id}`, data),
  delete: (id) => api.delete(`/payments/${id}`),
};

// Patient Visits API
export const visitsAPI = {
  getAll: (params = {}) => api.get('/visits/', { params }),
  getById: (id) => api.get(`/visits/${id}`),
  create: (visit) => api.post('/visits/', visit),
  update: (id, visit) => api.put(`/visits/${id}`, visit),
  delete: (id) => api.delete(`/visits/${id}`),
};

// Analytics API
export const analyticsAPI = {
  getPatientStats: () => api.get('/analytics/patients'),
  getAppointmentStats: () => api.get('/analytics/appointments'),
  getFinanceStats: () => api.get('/analytics/finance'),
  getDashboardStats: (startDate = null, endDate = null) => {
    const params = new URLSearchParams();
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);
    const queryString = params.toString();
    return api.get(`/analytics/dashboard${queryString ? '?' + queryString : ''}`);
  },
  getAnalytics: (timeRange) => api.get(`/analytics/dashboard?days=${timeRange}`),
  getVisitStats: () => api.get('/analytics/visits'),
};

// Import/Export API
export const importExportAPI = {
  exportPatients: () => api.get('/export/patients', { responseType: 'blob' }),
  importPatients: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/import/patients', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};

export default api;