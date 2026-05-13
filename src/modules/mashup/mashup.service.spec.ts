import { Test, TestingModule } from '@nestjs/testing';
import { MashupService } from './mashup.service';
import { PrismaService } from '../../prisma/prisma.service';
import { EnvService } from '../../config/env.service';

describe('MashupService', () => {
  let service: MashupService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MashupService,
        // Mock the Prisma ORM
        {
          provide: PrismaService,
          useValue: {
            hero: { findUnique: jest.fn() },
            mashup: { create: jest.fn() },
          },
        },
        // Mock the Environment variables
        {
          provide: EnvService,
          useValue: {
            gemini: { apiKey: 'mock-gemini-key' },
          },
        },
      ],
    }).compile();

    service = module.get<MashupService>(MashupService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});