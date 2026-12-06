import { MatchHistoryTable } from '@components/MatchHistoryTable';
import { matchHistory } from '@matchHistory/index';
import { useSudokuStore } from '@stores/useSudokuStore';
import { Modal, Stack } from '@mantine/core';

type Props = {
	opened: boolean;
	onClose: () => void;
};

export function MatchHistoryModal({ opened, onClose }: Props) {
	const rows = opened ? matchHistory.list() : [];
	const startReplayFromEntry = useSudokuStore((s) => s.startReplayFromEntry);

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
				<MatchHistoryTable
					entries={rows}
					onReplay={(entry) => {
						onClose();
						startReplayFromEntry(entry);
					}}
				/>
			</Stack>
		</Modal>
	);
}