"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcryptjs"));
const google_auth_library_1 = require("google-auth-library");
const prisma_service_1 = require("../../prisma/prisma.service");
const env_service_1 = require("../../config/env.service");
const token_service_1 = require("./token.service");
let AuthService = class AuthService {
    prisma;
    env;
    tokens;
    googleClient;
    constructor(prisma, env, tokens) {
        this.prisma = prisma;
        this.env = env;
        this.tokens = tokens;
        this.googleClient = new google_auth_library_1.OAuth2Client(this.env.oauth.googleClientId);
    }
    async register(input, meta) {
        const existing = await this.prisma.user.findUnique({ where: { email: input.email } });
        if (existing)
            throw new common_1.ConflictException('Email already registered');
        const passwordHash = await bcrypt.hash(input.password, 12);
        const user = await this.prisma.user.create({
            data: {
                email: input.email,
                name: input.name,
                passwordHash,
                provider: client_1.AuthProvider.EMAIL,
            },
        });
        const tokens = await this.tokens.issuePair({ userId: user.id, email: user.email, ...meta });
        return { ...tokens, user: this.toPublicUser(user) };
    }
    async login(input, meta) {
        const user = await this.prisma.user.findUnique({ where: { email: input.email } });
        if (!user || !user.passwordHash) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const ok = await bcrypt.compare(input.password, user.passwordHash);
        if (!ok)
            throw new common_1.UnauthorizedException('Invalid credentials');
        const tokens = await this.tokens.issuePair({ userId: user.id, email: user.email, ...meta });
        return { ...tokens, user: this.toPublicUser(user) };
    }
    async refresh(presentedRefreshToken, meta) {
        return this.tokens.rotate(presentedRefreshToken, meta);
    }
    async logout(userId, presentedRefreshToken) {
        if (presentedRefreshToken) {
            await this.tokens.revoke(presentedRefreshToken);
        }
        else {
            await this.tokens.revokeAllForUser(userId);
        }
    }
    async signInWithGoogle(idToken, meta) {
        try {
            const ticket = await this.googleClient.verifyIdToken({
                idToken,
                audience: this.env.oauth.googleClientId,
            });
            const payload = ticket.getPayload();
            if (!payload || !payload.email || !payload.sub) {
                throw new common_1.UnauthorizedException('Invalid Google token payload');
            }
            let user = await this.prisma.user.findUnique({
                where: { email: payload.email },
            });
            if (!user) {
                user = await this.prisma.user.create({
                    data: {
                        email: payload.email,
                        name: payload.name || 'Unknown',
                        provider: client_1.AuthProvider.GOOGLE,
                        providerId: payload.sub,
                        emailVerified: payload.email_verified || false,
                    },
                });
            }
            else {
                if (!user.providerId) {
                    user = await this.prisma.user.update({
                        where: { id: user.id },
                        data: { provider: client_1.AuthProvider.GOOGLE, providerId: payload.sub, emailVerified: true },
                    });
                }
            }
            const tokens = await this.tokens.issuePair({ userId: user.id, email: user.email, ...meta });
            return { ...tokens, user: this.toPublicUser(user) };
        }
        catch (error) {
            console.error('Google Auth Error:', error);
            throw new common_1.UnauthorizedException('Failed to verify Google token');
        }
    }
    async getMe(userId) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user)
            throw new common_1.UnauthorizedException();
        return this.toPublicUser(user);
    }
    toPublicUser(user) {
        return {
            id: user.id,
            email: user.email,
            name: user.name,
            emailVerified: user.emailVerified,
            createdAt: user.createdAt,
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        env_service_1.EnvService,
        token_service_1.TokenService])
], AuthService);
//# sourceMappingURL=auth.service.js.map