import { create } from "zustand";
import type { User, LoginPayload, RegisterPayload, ProfileUpdatePayload } from "../types/auth";
import { authService } from "../services/authService";

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  login: (credentials: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: ProfileUpdatePayload) => Promise<void>;
  uploadLogo: (file: File) => Promise<void>;
  checkAuth: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem("easitex_token"),
  isAuthenticated: Boolean(localStorage.getItem("easitex_token")),
  isLoading: false,
  error: null,

  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      const data = await authService.login(credentials);
      localStorage.setItem("easitex_token", data.token);
      set({ user: data.user, token: data.token, isAuthenticated: true, isLoading: false });
    } catch (err: any) {
      const msg = err.response?.data?.message || "Invalid credentials. Please try again.";
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  register: async (payload) => {
    set({ isLoading: true, error: null });
    try {
      const data = await authService.register(payload);
      localStorage.setItem("easitex_token", data.token);
      set({ user: data.user, token: data.token, isAuthenticated: true, isLoading: false });
    } catch (err: any) {
      const msg = err.response?.data?.message || "Registration failed. Please check your inputs.";
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  logout: async () => {
    try {
      await authService.logout();
    } catch {
      // Ignore logout errors
    } finally {
      localStorage.removeItem("easitex_token");
      set({ user: null, token: null, isAuthenticated: false, error: null });
    }
  },

  updateProfile: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const updatedUser = await authService.updateProfile(data);
      set({ user: updatedUser, isLoading: false });
    } catch (err: any) {
      const msg = err.response?.data?.message || "Failed to update profile.";
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  uploadLogo: async (file) => {
    set({ isLoading: true, error: null });
    try {
      const updatedUser = await authService.uploadProfilePicture(file);
      set({ user: updatedUser, isLoading: false });
    } catch (err: any) {
      const msg = err.response?.data?.message || "Failed to upload image.";
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  checkAuth: async () => {
    const token = localStorage.getItem("easitex_token");
    if (!token) {
      set({ user: null, isAuthenticated: false, isLoading: false });
      return;
    }
    set({ isLoading: true });
    try {
      const user = await authService.getCurrentUser();
      set({ user, isAuthenticated: true, isLoading: false });
    } catch {
      localStorage.removeItem("easitex_token");
      set({ user: null, token: null, isAuthenticated: false, isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));
