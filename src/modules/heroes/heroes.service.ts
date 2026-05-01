import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class HeroesService {
  constructor(private readonly prisma: PrismaService) {}

  async getHeroByMbti(mbtiType: string) {
    const hero = await this.prisma.hero.findFirst({
      where: { mbtiType: mbtiType.toUpperCase() },
    });

    if (!hero) {
      throw new NotFoundException(`No Filipino hero found for MBTI type: ${mbtiType}`);
    }

    return hero;
  }

  async getAllHeroes() {
    return this.prisma.hero.findMany();
  }
}
