import { ConfigService } from '@nestjs/config';
import { EnvConfig } from './env.schema';
export declare class EnvService {
    private readonly config;
    constructor(config: ConfigService<EnvConfig, true>);
    get<T extends keyof EnvConfig>(key: T): import("@nestjs/config").PathValue<{
        NODE_ENV: "development" | "production" | "test";
        PORT: number;
        DATABASE_URL: string;
        JWT_ACCESS_SECRET: string;
        JWT_REFRESH_SECRET: string;
        JWT_ACCESS_TTL: string;
        JWT_REFRESH_TTL: string;
        GOOGLE_OAUTH_CLIENT_ID: string;
        COMFYUI_URL: string;
        GEMINI_API_KEY?: string | undefined;
        OPENROUTER_API_KEY?: string | undefined;
    }, T>;
    get nodeEnv(): "development" | "production" | "test";
    get isProduction(): boolean;
    get port(): number;
    get databaseUrl(): string;
    get jwt(): {
        accessSecret: string;
        accessTtl: string;
        refreshSecret: string;
        refreshTtl: string;
    };
    get oauth(): {
        googleClientId: string;
    };
    get gemini(): {
        apiKey: string | undefined;
    };
    get openRouter(): {
        apiKey: string | undefined;
    };
    get comfyUI(): {
        url: string;
    };
}
