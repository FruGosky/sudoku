import { IconHome } from '@icons/UiIcons';
import { useSudokuStore } from '@stores/useSudokuStore';
import { ActionIcon, Tooltip } from '@mantine/core';
import clsx from 'clsx';
import type { ReactNode } from 'react';

type Props = {
	children: ReactNode;
	className?: string;
};

export function EndGameModalShell({ children, className }: Props) {
	const confirmLeaveHome = useSudokuStore((s) => s.confirmLeaveHome);

	return (
		<div className={clsx('end-game-modal', className)}>
			<Tooltip label="Home" withArrow>
				<ActionIcon
					variant="subtle"
					size="lg"
					className="end-game-modal__home-btn"
					onClick={confirmLeaveHome}
					aria-label="Go home"
				>
					<IconHome />
				</ActionIcon>
			</Tooltip>
			{children}
		</div>
	);
}