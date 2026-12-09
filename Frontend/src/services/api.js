
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1"
).replace(/\/+$/, "");

const ACCESS_TOKEN_KEY = "unitrade_access_token";
const REFRESH_TOKEN_KEY = "unitrade_refresh_token";

let refreshInFlight = null;

// ============================================
// Token Storage
// ============================================

export const tokenStorage = {
  getAccess: () => localStorage.getItem(ACCESS_TOKEN_KEY),

  getRefresh: () => localStorage.getItem(REFRESH_TOKEN_KEY),

  save: ({ access_token, refresh_token }) => {
    if (access_token) {
      localStorage.setItem(ACCESS_TOKEN_KEY, access_token);
    }

    if (refresh_token) {
      localStorage.setItem(REFRESH_TOKEN_KEY, refresh_token);
    }
  },

  clear: () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },
};

// ============================================
// Refresh Access Token
// ============================================

async function refreshAccessToken() {
  const refresh_token = tokenStorage.getRefresh();

  if (!refresh_token) return false;
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ refresh_token }),
      });

      const payload = await response.json().catch(() => ({}));

      const access_token = payload?.data?.access_token;

      if (!response.ok || !access_token) {
        throw new Error("Could not refresh session");
      }

      tokenStorage.save({ access_token });

      return true;
    } catch (error) {
      console.error("[API] Token refresh failed:", error);
      tokenStorage.clear();
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

// ============================================
// Build Category FormData
// ============================================

function buildCategoryBody(data = {}) {
  const { imageFile, ...fields } = data;

  if (!imageFile) {
    return fields;
  }

  const formData = new FormData();

  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, String(value));
    }
  });

  formData.append("image", imageFile);

  return formData;
}

// ============================================
// Build Profile FormData
// ============================================

function buildProfileBody(data = {}) {
  const { profileImageFile, ...fields } = data;

  if (!profileImageFile) {
    return fields;
  }

  const formData = new FormData();

  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, String(value));
    }
  });

  formData.append("profileImage", profileImageFile);

  return formData;
}

// ============================================
// Main API Request Handler
// JSON + FormData
// ============================================

async function request(path, options = {}) {
  const {
    method = "GET",
    body,
    auth = true,
    retry = true,
  } = options;

  const isFormData =
    typeof FormData !== "undefined" &&
    body instanceof FormData;

  const headers = {
    Accept: "application/json",
  };

  if (body !== undefined && !isFormData) {
    headers["Content-Type"] = "application/json";
  }

  const accessToken = auth
    ? tokenStorage.getAccess()
    : null;

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,

      ...(body !== undefined
        ? {
            body: isFormData
              ? body
              : JSON.stringify(body),
          }
        : {}),
    });
  } catch (error) {
    console.error("[API] Network error:", error);

    throw new Error(
      `Unable to connect to the server at ${API_BASE_URL}. Check that the Backend is running.`
    );
  }

  const payload = await response.json().catch(() => ({}));

  if (
    response.status === 401 &&
    auth &&
    retry &&
    path !== "/auth/refresh"
  ) {
    const refreshed = await refreshAccessToken();

    if (refreshed) {
      return request(path, {
        ...options,
        retry: false,
      });
    }
  }

  if (!response.ok) {
    throw new Error(
      payload?.message ||
      payload?.error_message ||
      `Request failed with status ${response.status}`
    );
  }

  return payload?.data ?? {};
}

// ============================================
// Query Parameters
// ============================================

const withQuery = (values = {}) => {
  const params = new URLSearchParams();

  Object.entries(values).forEach(([key, value]) => {
    if (
      value !== undefined &&
      value !== null &&
      value !== ""
    ) {
      params.set(key, String(value));
    }
  });

  const query = params.toString();

  return query ? `?${query}` : "";
};

// ============================================
// API Services
// ============================================

export const api = {
  // Authentication

  auth: {
    signup: (data) =>
      request("/auth/signup", {
        method: "POST",
        body: data,
        auth: false,
      }),

    login: (data) =>
      request("/auth/login", {
        method: "POST",
        body: data,
        auth: false,
      }),

    refresh: () => refreshAccessToken(),
  },

  // Users

  users: {
    profile: () =>
      request("/users/profile"),

    updateProfile: (data) =>
      request("/users/profile", {
        method: "PATCH",
        body: buildProfileBody(data),
      }),
  },

  // Categories

  categories: {
    getAll: () =>
      request("/categories", {
        auth: false,
      }),

    getById: (id) =>
      request(`/categories/${id}`, {
        auth: false,
      }),

    create: (data) =>
      request("/categories", {
        method: "POST",
        body: buildCategoryBody(data),
      }),

    update: (id, data) =>
      request(`/categories/${id}`, {
        method: "PATCH",
        body: buildCategoryBody(data),
      }),

    remove: (id) =>
      request(`/categories/${id}`, {
        method: "DELETE",
      }),
  },

  // Listings

  listings: {
    getAll: (filters = {}) =>
      request(`/listings${withQuery(filters)}`),

    getById: (id) =>
      request(`/listings/${id}`),

    create: (data) =>
      request("/listings", {
        method: "POST",
        body: data,
      }),

    update: (id, data) =>
      request(`/listings/${id}`, {
        method: "PATCH",
        body: data,
      }),

    remove: (id) =>
      request(`/listings/${id}`, {
        method: "DELETE",
      }),

    uploadImages: (files) => {
      const selectedFiles = Array.from(files || []);

      if (!selectedFiles.length) {
        throw new Error("Please select at least one image.");
      }

      const formData = new FormData();

      selectedFiles.forEach((file) => {
        formData.append("images", file);
      });

      return request("/listings/images", {
        method: "POST",
        body: formData,
      });
    },
  },

  // Reviews

  reviews: {
    getForListing: (listingId) =>
      request(`/reviews/listing/${listingId}`),

    create: (listingId, data) =>
      request(`/reviews/listing/${listingId}`, {
        method: "POST",
        body: data,
      }),

    update: (reviewId, data) =>
      request(`/reviews/${reviewId}`, {
        method: "PATCH",
        body: data,
      }),

    remove: (reviewId) =>
      request(`/reviews/${reviewId}`, {
        method: "DELETE",
      }),
  },

  // Cart

  cart: {
    get: () =>
      request("/cart"),

    add: (listingId) =>
      request(`/cart/${listingId}`, {
        method: "POST",
      }),

    remove: (listingId) =>
      request(`/cart/${listingId}`, {
        method: "DELETE",
      }),

    clear: () =>
      request("/cart", {
        method: "DELETE",
      }),
  },
};

export { API_BASE_URL };
