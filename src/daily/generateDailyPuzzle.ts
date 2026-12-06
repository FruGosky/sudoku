import { dailyGenerationSeed, dailyPuzzleSpec } from '@/daily/dailyPuzzleSpec';
import { generateGame } from '@engine/killer/generator';
import { mulberry32 } from '@engine/random';
import type { Difficulty, GameVariant } from '@/types/game.types';

export type DailyPuzzlePackage = {
	dailyId: string;
	gameVariant: GameVariant;
	difficulty: Difficulty;
	cells: ReturnType<typeof generateGame>['cells'];
	solution: number[][];
	cages: ReturnType<typeof generateGame>['cages'];
	cageMap: ReturnType<typeof generateGame>['cageMap'];
};

export function generateDailyPuzzle(dailyId: string): DailyPuzzlePackage {
	const { gameVariant, difficulty } = dailyPuzzleSpec(dailyId);
	const rng = mulberry32(dailyGenerationSeed(dailyId));
	const generated = generateGame(gameVariant, difficulty, rng);
	return {
		dailyId,
		gameVariant,
		difficulty,
		cells: generated.cells,
		solution: generated.solution,
		cages: generated.cages,
		cageMap: generated.cageMap,
	};
}