// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	interface ImportMetaEnv {
		readonly VITE_SITE_ORIGIN?: string;
		readonly VITE_DEFAULT_SITE_ORIGIN: string;
	}

	namespace App {
		interface Error {
			code?: 'internal' | 'unavailable';
			incidentId?: string;
		}
		interface Locals {
			auth: import('#lib/server/modules/session/session.bl.js').AuthContext | null;
		}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
