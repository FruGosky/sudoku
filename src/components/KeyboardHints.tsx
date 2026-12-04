import { Group, Text } from '@mantine/core';

function Key({ children }: { children: React.ReactNode }) {
	return <kbd className="keycap">{children}</kbd>;
}

export function KeyboardHints() {
	return (
		<Text
			component="p"
			className="hint-text keyboard-hints"
			size="xs"
			c="dimmed"
		>
			<Group component="span" gap={6} justify="center" wrap="wrap">
				<Group component="span" gap={4} wrap="nowrap">
					<Key>N</Key>
					<Text component="span" size="xs" c="dimmed">
						or
					</Text>
					<Key>Tab</Key>
				</Group>
				<Text component="span" size="xs" c="dimmed">
					notes
				</Text>
				<Text component="span" size="xs" c="dimmed" aria-hidden>
					·
				</Text>
				<Group component="span" gap={4} wrap="nowrap">
					<Key>↑</Key>
					<Key>↓</Key>
					<Key>←</Key>
					<Key>→</Key>
				</Group>
				<Text component="span" size="xs" c="dimmed">
					move
				</Text>
				<Text component="span" size="xs" c="dimmed" aria-hidden>
					·
				</Text>
				<Text component="span" size="xs" c="dimmed">
					Tap outside grid, then a digit to stamp
				</Text>
				<Text component="span" size="xs" c="dimmed" aria-hidden>
					·
				</Text>
				<Text component="span" size="xs" c="dimmed">
					<Key>Right-click</Key> cell = note (armed or selected digit)
				</Text>
			</Group>
		</Text>
	);
}