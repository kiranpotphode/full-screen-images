/**
 * WordPress dependencies
 */
const { test, expect } = require( '@wordpress/e2e-test-utils-playwright' );

/**
 * Internal dependencies
 */
const { axe } = require( '../utils' );

// An image that ships with WordPress, so the test needs no uploads.
const IMAGE = '/wp-admin/images/w-logo-blue.png';

test.describe( 'Full screen viewer', () => {
	let postUrl;

	test.beforeAll( async ( { requestUtils } ) => {
		await requestUtils.deleteAllPosts();
		const post = await requestUtils.createPost( {
			title: 'Full screen viewer',
			status: 'publish',
			content: [
				'<!-- wp:html -->',
				`<p><img class="full-screen-image" id="image" src="${ IMAGE }" alt="WordPress logo" data-title="Smoke title" data-caption="Smoke caption"></p>`,
				`<p><a class="full-screen-image" id="link" href="${ IMAGE }">Open the logo</a></p>`,
				'<p><img class="full-screen-image" id="missing" src="/missing-image.png" alt="Missing"></p>',
				`<div class="full-screen-image" id="wrapper" data-image="${ IMAGE }">Open with data-image</div>`,
				'<!-- /wp:html -->',
			].join( '\n' ),
		} );
		postUrl = post.link;
	} );

	test.afterAll( async ( { requestUtils } ) => {
		await requestUtils.deleteAllPosts();
	} );

	test.beforeEach( async ( { page } ) => {
		await page.goto( postUrl );
	} );

	test( 'opens on click with the title and caption, and closes on click', async ( {
		page,
	} ) => {
		await page.locator( '#image' ).click();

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

	test( 'loads its scripts deferred in the footer, without jQuery', async ( {
		page,
	} ) => {
		for ( const handle of [
			'intense-images-js',
			'full-screen-images-js',
		] ) {
			const script = page.locator( `script#${ handle }-js` );
			await expect( script ).toHaveAttribute( 'defer', /.*/ );
			expect(
				await script.evaluate( ( el ) => !! el.closest( 'head' ) )
			).toBe( false );
		}
		expect( await page.evaluate( () => typeof window.jQuery ) ).toBe(
			'undefined'
		);
	} );

	test( 'closes on a click anywhere in the viewer', async ( { page } ) => {
		await page.locator( '#image' ).click();
		const viewer = page.locator( 'body > figure' );
		await expect( viewer ).toBeVisible();

		await viewer.locator( 'figcaption' ).click();
		await expect( viewer ).toHaveCount( 0 );
	} );

	test( 'is an accessible modal dialog', async ( { page } ) => {
		await page.locator( '#image' ).click();

		const viewer = page.locator( 'body > figure' );
		await expect( viewer ).toHaveAttribute( 'role', 'dialog' );
		await expect( viewer ).toHaveAttribute( 'aria-modal', 'true' );
		await expect(
			page.getByRole( 'dialog', { name: 'Smoke title' } )
		).toBeVisible();
		await expect( viewer.locator( 'img' ) ).toHaveAttribute(
			'alt',
			'WordPress logo'
		);
		await expect( viewer ).toBeFocused();
		expect( await axe( page, 'body > figure' ) ).toEqual( [] );
	} );

	test( 'opens from the keyboard and returns focus on Escape', async ( {
		page,
	} ) => {
		await page.locator( '#link' ).focus();
		await page.keyboard.press( 'Enter' );

		const viewer = page.locator( 'body > figure' );
		await expect( viewer ).toBeFocused();

		await page.keyboard.press( 'Escape' );
		await expect( viewer ).toHaveCount( 0 );
		await expect( page.locator( '#link' ) ).toBeFocused();
	} );

	test( 'opens only one viewer on a double click', async ( { page } ) => {
		await page.locator( '#image' ).dblclick();
		await expect( page.locator( 'body > figure' ) ).toHaveCount( 1 );
		// Wait past the image load so a second viewer would have appeared.
		await page.waitForTimeout( 1000 );
		await expect( page.locator( 'body > figure' ) ).toHaveCount( 1 );

		await page.keyboard.press( 'Escape' );
		await expect( page.locator( 'body > figure' ) ).toHaveCount( 0 );
		expect(
			await page.evaluate( () => document.body.style.overflow )
		).not.toBe( 'hidden' );
	} );

	test( 'still opens other images after one fails to load', async ( {
		page,
	} ) => {
		await page.locator( '#missing' ).click();
		await page.waitForTimeout( 1000 );
		await expect( page.locator( 'body > figure' ) ).toHaveCount( 0 );

		await page.locator( '#image' ).click();
		await expect( page.locator( 'body > figure' ) ).toHaveCount( 1 );
	} );

	test( 'opens from any element with data-image', async ( { page } ) => {
		await page.locator( '#wrapper' ).click();
		await expect( page.locator( 'body > figure' ) ).toHaveCount( 1 );
	} );

	test( 'pans the image as the mouse moves', async ( { page } ) => {
		await page.locator( '#image' ).click();
		const image = page.locator( 'body > figure img' );
		await expect( image ).toBeVisible();

		await page.mouse.move( 10, 10 );
		await page.mouse.move( 900, 600, { steps: 5 } );
		await expect
			.poll( () => image.evaluate( ( img ) => img.style.transform ) )
			.toContain( 'translate' );
	} );
} );
