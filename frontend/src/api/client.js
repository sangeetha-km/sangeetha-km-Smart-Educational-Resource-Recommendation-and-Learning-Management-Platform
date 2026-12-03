const API_BASE = import.meta.env.VITE_API_URL 
  ? `${import.meta.env.VITE_API_URL}/api` 
  : (typeof window !== 'undefined' && window.location.port === '5173' ? 'http://localhost:8000/api' : '/api');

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
    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json') 
      ? await response.json() 
      : await response.text();

    if (!response.ok) {
      const errMsg = (typeof data === 'object' && data?.detail) 
        ? data.detail 
        : (typeof data === 'string' && data ? data : `Request failed with status ${response.status}`);
      throw new Error(errMsg);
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

  // Student Dashboard
  getStudentDashboard: () =>
    apiRequest('/students/dashboard'),

  // Courses
  getCourses: () =>
    apiRequest('/students/courses'),
  enrollCourse: (courseId) =>
    apiRequest(`/students/courses/${courseId}/enroll`, { method: 'POST' }),
  getCourseModules: (courseId) =>
    apiRequest(`/students/courses/${courseId}/modules`),

  // Module-level quiz results
  recordModuleQuizPassed: (courseId, moduleId, score) =>
    apiRequest(`/students/courses/${courseId}/modules/${moduleId}/quiz-passed`, {
      method: 'POST',
      body: JSON.stringify({ score })
    }),

  // Learning Events
  sendHeartbeat: (courseId, moduleId, seconds = 10) =>
    apiRequest('/events/heartbeat', {
      method: 'POST',
      body: JSON.stringify({ course_id: courseId, module_id: moduleId, seconds })
    }),
  logEvent: (eventType, data = {}) =>
    apiRequest('/events/log', {
      method: 'POST',
      body: JSON.stringify({ event_type: eventType, ...data })
    }),
  getModuleProgress: (moduleId) =>
    apiRequest(`/events/module/${moduleId}/progress`),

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
  submitQuiz: (quizId, answers, moduleId = null) =>
    apiRequest('/quizzes/submit', {
      method: 'POST',
      body: JSON.stringify({ quiz_id: quizId, answers, module_id: moduleId })
    }),
  getQuizHistory: () =>
    apiRequest('/quizzes/attempts/history'),

  // Teacher quiz management
  getTeacherQuizzes: () =>
    apiRequest('/teacher/quizzes-list'),
  getMyStudents: () =>
    apiRequest('/teacher/my-students'),
  getQuizResults: (quizId) =>
    apiRequest(`/teacher/quiz/${quizId}/results`),
  createQuiz: (data) =>
    apiRequest('/teacher/quizzes', { method: 'POST', body: JSON.stringify(data) }),
  aiGenerateQuiz: (data) =>
    apiRequest('/teacher/quizzes/ai-generate', { method: 'POST', body: JSON.stringify(data) }),

  // SmartLearn AI
  queryAI: (message, mode = 'chat') =>
    apiRequest('/ai-assistant/query', { method: 'POST', body: JSON.stringify({ message, mode }) }),

  // Analytics
  getStudentAnalytics: () =>
    apiRequest('/analytics/student/summary'),
  getInstitutionAnalytics: () =>
    apiRequest('/analytics/institution/overview'),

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
  getAuditLogs: () =>
    apiRequest('/admin/audit-logs'),
  updateUserRole: (userId, newRole) =>
    apiRequest(`/admin/users/${userId}/role?new_role=${newRole}`, { method: 'PUT' }),
  deleteUser: (userId) =>
    apiRequest(`/admin/users/${userId}`, { method: 'DELETE' }),

  // Admin quiz approval
  getPendingQuizzes: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/admin/pending-quizzes${qs ? '?' + qs : ''}`);
  },
  reviewQuiz: (quizId, status, rejectionReason = '') =>
    apiRequest(`/admin/quizzes/${quizId}/review`, {
      method: 'POST',
      body: JSON.stringify({ status, rejection_reason: rejectionReason })
    }),

  // Announcements
  getAnnouncements: () =>
    apiRequest('/admin/announcements'),
  createAnnouncement: (title, message) =>
    apiRequest('/admin/announcements', {
      method: 'POST',
      body: JSON.stringify({ title, message })
    }),
  deleteAnnouncement: (id) =>
    apiRequest(`/admin/announcements/${id}`, { method: 'DELETE' }),
};
