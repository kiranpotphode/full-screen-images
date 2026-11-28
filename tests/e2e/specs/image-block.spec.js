/**
 * WordPress dependencies
 */
const { test, expect } = require( '@wordpress/e2e-test-utils-playwright' );

const IMAGE = '/wp-admin/images/w-logo-blue.png';

test.describe( 'Image block', () => {
	test.afterAll( async ( { requestUtils } ) => {
		await requestUtils.deleteAllPosts();
	} );

	test( 'opens when the class is added in the block editor', async ( {
		admin,
		editor,
		page,
	} ) => {
		await admin.createNewPost();
		await editor.insertBlock( {
			name: 'core/image',
			attributes: {
				url: IMAGE,
				alt: 'WordPress logo',
				className: 'full-screen-image',
			},
		} );
		const postId = await editor.publishPost();

		await page.goto( `/?p=${ postId }` );
		// The block puts the class on its <figure> wrapper.
		await page.locator( 'figure.full-screen-image img' ).click();

		const viewer = page.locator( 'body > figure[role="dialog"]' );
		await expect( viewer ).toBeVisible();
		await expect( viewer.locator( 'img' ) ).toHaveAttribute(
			'alt',
			'WordPress logo'
		);
	} );
} );
