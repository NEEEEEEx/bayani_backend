import type { Request } from 'express';
import { AuthService } from './auth.service';
import { GoogleSignInDto, LoginDto, LogoutDto, RefreshDto, RegisterDto } from './schemas/auth.schemas';
export declare class AuthController {
    private readonly auth;
    constructor(auth: AuthService);
    register(body: RegisterDto, req: Request): Promise<import("./auth.service").AuthResponse>;
    login(body: LoginDto, req: Request): Promise<import("./auth.service").AuthResponse>;
    refresh(body: RefreshDto, req: Request): Promise<import("./token.service").TokenPair>;
    logout(body: LogoutDto, userId: string): Promise<{
        ok: boolean;
    }>;
    me(userId: string): Promise<import("./auth.service").PublicUser>;
    google(body: GoogleSignInDto, req: Request): Promise<import("./auth.service").AuthResponse>;
    private meta;
}
