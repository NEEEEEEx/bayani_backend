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
        });
        if (!mashup) {
            throw new common_1.NotFoundException('Mashup not found');
        }
        return mashup;
    }
    async generateMashup(userId, heroId, base64UserPhoto) {
        const hero = await this.prisma.hero.findUnique({ where: { id: heroId } });
        if (!hero) {
            throw new Error('Hero not found');
        }
        try {
            const comfyUrl = this.env.comfyUI.url;
            const cleanBase64Data = base64UserPhoto.replace(/^data:image\/\w+;base64,/, '');
            const imageBuffer = Buffer.from(cleanBase64Data, 'base64');
            const prompt = `Create a visually stunning, high-quality cinematic portrait of this person combined with the historical Filipino hero: ${hero.name}. Blend their features naturally while maintaining the heroic aura and historical attire of ${hero.name}. Preserve the core facial structure of the uploaded image.`;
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
        return this.generateMashup(userId, hero.id, base64UserPhoto);
    }
};
exports.MashupService = MashupService;
exports.MashupService = MashupService = MashupService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        env_service_1.EnvService])
], MashupService);
//# sourceMappingURL=mashup.service.js.map