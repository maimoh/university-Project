import axios from "axios";

export const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

const ACCESS_TOKEN_KEY = "access_token";

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const accessToken =
    typeof localStorage === "undefined"
      ? null
      : localStorage.getItem(ACCESS_TOKEN_KEY);

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

export const setAccessToken = (token) => {
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(ACCESS_TOKEN_KEY, token);
  }
};

export const clearAccessToken = () => {
  if (typeof localStorage !== "undefined") {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
  }
};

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

    if (accessToken) {
      setAccessToken(accessToken);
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
  delete: (categoryId) => apiClient.delete(`/categories/${categoryId}`),
};

export const listingsApi = {
  getAll: (filters = {}) => apiClient.get("/listings", { params: filters }),
  getById: (listingId) => apiClient.get(`/listings/${listingId}`),
  create: (listingData) => apiClient.post("/listings", listingData),
  update: (listingId, listingData) =>
    apiClient.patch(`/listings/${listingId}`, listingData),
  delete: (listingId) => apiClient.delete(`/listings/${listingId}`),
};

export const reviewsApi = {
  createForListing: (listingId, reviewData) =>
    apiClient.post(`/reviews/listing/${listingId}`, reviewData),
  getForListing: (listingId) =>
    apiClient.get(`/reviews/listing/${listingId}`),
  update: (reviewId, reviewData) =>
    apiClient.patch(`/reviews/${reviewId}`, reviewData),
  delete: (reviewId) => apiClient.delete(`/reviews/${reviewId}`),
};

export const cartApi = {
  add: (listingId) => apiClient.post(`/cart/${listingId}`),
  get: () => apiClient.get("/cart"),
  remove: (listingId) => apiClient.delete(`/cart/${listingId}`),
  clear: () => apiClient.delete("/cart"),
};

export default apiClient;
