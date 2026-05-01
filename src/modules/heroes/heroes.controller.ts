import { Controller, Get, Param } from '@nestjs/common';
import { HeroesService } from './heroes.service';

@Controller('heroes')
export class HeroesController {
  constructor(private readonly heroesService: HeroesService) {}

  @Get()
  getAllHeroes() {
    return this.heroesService.getAllHeroes();
  }

  @Get('mbti/:type')
  getHeroByMbti(@Param('type') mbtiType: string) {
    return this.heroesService.getHeroByMbti(mbtiType);
  }
}
