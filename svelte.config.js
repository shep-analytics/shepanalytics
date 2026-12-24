import adapter from '@sveltejs/adapter-static';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	kit: {
		adapter: adapter({
			pages: 'dist',
			assets: 'dist'
		}),
		paths: {
			relative: false
		},
		// Every page's CSS is about 6 kB compressed: ship it in the document, not behind a second round trip.
		inlineStyleThreshold: 20000
	}
};

export default config;

