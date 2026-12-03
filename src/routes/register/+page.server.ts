import { loadVisitorAuthenticationPage } from '#lib/modules/accounts/server/authentication-page.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals, url }) => {
	return loadVisitorAuthenticationPage(locals.user, url.searchParams.get('returnTo'));
};
