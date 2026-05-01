import { Controller, Post, Body } from '@nestjs/common';
import { MashupService } from './mashup.service';

@Controller('mashup')
export class MashupController {
  constructor(private readonly mashupService: MashupService) {}

  @Post('generate')
  async generateMashup(
    @Body('userId') userId: string,
    @Body('heroId') heroId: string,
    @Body('base64Photo') base64Photo: string,
  ) {
    return this.mashupService.generateMashup(userId, heroId, base64Photo);
  }
}
