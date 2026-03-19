import axiosInstance from './axiosInstance';
import type {
  AuthResponse,
  LoginDto,
  RegisterDto,
  RefreshTokenDto,
  RefreshTokenResponse,
} from '@/types/user.types';

export async function login(dto: LoginDto): Promise<AuthResponse> {
  const { data } = await axiosInstance.post<AuthResponse>('/auth/login', dto);
  return data;
}

export async function register(dto: RegisterDto): Promise<AuthResponse> {
  const { data } = await axiosInstance.post<AuthResponse>('/auth/register', dto);
  return data;
}

export async function refreshToken(dto: RefreshTokenDto): Promise<RefreshTokenResponse> {
  const { data } = await axiosInstance.post<RefreshTokenResponse>('/auth/refresh', dto);
  return data;
}

export async function logout(): Promise<void> {
  await axiosInstance.post('/auth/logout');
}
