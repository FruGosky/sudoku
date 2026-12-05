/** Map keyboard events to gameplay digits 1–9 (top row and numpad). */
export function digitFromKeyboardEvent(event: KeyboardEvent): number | null {
	if (event.key.length === 1 && event.key >= '1' && event.key <= '9') {
		return Number.parseInt(event.key, 10);
	}
	const numpad = /^Numpad([1-9])$/.exec(event.code);
	if (numpad) return Number.parseInt(numpad[1], 10);
	return null;
}