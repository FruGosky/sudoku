import { isStandaloneDisplay } from '@utils/isStandaloneDisplay';
import { useCallback, useEffect, useState } from 'react';

export type BeforeInstallPromptEvent = Event & {
	prompt: () => Promise<void>;
	userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

export function isIosSafari(): boolean {
	if (typeof navigator === 'undefined') return false;
	return (
		/iPad|iPhone|iPod/.test(navigator.userAgent) &&
		!(window as Window & { MSStream?: unknown }).MSStream
	);
}

export function usePwaInstall() {
	const [deferred, setDeferred] =
		useState<BeforeInstallPromptEvent | null>(null);
	const installed = isStandaloneDisplay();

	useEffect(() => {
		if (installed) return;

		const onBip = (event: Event) => {
			event.preventDefault();
			setDeferred(event as BeforeInstallPromptEvent);
		};

		window.addEventListener('beforeinstallprompt', onBip);
		return () => window.removeEventListener('beforeinstallprompt', onBip);
	}, [installed]);

	const promptInstall = useCallback(async () => {
		if (!deferred) return false;
		await deferred.prompt();
		const choice = await deferred.userChoice;
		if (choice.outcome === 'accepted') {
			setDeferred(null);
			return true;
		}
		return false;
	}, [deferred]);

	const showInstallOffer =
		!installed && (deferred !== null || isIosSafari());

	return {
		installed,
		deferred,
		canPromptInstall: deferred !== null,
		isIosSafari: isIosSafari(),
		showInstallOffer,
		promptInstall,
	};
}