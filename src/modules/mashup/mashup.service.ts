import { Injectable, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { EnvService } from '../../config/env.service';
import { getComfyUIWorkflow } from './comfyui.workflow';
import { ComfyUIUploadResponse, ComfyUIPromptResponse, ComfyUIHistoryResponse } from './comfyui.interfaces';
import { MashupStatus } from '@prisma/client';
import { HERO_CATALOGUE } from './heroes.catalogue';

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
      include: { hero: true },
    });
    if (!mashup) {
      throw new NotFoundException('Mashup not found');
    }

    // Find the heroKey from HERO_CATALOGUE
    const heroKey = Object.keys(HERO_CATALOGUE).find(
      (key) => HERO_CATALOGUE[key].name === mashup.hero.name
    ) || 'jose_rizal';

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

  /**
   * Main entrypoint for generating a mashup. Resolves the correct hero, handles visual tie-breaker if necessary,
   * registers the hero in the DB dynamically, and starts the ComfyUI generation process.
   */
  async generateMashupAndResolveHero(
    userId: string,
    base64UserPhoto: string,
    heroId?: string,
    heroScores?: Record<string, number>,
  ) {
    let chosenHeroKey = 'jose_rizal';

    // 1. Determine which hero key to use
    if (heroId) {
      const dbHero = await this.prisma.hero.findUnique({ where: { id: heroId } });
      if (dbHero) {
        const foundKey = Object.keys(HERO_CATALOGUE).find(
          (key) => HERO_CATALOGUE[key].name === dbHero.name
        );
        if (foundKey) {
          chosenHeroKey = foundKey;
        }
      }
    } else if (heroScores) {
      const validScores = Object.entries(heroScores).filter(
        ([, score]) => score !== undefined && score > 0
      );

      if (validScores.length > 0) {
        // Sort descending
        validScores.sort((a, b) => b[1] - a[1]);
        const topScore = validScores[0][1];
        const winners = validScores.filter(([, score]) => score === topScore).map(([key]) => key);

        if (winners.length === 1) {
          chosenHeroKey = winners[0];
          this.logger.log(`Single top hero resolved: ${chosenHeroKey} (Score: ${topScore})`);
        } else if (winners.length > 1) {
          // Visual Tie-breaker using OpenRouter / Gemini
          this.logger.log(`Tie detected between top heroes: ${winners.join(', ')} (Score: ${topScore}). Invoking visual tie-breaker...`);
          chosenHeroKey = await this.resolveVisualTieBreaker(winners, base64UserPhoto);
        }
      }
    }

    // 2. Ensure chosen hero is registered in the database
    const catalogueItem = HERO_CATALOGUE[chosenHeroKey] || HERO_CATALOGUE['jose_rizal'];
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

    // 3. Queue ComfyUI generator
    return this.generateMashupWithKey(userId, dbHero.id, chosenHeroKey, base64UserPhoto);
  }

  /**
   * Backwards compatibility helper
   */
  async generateMashup(userId: string, heroId: string, base64UserPhoto: string) {
    return this.generateMashupAndResolveHero(userId, base64UserPhoto, heroId);
  }

  /**
   * Visual tie-breaker querying OpenRouter / Gemini using a multimodal prompt
   */
  private async resolveVisualTieBreaker(tiedHeroKeys: string[], base64Photo: string): Promise<string> {
    try {
      const openRouterKey = this.env.openRouter.apiKey;
      const geminiKey = this.env.gemini.apiKey;

      const apiKey = openRouterKey || geminiKey;
      if (!apiKey) {
        this.logger.warn('No OPENROUTER_API_KEY or GEMINI_API_KEY configured. Defaulting to first tied hero.');
        return tiedHeroKeys[0];
      }

      // Build visual specifications of candidates
      const heroDescriptions = tiedHeroKeys.map((key) => {
        const item = HERO_CATALOGUE[key];
        return `- ${key}: ${item.name} (${item.mbtiType}). Visual description: ${item.visualDescription}`;
      }).join('\n');

      const promptText = `
You are an expert art historian, portrait painter, and facial anthropologist.
A user has taken a personality assessment and tied for first place between multiple historical Filipino heroes.
The tied heroes are: ${tiedHeroKeys.map(k => HERO_CATALOGUE[k]?.name).join(', ')}.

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
        // Direct Google Gemini API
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
      } else {
        // OpenRouter API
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
      } else {
        this.logger.warn(`API returned invalid key '${chosenKey}'. Defaulting to '${tiedHeroKeys[0]}'.`);
        return tiedHeroKeys[0];
      }
    } catch (error) {
      this.logger.error('Failed to resolve visual tie-breaker via AI service:', error);
      return tiedHeroKeys[0];
    }
  }

  /**
   * Triggers the ComfyUI workflow using the hero's custom visual prompt
   */
  async generateMashupWithKey(userId: string, heroId: string, chosenHeroKey: string, base64UserPhoto: string) {
    const hero = await this.prisma.hero.findUnique({ where: { id: heroId } });
    if (!hero) {
      throw new Error('Hero not found');
    }

    try {
      const comfyUrl = this.env.comfyUI.url;
      const cleanBase64Data = base64UserPhoto.replace(/^data:image\/\w+;base64,/, '');
      const imageBuffer = Buffer.from(cleanBase64Data, 'base64');

      const catalogueItem = HERO_CATALOGUE[chosenHeroKey] || HERO_CATALOGUE['jose_rizal'];
      const prompt = `the historical Filipino hero ${catalogueItem.name}. ${catalogueItem.visualDescription}. Blend features naturally, maintaining the heroic aura and historical attire.`;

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
        // Poll every 5 seconds
        await new Promise(resolve => setTimeout(resolve, 5000)); 

        const historyRes = await fetch(`${comfyUrl}/history/${promptId}`);
        if (!historyRes.ok) continue;

        const historyData = (await historyRes.json()) as ComfyUIHistoryResponse;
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
    return this.generateMashupAndResolveHero(userId, base64UserPhoto, hero.id);
  }
}