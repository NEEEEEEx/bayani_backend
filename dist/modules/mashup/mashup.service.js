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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MashupService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const env_service_1 = require("../../config/env.service");
const axios_1 = __importDefault(require("axios"));
let MashupService = class MashupService {
    prisma;
    env;
    constructor(prisma, env) {
        this.prisma = prisma;
        this.env = env;
    }
    async generateMashup(userId, heroId, base64UserPhoto) {
        const hero = await this.prisma.hero.findUnique({ where: { id: heroId } });
        if (!hero) {
            throw new Error('Hero not found');
        }
        try {
            const prompt = `Create a visually stunning, high-quality cinematic portrait of the user combined with the historical Filipino hero: ${hero.name}. Blend their features naturally while maintaining the heroic aura and historical attire of ${hero.name}.`;
            const response = await axios_1.default.post('https://openrouter.ai/api/v1/chat/completions', {
                model: 'openai/dall-e-3',
                messages: [
                    {
                        role: 'user',
                        content: [
                            { type: 'text', text: prompt },
                            { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${base64UserPhoto}` } },
                            { type: 'image_url', image_url: { url: hero.imageUrl } },
                        ],
                    },
                ],
            }, {
                headers: {
                    Authorization: `Bearer ${this.env.openRouter.apiKey}`,
                    'Content-Type': 'application/json',
                },
            });
            const generatedImageUrl = response.data.choices[0]?.message?.content || 'https://example.com/mock-mashup.jpg';
            const mashup = await this.prisma.mashup.create({
                data: {
                    userId,
                    heroId,
                    imageUrl: generatedImageUrl,
                    promptUsed: prompt,
                },
            });
            return mashup;
        }
        catch (error) {
            console.error('Error generating mashup:', error);
            throw new common_1.InternalServerErrorException('Failed to generate mashup image from OpenRouter');
        }
    }
};
exports.MashupService = MashupService;
exports.MashupService = MashupService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        env_service_1.EnvService])
], MashupService);
//# sourceMappingURL=mashup.service.js.map