import {
	ADMIN_USERS_PAGE_SIZE,
	fetchAdminUsersPage,
	type AdminUsersQuery,
	type AdminUserRow,
} from '@/cloud/adminUsers';
import { useCallback, useEffect, useRef, useState } from 'react';

function appendUnique(
	existing: AdminUserRow[],
	page: AdminUserRow[],
): AdminUserRow[] {
	if (page.length === 0) return existing;
	const ids = new Set(existing.map((u) => u.id));
	const next = [...existing];
	for (const row of page) {
		if (ids.has(row.id)) continue;
		ids.add(row.id);
		next.push(row);
	}
	return next;
}

export function useAdminUsersInfiniteScroll(
	active: boolean,
	query: AdminUsersQuery,
): {
	users: AdminUserRow[];
	loading: boolean;
	loadingMore: boolean;
	hasMore: boolean;
	error: string | null;
	loadMore: () => void;
	patchUser: (userId: string, patch: Partial<AdminUserRow>) => void;
} {
	const [users, setUsers] = useState<AdminUserRow[]>([]);
	const [loading, setLoading] = useState(false);
	const [loadingMore, setLoadingMore] = useState(false);
	const [hasMore, setHasMore] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const offsetRef = useRef(0);
	const requestGenRef = useRef(0);
	const queryRef = useRef(query);
	queryRef.current = query;

	const patchUser = useCallback(
		(userId: string, patch: Partial<AdminUserRow>) => {
			setUsers((prev) =>
				prev.map((row) =>
					row.id === userId ? { ...row, ...patch } : row,
				),
			);
		},
		[],
	);

	const queryKey = `${query.search}|${query.staffFilter}`;

	useEffect(() => {
		if (!active) return;

		const gen = ++requestGenRef.current;
		offsetRef.current = 0;
		setUsers([]);
		setHasMore(true);
		setError(null);
		setLoading(true);
		setLoadingMore(false);

		void fetchAdminUsersPage(0, query, ADMIN_USERS_PAGE_SIZE).then((result) => {
			if (gen !== requestGenRef.current) return;
			setLoading(false);
			if (!result.ok) {
				setError(result.error);
				setUsers([]);
				setHasMore(false);
				return;
			}
			setError(null);
			setUsers(result.users);
			offsetRef.current = result.users.length;
			setHasMore(result.hasMore);
		});
	}, [active, queryKey]);

	const loadMore = useCallback(() => {
		if (!active || !hasMore || loading || loadingMore) return;

		const gen = requestGenRef.current;
		const offset = offsetRef.current;
		setLoadingMore(true);

		void fetchAdminUsersPage(
			offset,
			queryRef.current,
			ADMIN_USERS_PAGE_SIZE,
		).then((result) => {
			if (gen !== requestGenRef.current) return;
			setLoadingMore(false);
			if (!result.ok) {
				setError(result.error);
				return;
			}
			setUsers((prev) => appendUnique(prev, result.users));
			offsetRef.current = offset + result.users.length;
			setHasMore(result.hasMore);
		});
	}, [active, hasMore, loading, loadingMore]);

	return {
		users,
		loading,
		loadingMore,
		hasMore,
		error,
		loadMore,
		patchUser,
	};
}