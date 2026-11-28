/**
 * End-to-end tests (Playwright) against the wp-env test site on port 8887.
 *
 * Extends the `@wordpress/scripts` config: logged in as admin, reduced motion, one worker.
 */
const path = require( 'path' );

// Set before the base config and the e2e utils read it (they default to port 8889).
process.env.WP_BASE_URL ??= 'http://localhost:8887';

const { defineConfig } = require( '@playwright/test' );
const baseConfig = require( '@wordpress/scripts/config/playwright.config.js' );

module.exports = defineConfig( {
	...baseConfig,
	testDir: './tests/e2e/specs',
	globalSetup: path.resolve( __dirname, 'tests/e2e/global-setup.js' ),
	webServer: {
		...baseConfig.webServer,
		command: 'npm run test-env:start',
	},
} );
