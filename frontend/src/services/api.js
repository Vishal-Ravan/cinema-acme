const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const token = localStorage.getItem("acme_b2b_token");

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "API request failed");
  }

  return data;
}

export const api = {
  // ==========================
  // AUTH
  // ==========================
  login: (credentials) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    }),

  register: (payload) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // ==========================
  // META
  // ==========================
  getMeta: () => request("/meta"),

  // ==========================
  // CLIENTS
  // ==========================
  getClients: () => request("/clients"),

  getClient: (id) => request(`/clients/${id}`),

  createClient: (payload) =>
    request("/clients", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateClient: (id, payload) =>
    request(`/clients/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  deleteClient: (id) =>
    request(`/clients/${id}`, {
      method: "DELETE",
    }),

  // ==========================
  // VENDORS
  // ==========================
  getVendors: () => request("/vendors"),

  getVendor: (id) => request(`/vendors/${id}`),

  createVendor: (payload) =>
    request("/vendors", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateVendor: (id, payload) =>
    request(`/vendors/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  deleteVendor: (id) =>
    request(`/vendors/${id}`, {
      method: "DELETE",
    }),

  // ==========================
  // MOVIES
  // ==========================
  getMovies: () => request("/movies"),

  getMovie: (id) => request(`/movies/${id}`),

  createMovie: (payload) =>
    request("/movies", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateMovie: (id, payload) =>
    request(`/movies/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  deleteMovie: (id) =>
    request(`/movies/${id}`, {
      method: "DELETE",
    }),

  // ==========================
  // STATE / CITY
  // ==========================
  getStatesAndCities: () => request("/state-cities"),

  getStateAndCity: (id) => request(`/state-cities/${id}`),

  createStateAndCity: (payload) =>
    request("/state-cities", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateStateAndCity: (id, payload) =>
    request(`/state-cities/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  deleteStateAndCity: (id) =>
    request(`/state-cities/${id}`, {
      method: "DELETE",
    }),

  // ==========================
  // RATES
  // ==========================
  getRates: () => request("/rates"),

  getRate: (id) => request(`/rates/${id}`),

  createRate: (payload) =>
    request("/rates", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateRate: (id, payload) =>
    request(`/rates/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  deleteRate: (id) =>
    request(`/rates/${id}`, {
      method: "DELETE",
    }),

  // ==========================
  // CAMPAIGNS
  // ==========================
  getCampaigns: () => request("/campaigns"),

  getCampaign: (id) => request(`/campaigns/${id}`),

  createCampaign: (payload) =>
    request("/campaigns", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateCampaign: (id, payload) =>
    request(`/campaigns/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  deleteCampaign: (id) =>
    request(`/campaigns/${id}`, {
      method: "DELETE",
    }),

  // ==========================
  // SUBMISSIONS
  // ==========================
  createSubmission: (payload) =>
    request("/submissions", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getSubmissions: (campaignId) =>
    request(
      `/submissions${campaignId ? `?campaignId=${campaignId}` : ""}`
    ),

  getSubmission: (id) =>
    request(`/submissions/${id}`),

  updateSubmission: (id, payload) =>
    request(`/submissions/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  deleteSubmission: (id) =>
    request(`/submissions/${id}`, {
      method: "DELETE",
    }),
};