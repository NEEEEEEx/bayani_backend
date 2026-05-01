import { HeroesService } from './heroes.service';
export declare class HeroesController {
    private readonly heroesService;
    constructor(heroesService: HeroesService);
    getAllHeroes(): Promise<{
        id: string;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        mbtiType: string;
        biography: string | null;
        imageUrl: string | null;
    }[]>;
    getHeroByMbti(mbtiType: string): Promise<{
        id: string;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        mbtiType: string;
        biography: string | null;
        imageUrl: string | null;
    }>;
}
