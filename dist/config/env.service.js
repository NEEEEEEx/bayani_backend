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
exports.EnvService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let EnvService = class EnvService {
    config;
    constructor(config) {
        this.config = config;
    }
    get(key) {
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
};
exports.EnvService = EnvService;
exports.EnvService = EnvService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], EnvService);
//# sourceMappingURL=env.service.js.map