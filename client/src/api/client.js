const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

export function getStoredToken() {
  return localStorage.getItem('sailsheets_token');
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem('sailsheets_token', token);
  } else {
    localStorage.removeItem('sailsheets_token');
  }
}

export async function apiFetch(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || 'Request failed');
    error.status = response.status;
    error.errors = data.errors;
    throw error;
  }

  return data;
}

export function checkHealth(signal) {
  return fetch(`${API_BASE}/api/health`, { signal }).then((res) => {
    if (!res.ok) {
      throw new Error('Health check failed');
    }
    return res.json();
  });
}

export function loginUser(email, password) {
  return apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function registerUser(fullname, email, password) {
  return apiFetch('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ fullname, email, password }),
  });
}

export function fetchCurrentUser() {
  return apiFetch('/api/auth/me');
}

export function fetchHomeworkByDate(date) {
  return apiFetch(`/api/homework?date=${encodeURIComponent(date)}`);
}

export function fetchHomeworkByMonth(month) {
  return apiFetch(`/api/homework/month?month=${encodeURIComponent(month)}`);
}

export function saveHomework({ subjectId, date, task }) {
  return apiFetch('/api/homework', {
    method: 'PUT',
    body: JSON.stringify({ subjectId, date, task }),
  });
}

export function deleteHomework(id) {
  return apiFetch(`/api/homework/${id}`, {
    method: 'DELETE',
  });
}

export function setHomeworkCompletion(id, completed) {
  return apiFetch(`/api/homework/${id}/completion`, {
    method: completed ? 'PUT' : 'DELETE',
  });
}

export function fetchAdminUsers() {
  return apiFetch('/api/admin/users');
}

export function updateAdminUser(id, updates) {
  return apiFetch(`/api/admin/users/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}
