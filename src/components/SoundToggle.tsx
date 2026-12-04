import { areSoundsEnabled, setSoundsEnabled } from '@audio/soundSettings';
import { IconBell, IconBellOff } from '@icons/UiIcons';
import { ActionIcon, Tooltip } from '@mantine/core';
import { useSyncExternalStore } from 'react';

let listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
	listeners.add(listener);
	return () => listeners.delete(listener);
}

function notify(): void {
	for (const listener of listeners) listener();
}

export function toggleSounds(): void {
	setSoundsEnabled(!areSoundsEnabled());
	notify();
}

function getSnapshot(): boolean {
	return areSoundsEnabled();
}

export function SoundToggle() {
	const enabled = useSyncExternalStore(subscribe, getSnapshot, () => true);

	return (
		<Tooltip label={enabled ? 'Mute sounds' : 'Enable sounds'} withArrow>
			<ActionIcon
				variant="light"
				size="lg"
				onClick={toggleSounds}
				aria-label={enabled ? 'Mute sounds' : 'Enable sounds'}
				aria-pressed={enabled}
			>
				{enabled ? <IconBell /> : <IconBellOff />}
			</ActionIcon>
		</Tooltip>
	);
}