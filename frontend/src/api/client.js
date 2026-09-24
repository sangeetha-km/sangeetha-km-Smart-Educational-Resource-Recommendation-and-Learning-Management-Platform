const API_BASE = '/api';

export const getStoredToken = () => localStorage.getItem('smartlearn_token');
export const setStoredToken = (token) => localStorage.setItem('smartlearn_token', token);
export const clearStoredToken = () => {
  localStorage.removeItem('smartlearn_token');
  localStorage.removeItem('smartlearn_user');
};

export async function apiRequest(endpoint, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const config = {
    ...options,
    headers
  };

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, config);
    if (response.status === 204) {
      return null;
    }
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail || 'An unexpected API error occurred');
    }
    return data;
  } catch (error) {
    console.error(`API Error on ${endpoint}:`, error);
    throw error;
  }
}

// API Service Functions
export const api = {
  // Auth
  login: (email, password) => 
    apiRequest('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (userData) => 
    apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  getProfile: () => 
    apiRequest('/auth/me'),
  updateProfile: (profileData) => 
    apiRequest('/auth/me', { method: 'PUT', body: JSON.stringify(profileData) }),

  // Student
  getStudentDashboard: () => 
    apiRequest('/students/dashboard'),
  getCourses: () => 
    apiRequest('/students/courses'),
  enrollCourse: (courseId) => 
    apiRequest(`/students/courses/${courseId}/enroll`, { method: 'POST' }),

  // Recommendations (ML)
  getRecommendations: (limit = 6) => 
    apiRequest(`/recommendations?limit=${limit}`),
  getRecommendationDiagnostics: () => 
    apiRequest('/recommendations/diagnostics'),

  // Resources
  getResources: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val && val !== 'All') query.append(key, val);
    });
    return apiRequest(`/resources?${query.toString()}`);
  },
  getResourceDetail: (id) => 
    apiRequest(`/resources/${id}`),
  getResourceMetadata: () => 
    apiRequest('/resources/subjects-and-topics'),
  createResource: (data) => 
    apiRequest('/resources', { method: 'POST', body: JSON.stringify(data) }),
  deleteResource: (id) => 
    apiRequest(`/resources/${id}`, { method: 'DELETE' }),

  // Quizzes
  getQuizzes: (subject) => {
    const q = subject && subject !== 'All' ? `?subject=${encodeURIComponent(subject)}` : '';
    return apiRequest(`/quizzes${q}`);
  },
  getQuizDetail: (quizId) => 
    apiRequest(`/quizzes/${quizId}`),
  submitQuiz: (quizId, answers) => 
    apiRequest('/quizzes/submit', { method: 'POST', body: JSON.stringify({ quiz_id: quizId, answers }) }),
  getQuizHistory: () => 
    apiRequest('/quizzes/attempts/history'),

  // SmartLearn AI
  queryAI: (message, mode = 'chat') => 
    apiRequest('/ai-assistant/query', { method: 'POST', body: JSON.stringify({ message, mode }) }),

  // Analytics
  getStudentAnalytics: () => 
    apiRequest('/analytics/student/summary'),
  getInstitutionAnalytics: () => 
    apiRequest('/analytics/institution/overview'),

  // Big Data
  getBigDataMetrics: () => 
    apiRequest('/bigdata/metrics'),

  // IoT
  getIoTLatest: () => 
    apiRequest('/iot/latest'),
  getIoTHistory: (classroomName) => 
    apiRequest(`/iot/history/${encodeURIComponent(classroomName)}`),
  getIoTClassrooms: () => 
    apiRequest('/iot/classrooms'),
  postIoTTelemetry: (data) => 
    apiRequest('/iot/telemetry', { method: 'POST', body: JSON.stringify(data) }),
  getEsp32Spec: () => 
    apiRequest('/iot/esp32-spec'),

  // Teacher & Admin
  getTeacherSummary: () => 
    apiRequest('/teacher/summary'),
  getStudentsPerformance: () => 
    apiRequest('/teacher/students-performance'),
  createCourse: (data) => 
    apiRequest('/teacher/courses', { method: 'POST', body: JSON.stringify(data) }),

  getAdminSystemStatus: () => 
    apiRequest('/admin/system-status'),
  getAdminUsers: () => 
    apiRequest('/admin/users'),
  updateUserRole: (userId, newRole) => 
    apiRequest(`/admin/users/${userId}/role?new_role=${newRole}`, { method: 'PUT' }),
  deleteUser: (userId) => 
    apiRequest(`/admin/users/${userId}`, { method: 'DELETE' }),
  getAuditLogs: () => 
    apiRequest('/admin/audit-logs'),
};
