import { privacyPolicyUrl } from '@/constants/legalUrls';
import { openExternalUrl } from '@/platform/openExternalUrl';
import { Anchor, Checkbox, Text } from '@mantine/core';

type Props = {
	checked: boolean;
	onChange: (checked: boolean) => void;
	disabled?: boolean;
	error?: string | null;
};

export function PrivacyPolicyConsent({
	checked,
	onChange,
	disabled,
	error,
}: Props) {
	return (
		<Checkbox
			checked={checked}
			onChange={(e) => onChange(e.currentTarget.checked)}
			disabled={disabled}
			error={error ?? undefined}
			label={
				<Text size="sm" component="span">
					I agree to the{' '}
					<Anchor
						component="button"
						type="button"
						size="sm"
						onClick={(e) => {
							e.preventDefault();
							e.stopPropagation();
							void openExternalUrl(privacyPolicyUrl());
						}}
					>
						Privacy Policy
					</Anchor>
				</Text>
			}
		/>
	);
}