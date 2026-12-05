/** True when opened as installed PWA or iOS home-screen web app. */
export function isStandaloneDisplay(): boolean {
	if (typeof window === 'undefined') return false;
	const nav = navigator as Navigator & { standalone?: boolean };
	return (
		window.matchMedia('(display-mode: standalone)').matches ||
		nav.standalone === true
	);
}