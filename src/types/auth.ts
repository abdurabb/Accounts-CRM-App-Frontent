export const userRoles = ["owner", "admin", "vendor", "customer","employee"] as const;

export type UserRole = (typeof userRoles)[number];

export type AuthSession = {
  accessToken: string;
  refreshToken: string;
  role: UserRole;
};

export type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  role: UserRole | null;
};

export const initialAuthState: AuthState = {
  accessToken: null,
  refreshToken: null,
  role: null,
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type LoginResponse = {
  success: boolean;
  message: string;
  data: AuthSession;
};
