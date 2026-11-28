/**
 * WordPress dependencies
 */
const { test, expect } = require( '@wordpress/e2e-test-utils-playwright' );

/**
 * Internal dependencies
 */
const { axe } = require( '../utils' );

test.describe( 'Help page', () => {
	test( 'opens from the plugin action link', async ( { admin, page } ) => {
		await admin.visitAdminPage( 'plugins.php' );
		await page
			.locator( 'tr[data-slug="full-screen-images"]' )
			.getByRole( 'link', { name: 'More Info', exact: true } )
			.click();

		await expect( page ).toHaveURL(
			/options-general\.php\?page=full-screen-images-page$/
		);
		await expect( page ).toHaveTitle( /^Full Screen Images/ );
		await expect(
			page.getByRole( 'heading', {
				level: 1,
				name: 'Full Screen Images',
			} )
		).toBeVisible();
		expect( await axe( page, '.wrap' ) ).toEqual( [] );
	} );
} );
