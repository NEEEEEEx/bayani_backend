import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthProvider, User } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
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

@Injectable()
export class AuthService {
  private googleClient: OAuth2Client;

  constructor(
    private readonly prisma: PrismaService,
    private readonly env: EnvService,
    private readonly tokens: TokenService,
  ) {
    this.googleClient = new OAuth2Client(this.env.oauth.googleClientId);
  }

  async register(
    input: { email: string; password: string; name: string },
    meta: { userAgent?: string; ipAddress?: string },
  ): Promise<AuthResponse> {
    const existing = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (existing) throw new ConflictException('Email already registered');

    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await this.prisma.user.create({
      data: {
        email: input.email,
        name: input.name,
        passwordHash,
        provider: AuthProvider.EMAIL,
      },
    });
    const tokens = await this.tokens.issuePair({ userId: user.id, email: user.email, ...meta });
    return { ...tokens, user: this.toPublicUser(user) };
  }

  async login(
    input: { email: string; password: string },
    meta: { userAgent?: string; ipAddress?: string },
  ): Promise<AuthResponse> {
    const user = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const ok = await bcrypt.compare(input.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    const tokens = await this.tokens.issuePair({ userId: user.id, email: user.email, ...meta });
    return { ...tokens, user: this.toPublicUser(user) };
  }

  async refresh(presentedRefreshToken: string, meta: { userAgent?: string; ipAddress?: string }): Promise<TokenPair> {
    return this.tokens.rotate(presentedRefreshToken, meta);
  }

  async logout(userId: string, presentedRefreshToken?: string) {
    if (presentedRefreshToken) {
      await this.tokens.revoke(presentedRefreshToken);
    } else {
      await this.tokens.revokeAllForUser(userId);
    }
  }

  async signInWithGoogle(idToken: string, meta: { userAgent?: string; ipAddress?: string }): Promise<AuthResponse> {
    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken,
        audience: this.env.oauth.googleClientId,
      });

      const payload = ticket.getPayload();
      if (!payload || !payload.email || !payload.sub) {
        throw new UnauthorizedException('Invalid Google token payload');
      }

      // Upsert the user
      let user = await this.prisma.user.findUnique({
        where: { email: payload.email },
      });

      if (!user) {
        user = await this.prisma.user.create({
          data: {
            email: payload.email,
            name: payload.name || 'Unknown',
            provider: AuthProvider.GOOGLE,
            providerId: payload.sub,
            emailVerified: payload.email_verified || false,
          },
        });
      } else {
        // If the user exists but was created via Email, you might want to link accounts,
        // or just update their providerId if it's missing. For simplicity, we just log them in.
        if (!user.providerId) {
          user = await this.prisma.user.update({
            where: { id: user.id },
            data: { provider: AuthProvider.GOOGLE, providerId: payload.sub, emailVerified: true },
          });
        }
      }

      const tokens = await this.tokens.issuePair({ userId: user.id, email: user.email, ...meta });
      return { ...tokens, user: this.toPublicUser(user) };
    } catch (error) {
      console.error('Google Auth Error:', error);
      throw new UnauthorizedException('Failed to verify Google token');
    }
  }

  async getMe(userId: string): Promise<PublicUser> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();
    return this.toPublicUser(user);
  }

  toPublicUser(user: User): PublicUser {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
    };
  }
}
