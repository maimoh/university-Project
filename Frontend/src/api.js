import axios from "axios";

export const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";
export const ACCESS_TOKEN_CLEARED_EVENT = "unitrade:access-token-cleared";

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const getAccessToken = () =>
  typeof localStorage === "undefined"
    ? null
    : localStorage.getItem(ACCESS_TOKEN_KEY);

export const getRefreshToken = () =>
  typeof localStorage === "undefined"
    ? null
    : localStorage.getItem(REFRESH_TOKEN_KEY);

export const setAccessToken = (token) => {
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(ACCESS_TOKEN_KEY, token);
  }
};

export const setRefreshToken = (token) => {
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
  }
};

export const clearTokens = () => {
  if (typeof localStorage !== "undefined") {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(ACCESS_TOKEN_CLEARED_EVENT));
  }
};

export const clearAccessToken = clearTokens;

apiClient.interceptors.request.use((config) => {
  const accessToken = getAccessToken();

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

let refreshPromise = null;
let isRedirectingToLogin = false;

const redirectToLogin = () => {
  if (
    typeof window !== "undefined" &&
    window.location.pathname !== "/login" &&
    !isRedirectingToLogin
  ) {
    isRedirectingToLogin = true;
    window.location.replace("/login");
  }
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const requestUrl = originalRequest?.url ?? "";

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/refresh")
    ) {
      return Promise.reject(error);
    }

    if (originalRequest._retry) {
      clearTokens();
      redirectToLogin();
      return Promise.reject(error);
    }

    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      clearTokens();
      redirectToLogin();
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = authApi.refreshToken(refreshToken)
          .finally(() => {
            refreshPromise = null;
          });
      }

      const response = await refreshPromise;
      const accessToken = response.data?.data?.access_token;

      if (!accessToken) {
        throw new Error("Refresh response did not contain an access token.");
      }

      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      clearTokens();
      redirectToLogin();
      return Promise.reject(refreshError);
    }
  }
);

export const healthApi = {
  getWelcome: () => apiClient.get("/"),
};

export const authApi = {
  signup: ({
    firstName,
    lastName,
    university,
    email,
    password,
    phone,
  }) =>
    apiClient.post("/auth/signup", {
      firstName,
      lastName,
      university,
      email,
      password,
      phone,
    }),
  login: async (credentials) => {
    const response = await apiClient.post("/auth/login", credentials);
    const accessToken = response.data?.data?.access_token;
    const refreshToken = response.data?.data?.refresh_token;

    if (!accessToken || !refreshToken) {
      throw new Error("Login response did not contain both authentication tokens.");
    }

    setAccessToken(accessToken);
    setRefreshToken(refreshToken);
    return response;
  },
  refreshToken: async (token = getRefreshToken()) => {
    if (!token) {
      throw new Error("A refresh token is required.");
    }

    const response = await apiClient.post("/auth/refresh", {
      refresh_token: token,
    });
    const accessToken = response.data?.data?.access_token;
    const rotatedRefreshToken = response.data?.data?.refresh_token;

    if (!accessToken) {
      throw new Error("Refresh response did not contain an access token.");
    }

    setAccessToken(accessToken);
    if (rotatedRefreshToken) {
      setRefreshToken(rotatedRefreshToken);
    }

    return response;
  },
};

export const usersApi = {
  getProfile: () => apiClient.get("/users/profile"),
};

export const categoriesApi = {
  getAll: () => apiClient.get("/categories"),
  getById: (categoryId) => apiClient.get(`/categories/${categoryId}`),
  create: (categoryData) => apiClient.post("/categories", categoryData),
  update: (categoryId, categoryData) =>
    apiClient.patch(`/categories/${categoryId}`, categoryData),
  remove: (categoryId) => apiClient.delete(`/categories/${categoryId}`),
  delete: (categoryId) => apiClient.delete(`/categories/${categoryId}`),
};

export const listingsApi = {
  getAll: (filters = {}) => apiClient.get("/listings", { params: filters }),
  getById: (listingId) => apiClient.get(`/listings/${listingId}`),
  create: (listingData) => apiClient.post("/listings", listingData),
  update: (listingId, listingData) =>
    apiClient.patch(`/listings/${listingId}`, listingData),
  remove: (listingId) => apiClient.delete(`/listings/${listingId}`),
  delete: (listingId) => apiClient.delete(`/listings/${listingId}`),
};

export const reviewsApi = {
  create: (listingId, reviewData) =>
    apiClient.post(`/reviews/listing/${listingId}`, reviewData),
  getByListing: (listingId) =>
    apiClient.get(`/reviews/listing/${listingId}`),
  update: (reviewId, reviewData) =>
    apiClient.patch(`/reviews/${reviewId}`, reviewData),
  remove: (reviewId) => apiClient.delete(`/reviews/${reviewId}`),
  delete: (reviewId) => apiClient.delete(`/reviews/${reviewId}`),
};

export const cartApi = {
  addItem: (listingId) => apiClient.post(`/cart/${listingId}`),
  getCart: () => apiClient.get("/cart"),
  removeItem: (listingId) => apiClient.delete(`/cart/${listingId}`),
  clearCart: () => apiClient.delete("/cart"),
};

export default apiClient;
