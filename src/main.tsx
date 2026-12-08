import { AdminAccessProvider } from '@/admin/adminAccess';
import { AuthProvider } from '@/cloud/auth/AuthProvider';
import { AppMantineProvider } from '@providers/AppMantineProvider';
import { ShortcutsProvider } from '@providers/ShortcutsProvider';
import '@mantine/core/styles.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerNativeAuthDeepLink } from '@/cloud/auth/nativeOAuth';
import { registerPwaServiceWorker } from '@/pwa/registerPwa';
import { isPrivacyPolicyPath } from '@/routing/appRoutes';
import App from './App';

registerPwaServiceWorker();
registerNativeAuthDeepLink();

const root = document.getElementById('root');

/** SPA shell was served for `/privacy/` — load the static legal page instead. */
if (root && isPrivacyPolicyPath(window.location.pathname)) {
	const staticPath = `${import.meta.env.BASE_URL}privacy/index.html`.replace(
		/([^:]\/)\/+/g,
		'$1',
	);
	window.location.replace(new URL(staticPath, window.location.origin).href);
} else if (root) {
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