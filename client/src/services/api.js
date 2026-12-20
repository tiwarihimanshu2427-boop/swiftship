
const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

// CUSTOMER SESSION
export const getToken = () => localStorage.getItem("swiftship_token");

export const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem("swiftship_user") || "null");
  } catch {
    return null;
  }
};

export const saveToken = (token) =>
  localStorage.setItem("swiftship_token", token);

export const saveUser = (user) =>
  localStorage.setItem("swiftship_user", JSON.stringify(user));

export const removeToken = () => {
  localStorage.removeItem("swiftship_token");
  localStorage.removeItem("swiftship_user");
};

// ADMIN SESSION
export const getAdminToken = () =>
  localStorage.getItem("swiftship_admin_token");

export const getAdminUser = () => {
  try {
    return JSON.parse(localStorage.getItem("swiftship_admin_user") || "null");
  } catch {
    return null;
  }
};

const saveAdminSession = (token, user) => {
  localStorage.setItem("swiftship_admin_token", token);
  localStorage.setItem("swiftship_admin_user", JSON.stringify(user));
};

export const logoutAdminUser = () => {
  localStorage.removeItem("swiftship_admin_token");
  localStorage.removeItem("swiftship_admin_user");
};

// API REQUEST
export const apiRequest = async (
  endpoint,
  options = {},
  token = getToken()
) => {
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
};

// CUSTOMER AUTH
export const loginUser = async (email, password) => {
  const data = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  saveToken(data.token);
  saveUser(data.user);

  return data;
};

export const registerUser = (userData) =>
  apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });

export const logoutUser = () => removeToken();

// ADMIN AUTH
export const adminLoginUser = async (email, password) => {
  const data = await apiRequest(
    "/auth/admin-login",
    {
      method: "POST",
      body: JSON.stringify({ email, password }),
    },
    null
  );

  saveAdminSession(data.token, data.user);
  return data;
};

// CUSTOMER SHIPMENTS
export const getMyShipments = () => apiRequest("/shipments");

export const getShipmentById = (id) =>
  apiRequest(`/shipments/${id}`);

export const createShipment = (shipmentData) =>
  apiRequest("/shipments", {
    method: "POST",
    body: JSON.stringify(shipmentData),
  });

// ADMIN API
export const getAdminDashboard = () =>
  apiRequest("/admin/dashboard", {}, getAdminToken());

export const getAdminUsers = () =>
  apiRequest("/admin/users", {}, getAdminToken());

export const getAdminShipments = () =>
  apiRequest("/admin/shipments", {}, getAdminToken());

export const updateAdminShipmentStatus = (id, status) =>
  apiRequest(
    `/admin/shipments/${id}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
    getAdminToken()
  );

// ADMIN ASSIGN COURIER
export const assignAdminShipmentCourier = (id, courier) =>
  apiRequest(
    `/admin/shipments/${id}/courier`,
    {
      method: "PATCH",
      body: JSON.stringify({ courier }),
    },
    getAdminToken()
  );

// CUSTOMER WALLET
export const getWallet = () => apiRequest("/wallet");

export const rechargeWallet = (amount) =>
  apiRequest("/wallet/recharge", {
    method: "POST",
    body: JSON.stringify({ amount }),
  });
