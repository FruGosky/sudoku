import {
	getPermanentAdminEmails,
	isPermanentAdminEmail,
} from '@/admin/adminEmails';
import { addAppAdminEmail, fetchAppAdminEmails } from '@/cloud/appAdminEmails';
import { ensureMyOwnerAdminRecord } from '@/cloud/profileStaffRole';
import { useAuth } from '@/cloud/auth/useAuth';
import { isSupabaseConfigured } from '@/cloud/env';
import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from 'react';

type AdminAccessValue = {
	isAdmin: boolean;
	permanentEmails: string[];
	/** Emails in Supabase only (excludes permanent list). */
	dbOnlyEmails: string[];
	dbLoaded: boolean;
	refreshDbAdmins: () => Promise<void>;
};

const AdminAccessContext = createContext<AdminAccessValue>({
	isAdmin: false,
	permanentEmails: [],
	dbOnlyEmails: [],
	dbLoaded: false,
	refreshDbAdmins: async () => {},
});

export function AdminAccessProvider({ children }: { children: ReactNode }) {
	const { user, ready } = useAuth();
	const [dbEmails, setDbEmails] = useState<string[]>([]);
	const [dbLoaded, setDbLoaded] = useState(!isSupabaseConfigured());

	const permanentEmails = useMemo(() => getPermanentAdminEmails(), []);

	const refreshDbAdmins = useCallback(async () => {
		if (!isSupabaseConfigured()) {
			setDbEmails([]);
			setDbLoaded(true);
			return;
		}
		const result = await fetchAppAdminEmails();
		setDbLoaded(true);
		setDbEmails(result.ok ? result.emails : []);
	}, []);

	useEffect(() => {
		if (!ready) return;
		if (!user) {
			setDbEmails([]);
			setDbLoaded(!isSupabaseConfigured());
			return;
		}
		void refreshDbAdmins();
	}, [ready, user?.id, refreshDbAdmins]);

	useEffect(() => {
		if (!ready || !user?.email) return;
		if (!isPermanentAdminEmail(user.email)) return;
		const email = user.email;
		void (async () => {
			await ensureMyOwnerAdminRecord();
			await addAppAdminEmail(email);
		})();
	}, [ready, user?.email, user?.id]);

	const userEmail = user?.email?.trim().toLowerCase() ?? null;
	const dbOnlyEmails = useMemo(
		() =>
			dbEmails.filter(
				(email) => !permanentEmails.includes(email.trim().toLowerCase()),
			),
		[dbEmails, permanentEmails],
	);

	const isAdmin = useMemo(() => {
		if (!userEmail) return false;
		if (permanentEmails.includes(userEmail)) return true;
		if (!dbLoaded) return false;
		return dbEmails.includes(userEmail);
	}, [userEmail, permanentEmails, dbEmails, dbLoaded]);

	const value = useMemo(
		(): AdminAccessValue => ({
			isAdmin,
			permanentEmails,
			dbOnlyEmails,
			dbLoaded,
			refreshDbAdmins,
		}),
		[isAdmin, permanentEmails, dbOnlyEmails, dbLoaded, refreshDbAdmins],
	);

	return (
		<AdminAccessContext.Provider value={value}>
			{children}
		</AdminAccessContext.Provider>
	);
}

export function useAdminAccess(): AdminAccessValue {
	return useContext(AdminAccessContext);
}