import { z } from 'zod';
export declare const RegisterSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
    name: z.ZodString;
}, z.core.$strip>;
declare const RegisterDto_base: import("nestjs-zod").ZodDto<z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
    name: z.ZodString;
}, z.core.$strip>, false>;
export declare class RegisterDto extends RegisterDto_base {
}
export declare const LoginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, z.core.$strip>;
declare const LoginDto_base: import("nestjs-zod").ZodDto<z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, z.core.$strip>, false>;
export declare class LoginDto extends LoginDto_base {
}
export declare const RefreshSchema: z.ZodObject<{
    refreshToken: z.ZodString;
}, z.core.$strip>;
declare const RefreshDto_base: import("nestjs-zod").ZodDto<z.ZodObject<{
    refreshToken: z.ZodString;
}, z.core.$strip>, false>;
export declare class RefreshDto extends RefreshDto_base {
}
export declare const LogoutSchema: z.ZodObject<{
    refreshToken: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
declare const LogoutDto_base: import("nestjs-zod").ZodDto<z.ZodObject<{
    refreshToken: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, false>;
export declare class LogoutDto extends LogoutDto_base {
}
export declare const GoogleSignInSchema: z.ZodObject<{
    idToken: z.ZodString;
}, z.core.$strip>;
declare const GoogleSignInDto_base: import("nestjs-zod").ZodDto<z.ZodObject<{
    idToken: z.ZodString;
}, z.core.$strip>, false>;
export declare class GoogleSignInDto extends GoogleSignInDto_base {
}
export {};
