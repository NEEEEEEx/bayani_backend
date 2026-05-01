import { Test, TestingModule } from '@nestjs/testing';
import { MashupService } from './mashup.service';

describe('MashupService', () => {
  let service: MashupService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MashupService],
    }).compile();

    service = module.get<MashupService>(MashupService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
