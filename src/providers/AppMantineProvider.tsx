import { MantineProvider, localStorageColorSchemeManager } from '@mantine/core';
import type { ReactNode } from 'react';

const colorSchemeManager = localStorageColorSchemeManager({
	key: 'sudoku-color-scheme',
});

const theme = {
	primaryColor: 'blue' as const,
	fontFamily:
		'Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
};

type Props = {
	children: ReactNode;
};

export function AppMantineProvider({ children }: Props) {
	return (
		<MantineProvider
			theme={theme}
			defaultColorScheme="auto"
			colorSchemeManager={colorSchemeManager}
		>
			{children}
		</MantineProvider>
	);
}