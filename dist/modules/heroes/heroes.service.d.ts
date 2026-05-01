import { PrismaService } from '../../prisma/prisma.service';
export declare class HeroesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getHeroByMbti(mbtiType: string): Promise<{
        id: string;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        mbtiType: string;
        biography: string | null;
        imageUrl: string | null;
    }>;
    getAllHeroes(): Promise<{
        id: string;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        mbtiType: string;
        biography: string | null;
        imageUrl: string | null;
    }[]>;
}
