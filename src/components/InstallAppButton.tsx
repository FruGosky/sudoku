import { isStandaloneDisplay } from '@utils/isStandaloneDisplay';
import { ActionIcon, Tooltip } from '@mantine/core';
import { useEffect, useState } from 'react';

type BeforeInstallPromptEvent = Event & {
	prompt: () => Promise<void>;
	userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

function isIos(): boolean {
	return (
		/iPad|iPhone|iPod/.test(navigator.userAgent) &&
		!(window as Window & { MSStream?: unknown }).MSStream
	);
}

export function InstallAppButton() {
	const [deferred, setDeferred] =
		useState<BeforeInstallPromptEvent | null>(null);
	const [hidden, setHidden] = useState(true);

	useEffect(() => {
		if (isStandaloneDisplay()) {
			setHidden(true);
			return;
		}

		const onBip = (event: Event) => {
			event.preventDefault();
			setDeferred(event as BeforeInstallPromptEvent);
			setHidden(false);
		};

		window.addEventListener('beforeinstallprompt', onBip);
		// iOS: no beforeinstallprompt — offer hint if mobile Safari
		if (isIos() && !isStandaloneDisplay()) setHidden(false);

		return () => window.removeEventListener('beforeinstallprompt', onBip);
	}, []);

	if (hidden && !deferred && !isIos()) return null;
	if (isStandaloneDisplay()) return null;

	const iosLabel =
		'Install: tap Share, then “Add to Home Screen”';
	const chromeLabel = deferred
		? 'Install app on this device'
		: 'Install available in browser menu';

	const handleClick = async () => {
		if (!deferred) return;
		await deferred.prompt();
		await deferred.userChoice;
		setDeferred(null);
		setHidden(true);
	};

	return (
		<Tooltip label={deferred ? chromeLabel : iosLabel} withArrow multiline w={220}>
			<ActionIcon
				variant="light"
				size="lg"
				onClick={handleClick}
				disabled={!deferred}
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