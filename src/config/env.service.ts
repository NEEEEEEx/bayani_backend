import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EnvConfig } from './env.schema';

@Injectable()
export class EnvService {
  constructor(private readonly config: ConfigService<EnvConfig, true>) { }

  get<T extends keyof EnvConfig>(key: T) {
    return this.config.get(key, { infer: true });
  }

  get nodeEnv() {
    return this.get('NODE_ENV');
  }

  get isProduction() {
    return this.nodeEnv === 'production';
  }

  get port() {
    return this.get('PORT');
  }

  get databaseUrl() {
    return this.get('DATABASE_URL');
  }

  get jwt() {
    return {
      accessSecret: this.get('JWT_ACCESS_SECRET'),
      accessTtl: this.get('JWT_ACCESS_TTL'),
      refreshSecret: this.get('JWT_REFRESH_SECRET'),
      refreshTtl: this.get('JWT_REFRESH_TTL'),
    };
  }

  get oauth() {
    return {
      googleClientId: this.get('GOOGLE_OAUTH_CLIENT_ID'),
    };
  }

  // Replaced openRouter with gemini
  get gemini() {
    return {
      apiKey: this.get('GEMINI_API_KEY'),
    };
  }

  get openRouter() {
    return {
      apiKey: this.get('OPENROUTER_API_KEY'),
    };
  }

  get comfyUI() {
    return {
      url: this.get('COMFYUI_URL'),
    };
  }
}