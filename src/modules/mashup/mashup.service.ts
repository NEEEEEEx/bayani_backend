import { Injectable, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { EnvService } from '../../config/env.service';
import { getComfyUIWorkflow } from './comfyui.workflow';
import { ComfyUIUploadResponse, ComfyUIPromptResponse, ComfyUIHistoryResponse } from './comfyui.interfaces';
import { MashupStatus } from '@prisma/client';

@Injectable()
export class MashupService {
  private readonly logger = new Logger(MashupService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly env: EnvService,
  ) { }

  async getMashup(mashupId: string) {
    const mashup = await this.prisma.mashup.findUnique({
      where: { id: mashupId },
    });
    if (!mashup) {
      throw new NotFoundException('Mashup not found');
    }
    return mashup;
  }

  async generateMashup(userId: string, heroId: string, base64UserPhoto: string) {
    const hero = await this.prisma.hero.findUnique({ where: { id: heroId } });
    if (!hero) {
      throw new Error('Hero not found');
    }

    try {
      const comfyUrl = this.env.comfyUI.url;
      const cleanBase64Data = base64UserPhoto.replace(/^data:image\/\w+;base64,/, '');
      const imageBuffer = Buffer.from(cleanBase64Data, 'base64');
      const prompt = `Create a visually stunning, high-quality cinematic portrait of this person combined with the historical Filipino hero: ${hero.name}. Blend their features naturally while maintaining the heroic aura and historical attire of ${hero.name}. Preserve the core facial structure of the uploaded image.`;

      // 1. Upload the image to ComfyUI
      const formData = new FormData();
      const blob = new Blob([imageBuffer], { type: 'image/jpeg' });
      formData.append('image', blob, 'upload.jpg');

      const uploadRes = await fetch(`${comfyUrl}/upload/image`, {
        method: 'POST',
        body: formData as any,
      });

      if (!uploadRes.ok) {
        throw new Error(`Failed to upload image to ComfyUI: ${uploadRes.statusText}`);
      }

      const uploadData = (await uploadRes.json()) as ComfyUIUploadResponse;
      const uploadedFilename = uploadData.name;

      // 2. Queue the workflow prompt
      const workflow = getComfyUIWorkflow(uploadedFilename, prompt);
      const promptRes = await fetch(`${comfyUrl}/prompt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: workflow }),
      });

      if (!promptRes.ok) {
        throw new Error(`Failed to queue prompt in ComfyUI: ${promptRes.statusText}`);
      }

      const promptData = (await promptRes.json()) as ComfyUIPromptResponse;
      const promptId = promptData.prompt_id;

      // 3. Create the Mashup record as PENDING and return it immediately
      const mashup = await this.prisma.mashup.create({
        data: {
          userId,
          heroId,
          promptUsed: prompt,
          status: MashupStatus.PENDING,
        },
      });

      // 4. Start background polling (do not await)
      this.pollComfyUIAndUpdateRecord(mashup.id, promptId, comfyUrl).catch((err) => {
        this.logger.error(`Background polling failed for Mashup ${mashup.id}:`, err);
      });

      return mashup;
    } catch (error: any) {
      this.logger.error('ComfyUI Generation Error:', error);
      throw new InternalServerErrorException('Failed to generate mashup image with ComfyUI');
    }
  }

  private async pollComfyUIAndUpdateRecord(mashupId: string, promptId: string, comfyUrl: string) {
    try {
      let outputFilename = '';
      let outputSubfolder = '';
      let outputType = '';

      while (true) {
        // Poll every 5 seconds instead of 1s to save resources for 5-min generations
        await new Promise(resolve => setTimeout(resolve, 5000)); 

        const historyRes = await fetch(`${comfyUrl}/history/${promptId}`);
        if (!historyRes.ok) continue;

        const historyData = (await historyRes.json()) as ComfyUIHistoryResponse;
        const job = historyData[promptId];

        if (job && job.status && job.status.completed) {
          // Find the generated image output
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

      // Fetch the generated image
      const viewUrl = new URL(`${comfyUrl}/view`);
      viewUrl.searchParams.append('filename', outputFilename);
      if (outputSubfolder) viewUrl.searchParams.append('subfolder', outputSubfolder);
      if (outputType) viewUrl.searchParams.append('type', outputType);

      const viewRes = await fetch(viewUrl.toString());
      if (!viewRes.ok) {
        throw new Error(`Failed to fetch generated image: ${viewRes.statusText}`);
      }

      const viewBuffer = await viewRes.arrayBuffer();
      const generatedBase64 = Buffer.from(viewBuffer).toString('base64');
      const generatedImageUrl = `data:image/png;base64,${generatedBase64}`;

      // Update database
      await this.prisma.mashup.update({
        where: { id: mashupId },
        data: {
          status: MashupStatus.COMPLETED,
          imageUrl: generatedImageUrl,
        },
      });

      this.logger.log(`Successfully completed mashup generation: ${mashupId}`);

    } catch (error: any) {
      this.logger.error(`Failed background job for Mashup ${mashupId}:`, error);
      await this.prisma.mashup.update({
        where: { id: mashupId },
        data: { status: MashupStatus.FAILED },
      });
    }
  }

  async generateRizalMashup(userId: string, base64UserPhoto: string) {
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
}