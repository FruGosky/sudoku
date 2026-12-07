import { IconArrowDownload } from '@icons/UiIcons';
import { usePwaInstall } from '@/pwa/usePwaInstall';
import { ActionIcon, Tooltip } from '@mantine/core';

export function InstallAppButton() {
	const { showInstallOffer, canPromptInstall, promptInstall } = usePwaInstall();

	if (!showInstallOffer) return null;

	const iosLabel = 'Install: tap Share, then “Add to Home Screen”';
	const chromeLabel = canPromptInstall
		? 'Install app on this device'
		: 'Install available in browser menu';

	const handleClick = async () => {
		if (!canPromptInstall) return;
		await promptInstall();
	};

	return (
		<Tooltip label={canPromptInstall ? chromeLabel : iosLabel} withArrow multiline w={220}>
			<ActionIcon
				variant="light"
				size="lg"
				onClick={handleClick}
				disabled={!canPromptInstall}
				aria-label="Install Sudoku app"
				className="install-app-button"
			>
				<IconArrowDownload />
			</ActionIcon>
		</Tooltip>
	);
}