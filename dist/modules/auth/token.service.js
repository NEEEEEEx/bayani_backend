"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const prisma_service_1 = require("../../prisma/prisma.service");
const env_service_1 = require("../../config/env.service");
const crypto_1 = require("crypto");
let TokenService = class TokenService {
    prisma;
    jwt;
    env;
    constructor(prisma, jwt, env) {
        this.prisma = prisma;
        this.jwt = jwt;
        this.env = env;
    }
    async issuePair(payload) {
        const accessToken = this.jwt.sign({ sub: payload.userId, email: payload.email }, { secret: this.env.jwt.accessSecret, expiresIn: this.env.jwt.accessTtl });
        const rawRefreshToken = (0, crypto_1.randomBytes)(32).toString('hex');
        const tokenHash = (0, crypto_1.createHash)('sha256').update(rawRefreshToken).digest('hex');
        const days = parseInt(this.env.jwt.refreshTtl.replace('d', ''), 10) || 7;
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + days);
        await this.prisma.refreshToken.create({
            data: {
                userId: payload.userId,
                tokenHash,
                expiresAt,
                userAgent: payload.userAgent,
                ipAddress: payload.ipAddress,
            },
        });
        return {
            accessToken,
            refreshToken: rawRefreshToken,
            accessTokenExpiresIn: this.env.jwt.accessTtl,
            refreshTokenExpiresIn: this.env.jwt.refreshTtl,
        };
    }
    async rotate(presentedRefreshToken, meta) {
        const tokenHash = (0, crypto_1.createHash)('sha256').update(presentedRefreshToken).digest('hex');
        const tokenRecord = await this.prisma.refreshToken.findUnique({
            where: { tokenHash },
            include: { user: true },
        });
        if (!tokenRecord) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        if (tokenRecord.revokedAt) {
            await this.prisma.refreshToken.updateMany({
                where: { userId: tokenRecord.userId, revokedAt: null },
                data: { revokedAt: new Date() },
            });
            throw new common_1.UnauthorizedException('Token has been revoked');
        }
        if (tokenRecord.expiresAt < new Date()) {
            throw new common_1.UnauthorizedException('Refresh token has expired');
        }
        await this.prisma.refreshToken.update({
            where: { id: tokenRecord.id },
            data: { revokedAt: new Date() },
        });
        return this.issuePair({
            userId: tokenRecord.user.id,
            email: tokenRecord.user.email,
            ...meta,
        });
    }
    async revoke(presentedRefreshToken) {
        const tokenHash = (0, crypto_1.createHash)('sha256').update(presentedRefreshToken).digest('hex');
        await this.prisma.refreshToken.updateMany({
            where: { tokenHash, revokedAt: null },
            data: { revokedAt: new Date() },
        });
    }
    async revokeAllForUser(userId) {
        await this.prisma.refreshToken.updateMany({
            where: { userId, revokedAt: null },
            data: { revokedAt: new Date() },
        });
    }
};
exports.TokenService = TokenService;
exports.TokenService = TokenService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService,
        env_service_1.EnvService])
], TokenService);
//# sourceMappingURL=token.service.js.map