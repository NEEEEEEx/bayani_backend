import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { EnvService } from '../../config/env.service';
import { randomBytes, createHash } from 'crypto';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresIn: string;
  refreshTokenExpiresIn: string;
}

@Injectable()
export class TokenService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly env: EnvService,
  ) {}

  async issuePair(payload: { userId: string; email: string; userAgent?: string; ipAddress?: string }): Promise<TokenPair> {
    const accessToken = this.jwt.sign(
      { sub: payload.userId, email: payload.email },
      { secret: this.env.jwt.accessSecret, expiresIn: this.env.jwt.accessTtl as any },
    );

    const rawRefreshToken = randomBytes(32).toString('hex');
    const tokenHash = createHash('sha256').update(rawRefreshToken).digest('hex');
    
    // Parse the refresh TTL. We assume something like '7d'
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

  async rotate(presentedRefreshToken: string, meta: { userAgent?: string; ipAddress?: string }): Promise<TokenPair> {
    const tokenHash = createHash('sha256').update(presentedRefreshToken).digest('hex');
    const tokenRecord = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!tokenRecord) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (tokenRecord.revokedAt) {
      // Security measure: Token reuse detected. Revoke all active tokens for this user.
      await this.prisma.refreshToken.updateMany({
        where: { userId: tokenRecord.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException('Token has been revoked');
    }

    if (tokenRecord.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token has expired');
    }

    // Revoke the old token
    await this.prisma.refreshToken.update({
      where: { id: tokenRecord.id },
      data: { revokedAt: new Date() },
    });

    // Issue a new pair
    return this.issuePair({
      userId: tokenRecord.user.id,
      email: tokenRecord.user.email,
      ...meta,
    });
  }

  async revoke(presentedRefreshToken: string) {
    const tokenHash = createHash('sha256').update(presentedRefreshToken).digest('hex');
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllForUser(userId: string) {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
