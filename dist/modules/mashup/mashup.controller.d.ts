import { MashupService } from './mashup.service';
export declare class MashupController {
    private readonly mashupService;
    constructor(mashupService: MashupService);
    generateMashup(userId: string, heroId: string, base64Photo: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        imageUrl: string;
        promptUsed: string | null;
        heroId: string;
    }>;
}
