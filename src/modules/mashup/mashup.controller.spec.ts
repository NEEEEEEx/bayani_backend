import { Test, TestingModule } from '@nestjs/testing';
import { MashupController } from './mashup.controller';

describe('MashupController', () => {
  let controller: MashupController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MashupController],
    }).compile();

    controller = module.get<MashupController>(MashupController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
