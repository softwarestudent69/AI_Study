const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Helper function to get auth token from localStorage
const getAuthToken = (): string | null => {
  const token = localStorage.getItem('authToken');
  console.log('Getting auth token:', token ? `${token.substring(0, 20)}...` : 'No token found');
  return token;
};

// Helper function to get auth headers
const getAuthHeaders = (): HeadersInit => {
  const token = getAuthToken();
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

// Authentication API
export const authAPI = {
  signup: async (email: string, password: string, name: string) => {
    console.log('Signing up with:', email);
    const response = await fetch(`${API_URL}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name }),
    });
    const data = await response.json();
    console.log('Signup response FULL:', JSON.stringify(data, null, 2));
    if (!response.ok) throw new Error(data.error || 'Signup failed');

    // Store token - check multiple possible locations
    let token = null;
    if (data.session?.access_token) {
      token = data.session.access_token;
    } else if (data.access_token) {
      token = data.access_token;
    } else if (data.token) {
      token = data.token;
    }

    if (token) {
      console.log('Storing token:', token.substring(0, 20) + '...');
      localStorage.setItem('authToken', token);
    } else {
      console.error('No access token found in response!');
      console.error('Response structure:', Object.keys(data));
      console.error('Session:', data.session);
    }
    return data;
  },

  login: async (email: string, password: string) => {
    console.log('Logging in with:', email);
    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json();
    console.log('Login response:', response.status, data);
    if (!response.ok) throw new Error(data.error || 'Login failed');

    // Store token
    if (data.session?.access_token) {
      console.log('Storing token from login:', data.session.access_token.substring(0, 20) + '...');
      localStorage.setItem('authToken', data.session.access_token);
    } else {
      console.error('No access token in login response!', data);
    }
    return data;
  },

  logout: async () => {
    const response = await fetch(`${API_URL}/api/auth/logout`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    localStorage.removeItem('authToken');
    if (!response.ok) throw new Error('Logout failed');
    return response.json();
  },

  getCurrentUser: async () => {
    const response = await fetch(`${API_URL}/api/auth/me`, {
      headers: getAuthHeaders(),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to get user');
    return data;
  },
};

// Courses API
export const coursesAPI = {
  getAll: async () => {
    const response = await fetch(`${API_URL}/api/courses`, {
      headers: getAuthHeaders(),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to fetch courses');
    return data.courses;
  },

  getOne: async (id: string) => {
    const response = await fetch(`${API_URL}/api/courses/${id}`, {
      headers: getAuthHeaders(),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to fetch course');
    return data.course;
  },

  create: async (title: string, color?: string) => {
    const token = getAuthToken();
    console.log('Creating course, token available:', !!token);
    const headers = getAuthHeaders();
    console.log('Request headers:', headers);

    const response = await fetch(`${API_URL}/api/courses`, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({ title, color }),
    });
    const data = await response.json();
    console.log('Create course response:', response.status, data);
    if (!response.ok) throw new Error(data.error || 'Failed to create course');
    return data.course;
  },

  update: async (id: string, updates: { title?: string; color?: string; progress?: number }) => {
    const response = await fetch(`${API_URL}/api/courses/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updates),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to update course');
    return data.course;
  },

  delete: async (id: string) => {
    const response = await fetch(`${API_URL}/api/courses/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to delete course');
    return data;
  },
};

// Documents API
export const documentsAPI = {
  upload: async (file: File, courseId: string) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('courseId', courseId);

    const token = getAuthToken();
    const response = await fetch(`${API_URL}/api/documents/upload`, {
      method: 'POST',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: formData,
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to upload document');
    return data.document;
  },

  getByCourse: async (courseId: string) => {
    const response = await fetch(`${API_URL}/api/documents/course/${courseId}`, {
      headers: getAuthHeaders(),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to fetch documents');
    return data.documents;
  },

  getOne: async (id: string) => {
    const response = await fetch(`${API_URL}/api/documents/${id}`, {
      headers: getAuthHeaders(),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to fetch document');
    return data.document;
  },

  delete: async (id: string) => {
    const response = await fetch(`${API_URL}/api/documents/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to delete document');
    return data;
  },
};

// Chat API
export const chatAPI = {
  sendMessage: async (message: string, courseId: string, conversationHistory?: any[]) => {
    const response = await fetch(`${API_URL}/api/chat`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ message, courseId, conversationHistory }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to send message');
    return data.response;
  },

  getHistory: async (courseId: string) => {
    const response = await fetch(`${API_URL}/api/chat/history/${courseId}`, {
      headers: getAuthHeaders(),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to fetch chat history');
    return data.messages;
  },

  generateFlashcards: async (courseId: string, count: number = 5) => {
    const response = await fetch(`${API_URL}/api/chat/flashcards/generate`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ courseId, count }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to generate flashcards');
    return data.flashcards;
  },

  getFlashcards: async (courseId: string) => {
    const response = await fetch(`${API_URL}/api/chat/flashcards/${courseId}`, {
      headers: getAuthHeaders(),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to fetch flashcards');
    return data.flashcards;
  },
};
