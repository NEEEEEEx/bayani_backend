import { Module } from '@nestjs/common';
import { HeroesController } from './heroes.controller';
import { AssessmentController } from './assessment.controller';
import { HeroesService } from './heroes.service';

@Module({
  controllers: [HeroesController, AssessmentController],
  providers: [HeroesService]
})
export class HeroesModule {}
