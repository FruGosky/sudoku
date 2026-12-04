import { MAX_LIVES } from '@engine/constants';
import { useSudokuStore } from '@stores/useSudokuStore';
import { cn } from '@utils/cn';
import { useEffect, useState } from 'react';

export function PlayerLives() {
	const livesLeft = useSudokuStore((s) => s.livesLeft);
	const shakeNonce = useSudokuStore((s) => s.livesShakeNonce);
	const [shaking, setShaking] = useState(false);

	useEffect(() => {
		if (shakeNonce === 0) return;
		setShaking(true);
		const id = window.setTimeout(() => setShaking(false), 520);
		return () => window.clearTimeout(id);
	}, [shakeNonce]);

	return (
		<div
			className={cn('player-lives', shaking && 'player-lives--shake')}
			aria-label={`${livesLeft} lives remaining`}
		>
			{Array.from({ length: MAX_LIVES }, (_, i) => (
				<span
					key={i}
					className={i < livesLeft ? 'life life--full' : 'life life--empty'}
					aria-hidden
				>
					♥
				</span>
			))}
		</div>
	);
}