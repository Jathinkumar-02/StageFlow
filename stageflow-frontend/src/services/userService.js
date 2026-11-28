import api from "./api";

export const getMe = async () => {
  const response = await api.get("/api/users/me");
  return response.data;
};

export const getAllUsers = async () => {
  const response = await api.get("/api/users");
  return response.data;
};

export const getAdminAllUsers = async () => {
  const response = await api.get("/api/users/admin/all");
  return response.data;
};
