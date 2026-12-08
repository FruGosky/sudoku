import { Browser } from '@capacitor/browser';
import { isCapacitorApp } from '@/platform/capacitorApp';

export async function openExternalUrl(url: string): Promise<void> {
	if (isCapacitorApp()) {
		await Browser.open({ url });
		return;
	}
	window.open(url, '_blank', 'noopener,noreferrer');
}