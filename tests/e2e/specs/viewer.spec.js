/**
 * WordPress dependencies
 */
const { test, expect } = require( '@wordpress/e2e-test-utils-playwright' );

// An image that ships with WordPress, so the test needs no uploads.
const IMAGE = '/wp-admin/images/w-logo-blue.png';

test.describe( 'Full screen viewer', () => {
	let postUrl;

	test.beforeAll( async ( { requestUtils } ) => {
		await requestUtils.deleteAllPosts();
		const post = await requestUtils.createPost( {
			title: 'Full screen viewer',
			status: 'publish',
			content: `<!-- wp:html --><img class="full-screen-image" src="${ IMAGE }" alt="WordPress logo" data-title="Smoke title" data-caption="Smoke caption"><!-- /wp:html -->`,
		} );
		postUrl = post.link;
	} );

	test.afterAll( async ( { requestUtils } ) => {
		await requestUtils.deleteAllPosts();
	} );

	test( 'opens on click with the title and caption, and closes on click', async ( {
		page,
	} ) => {
		await page.goto( postUrl );
		await page.locator( 'img.full-screen-image' ).click();

		const viewer = page.locator( 'body > figure' );
		await expect( viewer ).toBeVisible();
		await expect( viewer.locator( 'figcaption h1' ) ).toHaveText(
			'Smoke title'
		);
		await expect( viewer.locator( 'figcaption h2' ) ).toHaveText(
			'Smoke caption'
		);

		await viewer.locator( 'img' ).click();
		await expect( viewer ).toHaveCount( 0 );
	} );
} );
