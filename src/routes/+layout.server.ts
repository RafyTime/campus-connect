import { toSessionUser } from '#lib/modules/accounts/session-user.js';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ locals }) => {
	return {
		user: locals.user ? toSessionUser(locals.user) : null
	};
};
