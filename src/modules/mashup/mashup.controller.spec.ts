import { Test, TestingModule } from '@nestjs/testing';
import { MashupController } from './mashup.controller';
import { MashupService } from './mashup.service';

describe('MashupController', () => {
  let controller: MashupController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MashupController],
      providers: [
        // Provide a fake version of the MashupService
        {
          provide: MashupService,
          useValue: {
            generateMashup: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<MashupController>(MashupController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});