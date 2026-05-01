import { PrismaService } from '../../prisma/prisma.service';
import { EnvService } from '../../config/env.service';
export declare class MashupService {
    private readonly prisma;
    private readonly env;
    constructor(prisma: PrismaService, env: EnvService);
    generateMashup(userId: string, heroId: string, base64UserPhoto: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        imageUrl: string;
        promptUsed: string | null;
        heroId: string;
    }>;
}
