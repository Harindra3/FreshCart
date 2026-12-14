
import Cookies from "js-cookie";

// Read the backend URL from the frontend .env file.
export const BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || ""
).replace(/\/+$/, "");

// Build complete API URLs in one place.
export const apiUrl = (endpoint) => {
  if (!BASE_URL) {
    throw new Error("VITE_API_BASE_URL is missing from the .env file.");
  }

  return `${BASE_URL}/${endpoint.replace(/^\/+/, "")}`;
};

// Cookie settings.
const cookieOptions = {
  expires: 30,
  sameSite: "Lax",
  secure: window.location.protocol === "https:",
};

// Read access token.
export const getAccessToken = () => {
  return Cookies.get("jwt_token");
};

// Read refresh token.
export const getRefreshToken = () => {
  return Cookies.get("refresh_token");
};

// Save JWT tokens.
export const saveTokens = (accessToken, refreshToken) => {
  if (accessToken) {
    Cookies.set("jwt_token", accessToken, cookieOptions);
  }

  if (refreshToken) {
    Cookies.set("refresh_token", refreshToken, cookieOptions);
  }
};

// Clear JWT cookies.
export const clearTokens = () => {
  Cookies.remove("jwt_token");
  Cookies.remove("refresh_token");
};

// Refresh the access token.
const refreshAccessToken = async () => {
  const refreshToken = getRefreshToken();

  if (!refreshToken) {
    clearTokens();
    return null;
  }

  try {
    const response = await fetch(apiUrl("/api/token/refresh/"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        refresh: refreshToken,
      }),
    });

    if (!response.ok) {
      clearTokens();
      return null;
    }

    const data = await response.json();

    if (!data.access) {
      clearTokens();
      return null;
    }

    saveTokens(data.access);

    return data.access;
  } catch (error) {
    console.error("Token refresh failed:", error);
    clearTokens();
    return null;
  }
};

// Centralized API request function.
export const apiFetch = async (endpoint, options = {}) => {
  const url = endpoint.startsWith("http")
    ? endpoint
    : apiUrl(endpoint);

  const sendRequest = (token) => {
    const headers = {
      ...(options.headers || {}),
    };

    if (token !== undefined) {
      headers.Authorization = `Bearer ${token}`;
    }

    return fetch(url, {
      ...options,
      headers,
    });
  };

  const accessToken = getAccessToken();

  let response = await sendRequest(accessToken);

  // Try refreshing the token if the server returns 401.
  if (response.status === 401 && getRefreshToken()) {
    const newAccessToken = await refreshAccessToken();

    if (newAccessToken) {
      response = await sendRequest(newAccessToken);
    }
  }

  return response;
};

// Blacklist the refresh token on the backend before clearing local cookies.
export const blacklistRefreshToken = async () => {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    clearTokens();
    return;
  }
  try {
    await fetch(apiUrl('/api/token/logout/'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh: refreshToken }),
    });
  } finally {
    clearTokens();
  }
};
