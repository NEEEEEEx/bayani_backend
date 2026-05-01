import { Module } from '@nestjs/common';
import { MashupController } from './mashup.controller';
import { MashupService } from './mashup.service';

@Module({
  controllers: [MashupController],
  providers: [MashupService]
})
export class MashupModule {}
