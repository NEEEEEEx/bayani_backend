import { MashupService } from './mashup.service';
export declare class MashupController {
    private readonly mashupService;
    constructor(mashupService: MashupService);
    getMashup(id: string): Promise<{
        id: string;
        userId: string;
        heroId: string;
        imageUrl: string | null;
        promptUsed: string | null;
        status: import(".prisma/client").$Enums.MashupStatus;
        createdAt: Date;
        heroKey: string;
    }>;
    generateMashup(userId: string, base64Photo: string, heroId?: string, heroScores?: Record<string, number>): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        imageUrl: string | null;
        heroId: string;
        promptUsed: string | null;
        status: import(".prisma/client").$Enums.MashupStatus;
    }>;
    generateRizalMashup(userId: string, base64Photo: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        imageUrl: string | null;
        heroId: string;
        promptUsed: string | null;
        status: import(".prisma/client").$Enums.MashupStatus;
    }>;
}
