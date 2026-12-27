
const API_BASE_URL = "http://127.0.0.1:5000";

// Get saved login token
export const getAuthToken = () => {
  return localStorage.getItem("authToken");
};

// Save login details
export const saveAuthSession = (data) => {
  localStorage.setItem("authToken", data.token);
  localStorage.setItem("currentUser", JSON.stringify(data.user));
};

// Get logged-in user
export const getCurrentUser = () => {
  const user = localStorage.getItem("currentUser");
  return user ? JSON.parse(user) : null;
};

// Clear login details
export const clearAuthSession = () => {
  localStorage.removeItem("authToken");
  localStorage.removeItem("currentUser");
};

// Automatically attach JWT token to API requests
export const authenticatedFetch = async (url, options = {}) => {
  const headers = {
    ...options.headers,
  };

  const token = getAuthToken();

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return fetch(url, {
    ...options,
    headers,
  });
};

// Backend health check
export const checkBackendHealth = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`);

    if (!response.ok) {
      throw new Error("Backend connection failed");
    }

    return await response.json();
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

export default API_BASE_URL;
