import { hashStringToSeed, mulberry32, randomInt } from '@engine/random';
import type { Difficulty, GameVariant } from '@/types/game.types';

type DailyBoardPick = {
	gameVariant: GameVariant;
	difficulty: Difficulty;
};

const DAILY_BOARD_ROTATION: DailyBoardPick[] = [
	{ gameVariant: 'classic', difficulty: 'medium' },
	{ gameVariant: 'classic', difficulty: 'hard' },
	{ gameVariant: 'killer', difficulty: 'medium' },
	{ gameVariant: 'classic', difficulty: 'easy' },
	{ gameVariant: 'killer', difficulty: 'hard' },
	{ gameVariant: 'classic', difficulty: 'extreme' },
];

export function dailyPuzzleSpec(dailyId: string): DailyBoardPick {
	const rng = mulberry32(hashStringToSeed(`daily-board-${dailyId}`));
	const index = randomInt(rng, 0, DAILY_BOARD_ROTATION.length - 1);
	return DAILY_BOARD_ROTATION[index]!;
}

export function dailyGenerationSeed(dailyId: string): number {
	return hashStringToSeed(`daily-gen-${dailyId}`);
}