import { ConfigService } from '@nestjs/config';
import type { Env } from './env.schema';
export declare class EnvService {
    private readonly config;
    constructor(config: ConfigService<Env, true>);
    private get;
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
    get openRouter(): {
        apiKey: string;
    };
}
