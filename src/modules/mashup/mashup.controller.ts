import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { MashupService } from './mashup.service';

@Controller('mashup')
export class MashupController {
  constructor(private readonly mashupService: MashupService) {}

  @Get(':id')
  async getMashup(@Param('id') id: string) {
    return this.mashupService.getMashup(id);
  }

  @Post('generate')
  async generateMashup(
    @Body('userId') userId: string,
    @Body('base64Photo') base64Photo: string,
    @Body('heroId') heroId?: string,
    @Body('heroScores') heroScores?: Record<string, number>,
  ) {
    return this.mashupService.generateMashupAndResolveHero(userId, base64Photo, heroId, heroScores);
  }

  @Post('generate-rizal')
  async generateRizalMashup(
    @Body('userId') userId: string,
    @Body('base64Photo') base64Photo: string,
  ) {
    return this.mashupService.generateRizalMashup(userId, base64Photo);
  }
}
