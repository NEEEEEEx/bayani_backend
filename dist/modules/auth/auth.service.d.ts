import { User } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { EnvService } from '../../config/env.service';
import { TokenService, TokenPair } from './token.service';
export interface PublicUser {
    id: string;
    email: string;
    name: string;
    emailVerified: boolean;
    createdAt: Date;
}
export interface AuthResponse extends TokenPair {
    user: PublicUser;
}
export declare class AuthService {
    private readonly prisma;
    private readonly env;
    private readonly tokens;
    private googleClient;
    constructor(prisma: PrismaService, env: EnvService, tokens: TokenService);
    register(input: {
        email: string;
        password: string;
        name: string;
    }, meta: {
        userAgent?: string;
        ipAddress?: string;
    }): Promise<AuthResponse>;
    login(input: {
        email: string;
        password: string;
    }, meta: {
        userAgent?: string;
        ipAddress?: string;
    }): Promise<AuthResponse>;
    refresh(presentedRefreshToken: string, meta: {
        userAgent?: string;
        ipAddress?: string;
    }): Promise<TokenPair>;
    logout(userId: string, presentedRefreshToken?: string): Promise<void>;
    signInWithGoogle(idToken: string, meta: {
        userAgent?: string;
        ipAddress?: string;
    }): Promise<AuthResponse>;
    getMe(userId: string): Promise<PublicUser>;
    toPublicUser(user: User): PublicUser;
}
