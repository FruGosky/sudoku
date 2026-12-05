import { AdminAccessProvider } from '@/admin/adminAccess';
import { AuthProvider } from '@/cloud/auth/AuthProvider';
import { AppMantineProvider } from '@providers/AppMantineProvider';
import { ShortcutsProvider } from '@providers/ShortcutsProvider';
import '@mantine/core/styles.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerPwaServiceWorker } from '@/pwa/registerPwa';
import App from './App';

registerPwaServiceWorker();

const root = document.getElementById('root');
if (root) {
	createRoot(root).render(
		<StrictMode>
			<AppMantineProvider>
				<AuthProvider>
					<AdminAccessProvider>
						<ShortcutsProvider>
							<App />
						</ShortcutsProvider>
					</AdminAccessProvider>
				</AuthProvider>
			</AppMantineProvider>
		</StrictMode>,
	);
}