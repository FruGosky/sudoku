import { AppMantineProvider } from '@providers/AppMantineProvider';
import { ShortcutsProvider } from '@providers/ShortcutsProvider';
import '@mantine/core/styles.css';
import { ColorSchemeScript } from '@mantine/core';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerPwaServiceWorker } from '@/pwa/registerPwa';
import App from './App';

registerPwaServiceWorker();

const root = document.getElementById('root');
if (root) {
	createRoot(root).render(
		<StrictMode>
			<ColorSchemeScript defaultColorScheme="auto" />
			<AppMantineProvider>
				<ShortcutsProvider>
					<App />
				</ShortcutsProvider>
			</AppMantineProvider>
		</StrictMode>,
	);
}