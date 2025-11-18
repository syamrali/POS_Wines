import { UserRole } from './common';

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  storeId?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    storeId?: string;
  };
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  storeId?: string;
}
