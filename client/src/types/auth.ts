export type UserRole = "NORMAL" | "COMPANY" | "ADMIN";

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  companyName?: string | null;
  industry?: string | null;
  country?: string | null;
  profileImage?: string | null;
  isVerified: boolean;
  canContribute?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  role: "NORMAL" | "COMPANY";
  companyName?: string;
  industry?: string;
  country?: string;
  profileImage?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ProfileUpdatePayload {
  fullName?: string;
  companyName?: string;
  industry?: string;
  country?: string;
  profileImage?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: "assessment" | "regulation" | "knowledge" | "reminder";
  timestamp: string;
  read: boolean;
}
