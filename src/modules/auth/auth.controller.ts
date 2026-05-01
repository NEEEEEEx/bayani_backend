import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req } from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import {
  GoogleSignInDto,
  LoginDto,
  LogoutDto,
  RefreshDto,
  RegisterDto,
} from './schemas/auth.schemas';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('register')
  register(@Body() body: RegisterDto, @Req() req: Request) {
    return this.auth.register(body, this.meta(req));
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @Post('login')
  login(@Body() body: LoginDto, @Req() req: Request) {
    return this.auth.login(body, this.meta(req));
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @Post('refresh')
  async refresh(@Body() body: RefreshDto, @Req() req: Request) {
    return this.auth.refresh(body.refreshToken, this.meta(req));
  }

  @HttpCode(HttpStatus.OK)
  @Post('logout')
  async logout(@Body() body: LogoutDto, @CurrentUser('id') userId: string) {
    await this.auth.logout(userId, body.refreshToken);
    return { ok: true };
  }

  @Get('me')
  me(@CurrentUser('id') userId: string) {
    return this.auth.getMe(userId);
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @Post('google')
  google(@Body() body: GoogleSignInDto, @Req() req: Request) {
    return this.auth.signInWithGoogle(body.idToken, this.meta(req));
  }

  private meta(req: Request) {
    return {
      userAgent: req.get('user-agent') ?? undefined,
      ipAddress: req.ip,
    };
  }
}
