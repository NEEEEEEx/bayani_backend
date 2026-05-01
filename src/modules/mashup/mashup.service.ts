import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { EnvService } from '../../config/env.service';
import axios from 'axios';

@Injectable()
export class MashupService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly env: EnvService,
  ) {}

  async generateMashup(userId: string, heroId: string, base64UserPhoto: string) {
    const hero = await this.prisma.hero.findUnique({ where: { id: heroId } });
    if (!hero) {
      throw new Error('Hero not found');
    }

    try {
      const prompt = `Create a visually stunning, high-quality cinematic portrait of the user combined with the historical Filipino hero: ${hero.name}. Blend their features naturally while maintaining the heroic aura and historical attire of ${hero.name}.`;

      // Example of calling OpenRouter
      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model: 'openai/dall-e-3', // Example model, replace with actual vision/generation model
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
        },
        {
          headers: {
            Authorization: `Bearer ${this.env.openRouter.apiKey}`,
            'Content-Type': 'application/json',
          },
        },
      );

      // In a real scenario, OpenRouter might not support native image generation directly like this,
      // you might need to use a specific model or provider via OpenRouter that supports image-to-image.
      // For this mock, we assume the response contains the generated image URL.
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
    } catch (error) {
      console.error('Error generating mashup:', error);
      throw new InternalServerErrorException('Failed to generate mashup image from OpenRouter');
    }
  }
}
