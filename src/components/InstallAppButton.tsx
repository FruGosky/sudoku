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
				<InstallGlyph />
			</ActionIcon>
		</Tooltip>
	);
}

function InstallGlyph() {
	return (
		<svg
			width="20"
			height="20"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden
		>
			<path d="M12 3v12M7 10l5 5 5-5" />
			<path d="M5 21h14" />
		</svg>
	);
}