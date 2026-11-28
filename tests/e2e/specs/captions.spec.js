/**
 * WordPress dependencies
 */
const { test, expect } = require( '@wordpress/e2e-test-utils-playwright' );

const IMAGE = '/wp-admin/images/w-logo-blue.png';

// Markup that would run script if it were parsed as HTML.
const MARKUP =
	'<img src="x" onerror="window.__xss = ( window.__xss || 0 ) + 1">';

/**
 * Escape a value for an HTML attribute.
 *
 * @param {string} value Value.
 * @return {string} Escaped value.
 */
const attr = ( value ) =>
	value
		.replace( /&/g, '&amp;' )
		.replace( /</g, '&lt;' )
		.replace( />/g, '&gt;' )
		.replace( /"/g, '&quot;' );

const image = ( id, attributes ) =>
	`<img class="full-screen-image" id="${ id }" src="${ IMAGE }" alt="Logo ${ id }" ${ attributes }>`;

test.describe( 'Viewer titles and captions', () => {
	let postUrl;

	test.beforeAll( async ( { requestUtils } ) => {
		await requestUtils.deleteAllPosts();
		const post = await requestUtils.createPost( {
			title: 'Viewer titles and captions',
			status: 'publish',
			content: [
				'<!-- wp:html -->',
				image( 'caption', `data-caption="${ attr( MARKUP ) }"` ),
				image( 'data-title', `data-title="${ attr( MARKUP ) }"` ),
				image( 'title', `title="${ attr( MARKUP ) }"` ),
				image(
					'data-image',
					`data-image="javascript:window.__xss = ( window.__xss || 0 ) + 1"`
				),
				'<!-- /wp:html -->',
			].join( '\n' ),
		} );
		postUrl = post.link;
	} );

	test.afterAll( async ( { requestUtils } ) => {
		await requestUtils.deleteAllPosts();
	} );

	for ( const [ id, selector ] of [
		[ 'caption', 'figcaption h2' ],
		[ 'data-title', 'figcaption h1' ],
		[ 'title', 'figcaption h1' ],
	] ) {
		test( `shows the ${ id } attribute as text`, async ( { page } ) => {
			await page.goto( postUrl );
			await page.locator( `#${ id }` ).click();

			const viewer = page.locator( 'body > figure' );
			await expect( viewer.locator( selector ) ).toHaveText( MARKUP );
			await expect(
				viewer.locator( 'figcaption *:not(h1):not(h2)' )
			).toHaveCount( 0 );
			// Give a parsed onerror handler time to fire.
			await page.waitForTimeout( 500 );
			expect( await page.evaluate( () => window.__xss ) ).toBeUndefined();
		} );
	}

	test( 'ignores a javascript: URL in data-image', async ( { page } ) => {
		await page.goto( postUrl );
		await page.locator( '#data-image' ).click();
		await page.waitForTimeout( 1000 );

		await expect( page.locator( 'body > figure' ) ).toHaveCount( 0 );
		expect( await page.evaluate( () => window.__xss ) ).toBeUndefined();
	} );
} );
