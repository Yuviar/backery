import adapter from '@sveltejs/adapter-static';

/** @type {import('@sveltejs/kit').Config} */
const config = {
  kit: {
    adapter: adapter({
      pages: 'build',
      assets: 'build',
      fallback: undefined,
      precompress: false,
      strict: true
    }),
    inlineStyleThreshold: 65536,
    paths: {
      relative: false
    },
    prerender: {
      handleHttpError: 'warn'
    }
  }
};

export default config;
