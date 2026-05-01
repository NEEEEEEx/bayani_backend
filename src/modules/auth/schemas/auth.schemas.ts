import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2),
});
export class RegisterDto extends createZodDto(RegisterSchema) {}

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});
export class LoginDto extends createZodDto(LoginSchema) {}

export const RefreshSchema = z.object({
  refreshToken: z.string(),
});
export class RefreshDto extends createZodDto(RefreshSchema) {}

export const LogoutSchema = z.object({
  refreshToken: z.string().optional(),
});
export class LogoutDto extends createZodDto(LogoutSchema) {}

export const GoogleSignInSchema = z.object({
  idToken: z.string(),
});
export class GoogleSignInDto extends createZodDto(GoogleSignInSchema) {}
