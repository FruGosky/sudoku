import { cn } from '@utils/cn';

type Props = {
	digit: number;
	isInvalid: boolean;
	highlight: boolean;
};

export function NoteCell({ digit, isInvalid, highlight }: Props) {
	if (!digit) return <span className="note-cell" />;

	return (
		<span
			className={cn(
				'note-cell',
				isInvalid && 'note-cell--invalid',
				highlight && 'note-cell--highlight',
			)}
			data-invalid={isInvalid ? '' : undefined}
		>
			{digit}
		</span>
	);
}