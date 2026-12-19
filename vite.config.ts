import { paraglideVitePlugin } from '@inlang/paraglide-js';
import { enhancedImages } from '@sveltejs/enhanced-img';
import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	// Keep preview canonicals pointed at the production deployment.
	define: {
		'import.meta.env.VITE_DEFAULT_SITE_ORIGIN': JSON.stringify(
			process.env.VERCEL_PROJECT_PRODUCTION_URL
				? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL
				: 'http://localhost:5173'
		)
	},
	plugins: [
		enhancedImages(),
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			adapter: adapter()
		}),

		paraglideVitePlugin({
			project: './project.inlang',
			outdir: './src/lib/paraglide',
			strategy: ['url', 'cookie', 'baseLocale'],
			trailingSlash: 'never',
			emitTsDeclarations: true,
			outputStructure: 'locale-modules'
		})
	],
	server: {
		allowedHosts: true
	},preview: {
		allowedHosts: true
	}

});
