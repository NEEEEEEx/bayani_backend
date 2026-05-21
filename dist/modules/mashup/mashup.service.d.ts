import { PrismaService } from '../../prisma/prisma.service';
import { EnvService } from '../../config/env.service';
export declare class MashupService {
    private readonly prisma;
    private readonly env;
    private readonly logger;
    constructor(prisma: PrismaService, env: EnvService);
    getMashup(mashupId: string): Promise<{
        id: string;
        userId: string;
        heroId: string;
        imageUrl: string | null;
        promptUsed: string | null;
        status: import(".prisma/client").$Enums.MashupStatus;
        createdAt: Date;
        heroKey: string;
    }>;
    generateMashupAndResolveHero(userId: string, base64UserPhoto: string, heroId?: string, heroScores?: Record<string, number>): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        imageUrl: string | null;
        heroId: string;
        promptUsed: string | null;
        status: import(".prisma/client").$Enums.MashupStatus;
    }>;
    generateMashup(userId: string, heroId: string, base64UserPhoto: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        imageUrl: string | null;
        heroId: string;
        promptUsed: string | null;
        status: import(".prisma/client").$Enums.MashupStatus;
    }>;
    private resolveVisualTieBreaker;
    generateMashupWithKey(userId: string, heroId: string, chosenHeroKey: string, base64UserPhoto: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        imageUrl: string | null;
        heroId: string;
        promptUsed: string | null;
        status: import(".prisma/client").$Enums.MashupStatus;
    }>;
    private pollComfyUIAndUpdateRecord;
    generateRizalMashup(userId: string, base64UserPhoto: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        imageUrl: string | null;
        heroId: string;
        promptUsed: string | null;
        status: import(".prisma/client").$Enums.MashupStatus;
    }>;
}
