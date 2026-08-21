import { api } from "./api";
import type { LoginPayload, RegisterPayload, ProfileUpdatePayload, User, AuthResponse } from "../types/auth";

export const authService = {
  async register(data: RegisterPayload): Promise<AuthResponse> {
    const res = await api.post("/auth/register", data);
    return res.data.data;
  },

  async login(credentials: LoginPayload): Promise<AuthResponse> {
    const res = await api.post("/auth/login", credentials);
    return res.data.data;
  },

  async logout(): Promise<void> {
    await api.post("/auth/logout");
  },

  async getCurrentUser(): Promise<User> {
    const res = await api.get("/auth/me");
    return res.data.data;
  },

  async forgotPassword(email: string): Promise<{ message: string; otp?: string }> {
    const res = await api.post("/auth/forgot-password", { email });
    return res.data;
  },

  async resetPassword(payload: { email: string; otp: string; newPassword: string }): Promise<{ message: string }> {
    const res = await api.post("/auth/reset-password", payload);
    return res.data;
  },

  async verifyEmail(payload: { email: string; otp: string }): Promise<{ message: string; isVerified: boolean }> {
    const res = await api.post("/auth/verify-email", payload);
    return res.data;
  },

  async updateProfile(data: ProfileUpdatePayload): Promise<User> {
    const res = await api.put("/users/profile", data);
    return res.data.data;
  },

  async uploadProfilePicture(file: File): Promise<User> {
    const formData = new FormData();
    formData.append("file", file);
    const res = await api.put("/users/profile-picture", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data.data;
  },
};
