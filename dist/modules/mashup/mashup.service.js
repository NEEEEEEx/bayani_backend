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
var MashupService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MashupService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const env_service_1 = require("../../config/env.service");
const comfyui_workflow_1 = require("./comfyui.workflow");
const client_1 = require("@prisma/client");
const heroes_catalogue_1 = require("./heroes.catalogue");
let MashupService = MashupService_1 = class MashupService {
    prisma;
    env;
    logger = new common_1.Logger(MashupService_1.name);
    constructor(prisma, env) {
        this.prisma = prisma;
        this.env = env;
    }
    async getMashup(mashupId) {
        const mashup = await this.prisma.mashup.findUnique({
            where: { id: mashupId },
            include: { hero: true },
        });
        if (!mashup) {
            throw new common_1.NotFoundException('Mashup not found');
        }
        const heroKey = Object.keys(heroes_catalogue_1.HERO_CATALOGUE).find((key) => heroes_catalogue_1.HERO_CATALOGUE[key].name === mashup.hero.name) || 'jose_rizal';
        return {
            id: mashup.id,
            userId: mashup.userId,
            heroId: mashup.heroId,
            imageUrl: mashup.imageUrl,
            promptUsed: mashup.promptUsed,
            status: mashup.status,
            createdAt: mashup.createdAt,
            heroKey,
        };
    }
    async generateMashupAndResolveHero(userId, base64UserPhoto, heroId, heroScores) {
        let chosenHeroKey = 'jose_rizal';
        if (heroId) {
            const dbHero = await this.prisma.hero.findUnique({ where: { id: heroId } });
            if (dbHero) {
                const foundKey = Object.keys(heroes_catalogue_1.HERO_CATALOGUE).find((key) => heroes_catalogue_1.HERO_CATALOGUE[key].name === dbHero.name);
                if (foundKey) {
                    chosenHeroKey = foundKey;
                }
            }
        }
        else if (heroScores) {
            const validScores = Object.entries(heroScores).filter(([, score]) => score !== undefined && score > 0);
            if (validScores.length > 0) {
                validScores.sort((a, b) => b[1] - a[1]);
                const topScore = validScores[0][1];
                const winners = validScores.filter(([, score]) => score === topScore).map(([key]) => key);
                if (winners.length === 1) {
                    chosenHeroKey = winners[0];
                    this.logger.log(`Single top hero resolved: ${chosenHeroKey} (Score: ${topScore})`);
                }
                else if (winners.length > 1) {
                    this.logger.log(`Tie detected between top heroes: ${winners.join(', ')} (Score: ${topScore}). Invoking visual tie-breaker...`);
                    chosenHeroKey = await this.resolveVisualTieBreaker(winners, base64UserPhoto);
                }
            }
        }
        const catalogueItem = heroes_catalogue_1.HERO_CATALOGUE[chosenHeroKey] || heroes_catalogue_1.HERO_CATALOGUE['jose_rizal'];
        let dbHero = await this.prisma.hero.findFirst({
            where: { name: catalogueItem.name },
        });
        if (!dbHero) {
            this.logger.log(`Hero '${catalogueItem.name}' not found in DB. Registering dynamically...`);
            dbHero = await this.prisma.hero.create({
                data: {
                    name: catalogueItem.name,
                    mbtiType: catalogueItem.mbtiType,
                    biography: catalogueItem.biography,
                },
            });
        }
        return this.generateMashupWithKey(userId, dbHero.id, chosenHeroKey, base64UserPhoto);
    }
    async generateMashup(userId, heroId, base64UserPhoto) {
        return this.generateMashupAndResolveHero(userId, base64UserPhoto, heroId);
    }
    async resolveVisualTieBreaker(tiedHeroKeys, base64Photo) {
        try {
            const openRouterKey = this.env.openRouter.apiKey;
            const geminiKey = this.env.gemini.apiKey;
            const apiKey = openRouterKey || geminiKey;
            if (!apiKey) {
                this.logger.warn('No OPENROUTER_API_KEY or GEMINI_API_KEY configured. Defaulting to first tied hero.');
                return tiedHeroKeys[0];
            }
            const heroDescriptions = tiedHeroKeys.map((key) => {
                const item = heroes_catalogue_1.HERO_CATALOGUE[key];
                return `- ${key}: ${item.name} (${item.mbtiType}). Visual description: ${item.visualDescription}`;
            }).join('\n');
            const promptText = `
You are an expert art historian, portrait painter, and facial anthropologist.
A user has taken a personality assessment and tied for first place between multiple historical Filipino heroes.
The tied heroes are: ${tiedHeroKeys.map(k => heroes_catalogue_1.HERO_CATALOGUE[k]?.name).join(', ')}.

Analyze the user's visual facial features (e.g. face shape, nose, eyes, expression, forehead, hair structure) from their uploaded photo.
Compare these visual traits against the historical visual descriptions of these tied heroes:
${heroDescriptions}

Determine which of these heroes the user resembles more visually. You must choose exactly ONE hero key from the list: [${tiedHeroKeys.join(', ')}].

Provide your response in EXACTLY this JSON format with no additional text or markdown formatting:
{
  "chosenHeroKey": "one of the keys listed above",
  "reasoning": "A concise explanation of why this hero is a better visual match based on facial anthropology."
}
`;
            const cleanBase64Data = base64Photo.replace(/^data:image\/\w+;base64,/, '');
            let chosenKey = '';
            let reasoning = '';
            if (apiKey.startsWith('AIzaSy')) {
                this.logger.log('Using direct Google Gemini API for tie-breaking...');
                const requestBody = {
                    contents: [
                        {
                            parts: [
                                { text: promptText },
                                {
                                    inlineData: {
                                        mimeType: 'image/jpeg',
                                        data: cleanBase64Data,
                                    },
                                },
                            ],
                        },
                    ],
                    generationConfig: {
                        responseMimeType: 'application/json',
                        responseSchema: {
                            type: 'OBJECT',
                            properties: {
                                chosenHeroKey: { type: 'STRING' },
                                reasoning: { type: 'STRING' },
                            },
                            required: ['chosenHeroKey', 'reasoning'],
                        },
                    },
                };
                const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
                const response = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(requestBody),
                });
                if (!response.ok) {
                    const errText = await response.text();
                    throw new Error(`Gemini direct request failed: ${response.status} - ${errText}`);
                }
                const data = await response.json();
                const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
                if (!content) {
                    throw new Error('Empty response from Gemini API');
                }
                const parsed = JSON.parse(content.trim());
                chosenKey = parsed.chosenHeroKey;
                reasoning = parsed.reasoning;
            }
            else {
                this.logger.log('Using OpenRouter API for tie-breaking...');
                const requestBody = {
                    model: 'google/gemini-2.5-flash',
                    messages: [
                        {
                            role: 'user',
                            content: [
                                { type: 'text', text: promptText },
                                {
                                    type: 'image_url',
                                    image_url: {
                                        url: `data:image/jpeg;base64,${cleanBase64Data}`,
                                    },
                                },
                            ],
                        },
                    ],
                    response_format: { type: 'json_object' },
                };
                const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${apiKey}`,
                        'HTTP-Referer': 'https://github.com/bayani-app',
                        'X-Title': 'Bayani AI App',
                    },
                    body: JSON.stringify(requestBody),
                });
                if (!response.ok) {
                    const errText = await response.text();
                    throw new Error(`OpenRouter request failed: ${response.status} - ${errText}`);
                }
                const responseData = await response.json();
                const content = responseData.choices?.[0]?.message?.content;
                if (!content) {
                    throw new Error('Empty response from OpenRouter');
                }
                const parsed = JSON.parse(content.trim());
                chosenKey = parsed.chosenHeroKey;
                reasoning = parsed.reasoning;
            }
            if (tiedHeroKeys.includes(chosenKey)) {
                this.logger.log(`Visual tie-breaker successfully chose: ${chosenKey}. Reason: ${reasoning}`);
                return chosenKey;
            }
            else {
                this.logger.warn(`API returned invalid key '${chosenKey}'. Defaulting to '${tiedHeroKeys[0]}'.`);
                return tiedHeroKeys[0];
            }
        }
        catch (error) {
            this.logger.error('Failed to resolve visual tie-breaker via AI service:', error);
            return tiedHeroKeys[0];
        }
    }
    async generateMashupWithKey(userId, heroId, chosenHeroKey, base64UserPhoto) {
        const hero = await this.prisma.hero.findUnique({ where: { id: heroId } });
        if (!hero) {
            throw new Error('Hero not found');
        }
        try {
            const comfyUrl = this.env.comfyUI.url;
            const cleanBase64Data = base64UserPhoto.replace(/^data:image\/\w+;base64,/, '');
            const imageBuffer = Buffer.from(cleanBase64Data, 'base64');
            const catalogueItem = heroes_catalogue_1.HERO_CATALOGUE[chosenHeroKey] || heroes_catalogue_1.HERO_CATALOGUE['jose_rizal'];
            const prompt = `the historical Filipino hero ${catalogueItem.name}. ${catalogueItem.visualDescription}. Blend features naturally, maintaining the heroic aura and historical attire.`;
            const formData = new FormData();
            const blob = new Blob([imageBuffer], { type: 'image/jpeg' });
            formData.append('image', blob, 'upload.jpg');
            const uploadRes = await fetch(`${comfyUrl}/upload/image`, {
                method: 'POST',
                body: formData,
            });
            if (!uploadRes.ok) {
                throw new Error(`Failed to upload image to ComfyUI: ${uploadRes.statusText}`);
            }
            const uploadData = (await uploadRes.json());
            const uploadedFilename = uploadData.name;
            const workflow = (0, comfyui_workflow_1.getComfyUIWorkflow)(uploadedFilename, prompt);
            const promptRes = await fetch(`${comfyUrl}/prompt`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt: workflow }),
            });
            if (!promptRes.ok) {
                throw new Error(`Failed to queue prompt in ComfyUI: ${promptRes.statusText}`);
            }
            const promptData = (await promptRes.json());
            const promptId = promptData.prompt_id;
            const mashup = await this.prisma.mashup.create({
                data: {
                    userId,
                    heroId,
                    promptUsed: prompt,
                    status: client_1.MashupStatus.PENDING,
                },
            });
            this.pollComfyUIAndUpdateRecord(mashup.id, promptId, comfyUrl).catch((err) => {
                this.logger.error(`Background polling failed for Mashup ${mashup.id}:`, err);
            });
            return mashup;
        }
        catch (error) {
            this.logger.error('ComfyUI Generation Error:', error);
            throw new common_1.InternalServerErrorException('Failed to generate mashup image with ComfyUI');
        }
    }
    async pollComfyUIAndUpdateRecord(mashupId, promptId, comfyUrl) {
        try {
            let outputFilename = '';
            let outputSubfolder = '';
            let outputType = '';
            while (true) {
                await new Promise(resolve => setTimeout(resolve, 5000));
                const historyRes = await fetch(`${comfyUrl}/history/${promptId}`);
                if (!historyRes.ok)
                    continue;
                const historyData = (await historyRes.json());
                const job = historyData[promptId];
                if (job && job.status && job.status.completed) {
                    const outputs = job.outputs;
                    if (!outputs) {
                        throw new Error('Job completed but no outputs found (possibly a Node Error).');
                    }
                    for (const key in outputs) {
                        if (outputs[key].images && outputs[key].images.length > 0) {
                            const img = outputs[key].images[0];
                            outputFilename = img.filename;
                            outputSubfolder = img.subfolder;
                            outputType = img.type;
                            break;
                        }
                    }
                    break;
                }
            }
            if (!outputFilename) {
                throw new Error('ComfyUI finished but no output image was found.');
            }
            const viewUrl = new URL(`${comfyUrl}/view`);
            viewUrl.searchParams.append('filename', outputFilename);
            if (outputSubfolder)
                viewUrl.searchParams.append('subfolder', outputSubfolder);
            if (outputType)
                viewUrl.searchParams.append('type', outputType);
            const viewRes = await fetch(viewUrl.toString());
            if (!viewRes.ok) {
                throw new Error(`Failed to fetch generated image: ${viewRes.statusText}`);
            }
            const viewBuffer = await viewRes.arrayBuffer();
            const generatedBase64 = Buffer.from(viewBuffer).toString('base64');
            const generatedImageUrl = `data:image/png;base64,${generatedBase64}`;
            await this.prisma.mashup.update({
                where: { id: mashupId },
                data: {
                    status: client_1.MashupStatus.COMPLETED,
                    imageUrl: generatedImageUrl,
                },
            });
            this.logger.log(`Successfully completed mashup generation: ${mashupId}`);
        }
        catch (error) {
            this.logger.error(`Failed background job for Mashup ${mashupId}:`, error);
            await this.prisma.mashup.update({
                where: { id: mashupId },
                data: { status: client_1.MashupStatus.FAILED },
            });
        }
    }
    async generateRizalMashup(userId, base64UserPhoto) {
        let hero = await this.prisma.hero.findFirst({ where: { name: 'Jose Rizal' } });
        if (!hero) {
            hero = await this.prisma.hero.create({
                data: {
                    name: 'Jose Rizal',
                    mbtiType: 'INFJ',
                    biography: 'National hero of the Philippines',
                }
            });
        }
        return this.generateMashupAndResolveHero(userId, base64UserPhoto, hero.id);
    }
};
exports.MashupService = MashupService;
exports.MashupService = MashupService = MashupService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        env_service_1.EnvService])
], MashupService);
//# sourceMappingURL=mashup.service.js.map