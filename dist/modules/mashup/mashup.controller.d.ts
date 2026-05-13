import { MashupService } from './mashup.service';
export declare class MashupController {
    private readonly mashupService;
    constructor(mashupService: MashupService);
    getMashup(id: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        imageUrl: string | null;
        heroId: string;
        promptUsed: string | null;
        status: import(".prisma/client").$Enums.MashupStatus;
    }>;
    generateMashup(userId: string, heroId: string, base64Photo: string): Promise<{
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
