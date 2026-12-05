import { MatchHistoryTable } from '@components/MatchHistoryTable';
import { matchHistory } from '@matchHistory/index';
import { Modal, Stack } from '@mantine/core';
import { useMemo } from 'react';

type Props = {
	opened: boolean;
	onClose: () => void;
};

export function MatchHistoryModal({ opened, onClose }: Props) {
	const rows = useMemo(() => {
		if (!opened) return [];
		return matchHistory.list();
	}, [opened]);

	return (
		<Modal
			opened={opened}
			onClose={onClose}
			title="Match history"
			centered
			size="lg"
			padding="0.5rem"
			classNames={{
				header: 'match-history-modal__header',
				title: 'match-history-modal__title',
			}}
			removeScrollProps={{ allowPinchZoom: true }}
		>
			<Stack gap="md" className="match-history-modal">
				<MatchHistoryTable entries={rows} />
			</Stack>
		</Modal>
	);
}