import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { EnvService } from '../../config/env.service';
export interface TokenPair {
    accessToken: string;
    refreshToken: string;
    accessTokenExpiresIn: string;
    refreshTokenExpiresIn: string;
}
export declare class TokenService {
    private readonly prisma;
    private readonly jwt;
    private readonly env;
    constructor(prisma: PrismaService, jwt: JwtService, env: EnvService);
    issuePair(payload: {
        userId: string;
        email: string;
        userAgent?: string;
        ipAddress?: string;
    }): Promise<TokenPair>;
    rotate(presentedRefreshToken: string, meta: {
        userAgent?: string;
        ipAddress?: string;
    }): Promise<TokenPair>;
    revoke(presentedRefreshToken: string): Promise<void>;
    revokeAllForUser(userId: string): Promise<void>;
}
