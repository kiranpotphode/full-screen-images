/**
 * External dependencies
 */
const path = require( 'path' );

/**
 * WordPress dependencies
 */
const { test, expect } = require( '@wordpress/e2e-test-utils-playwright' );

const ALT = 'Mountains under the rising moon';

/**
 * Image block markup with the plugin's class.
 *
 * @param {Object} media      Uploaded media (id, source_url).
 * @param {Object} attributes Extra block attributes.
 * @param {string} [href]     Link around the image.
 * @return {string} Block markup.
 */
function imageBlock( media, attributes, href ) {
	const img = `<img src="${ media.source_url }" alt="${ ALT }" class="wp-image-${ media.id }"/>`;
	const json = JSON.stringify( {
		id: media.id,
		sizeSlug: 'full',
		className: 'full-screen-image',
		...attributes,
	} );
	return `<!-- wp:image ${ json } --><figure class="wp-block-image size-full full-screen-image">${
		href ? `<a href="${ href }">${ img }</a>` : img
	}</figure><!-- /wp:image -->`;
}

test.describe( 'Image block', () => {
	let media;

	test.beforeAll( async ( { requestUtils } ) => {
		await requestUtils.deleteAllPosts();
		media = await requestUtils.uploadMedia(
			path.join( __dirname, '../assets/panorama.png' )
		);
	} );

	test.afterAll( async ( { requestUtils } ) => {
		await requestUtils.deleteAllPosts();
		await requestUtils.deleteAllMedia();
	} );

	/**
	 * Publish a post with one Image block and open it.
	 *
	 * @param {Object}                                                      fixtures              Fixtures.
	 * @param {import('@playwright/test').Page}                             fixtures.page         Page.
	 * @param {import('@wordpress/e2e-test-utils-playwright').RequestUtils} fixtures.requestUtils Request utils.
	 * @param {string}                                                      content               Block markup.
	 */
	async function visit( { page, requestUtils }, content ) {
		const post = await requestUtils.createPost( {
			title: 'Image block',
			status: 'publish',
			content,
		} );
		await page.goto( post.link );
		return post.link;
	}

	test( 'opens when the class is added in the block editor', async ( {
		admin,
		editor,
		page,
	} ) => {
		await admin.createNewPost();
		await editor.insertBlock( {
			name: 'core/image',
			attributes: {
				url: media.source_url,
				alt: ALT,
				className: 'full-screen-image',
			},
		} );
		const postId = await editor.publishPost();

		await page.goto( `/?p=${ postId }` );
		// The block puts the class on its <figure> wrapper.
		await page.locator( 'figure.full-screen-image img' ).click();

		const viewer = page.locator( 'body > figure[role="dialog"]' );
		await expect( viewer ).toBeVisible();
		await expect( viewer.locator( 'img' ) ).toHaveAttribute( 'alt', ALT );
	} );

	test( 'covers the window and pans across a wide image despite theme image styles', async ( {
		page,
		requestUtils,
	} ) => {
		await visit(
			{ page, requestUtils },
			imageBlock( media, { linkDestination: 'none' } )
		);
		// What many classic themes do (Twenty Twenty-One, for example).
		await page.addStyleTag( {
			content: 'img { max-width: 100%; height: auto; }',
		} );
		await page.locator( 'figure.full-screen-image img' ).click();
		const image = page.locator( 'body > figure[role="dialog"] img' );
		await expect( image ).toBeVisible();

		const { width, height } = page.viewportSize();
		const box = async () =>
			image.evaluate( ( img ) => img.getBoundingClientRect().toJSON() );

		// Left edge of the screen: the left end of the image is in view.
		await page.mouse.move( 1, height / 2, { steps: 5 } );
		await expect
			.poll( async () => ( await box() ).left )
			.toBeGreaterThan( -2 );
		// Right edge: the right end of the image is in view.
		await page.mouse.move( width - 1, height / 2, { steps: 5 } );
		await expect
			.poll( async () => ( await box() ).right )
			.toBeLessThan( width + 2 );

		const rect = await box();
		expect( rect.height ).toBeGreaterThanOrEqual( height - 1 );
		expect( rect.width ).toBeGreaterThan( width );
	} );

	test( 'opens the largest size from srcset', async ( {
		page,
		requestUtils,
	} ) => {
		const medium = media.media_details.sizes.medium.source_url;
		await visit(
			{ page, requestUtils },
			`<!-- wp:image ${ JSON.stringify( {
				id: media.id,
				sizeSlug: 'medium',
				linkDestination: 'none',
				className: 'full-screen-image',
			} ) } --><figure class="wp-block-image size-medium full-screen-image"><img src="${ medium }" alt="${ ALT }" class="wp-image-${ media.id }"/></figure><!-- /wp:image -->`
		);
		const thumbnail = page.locator( 'figure.full-screen-image img' );
		await expect( thumbnail ).toHaveAttribute( 'srcset', /960w/ );
		await thumbnail.click();

		await expect(
			page.locator( 'body > figure[role="dialog"] img' )
		).toHaveAttribute( 'src', media.source_url );
	} );

	test( 'opens the linked image file instead of following the link', async ( {
		page,
		requestUtils,
	} ) => {
		const url = await visit(
			{ page, requestUtils },
			imageBlock( media, { linkDestination: 'media' }, media.source_url )
		);
		await page.locator( 'figure.full-screen-image img' ).click();

		const viewer = page.locator( 'body > figure[role="dialog"]' );
		await expect( viewer ).toBeVisible();
		await expect( viewer.locator( 'img' ) ).toHaveAttribute( 'alt', ALT );
		expect( page.url() ).toBe( url );
	} );

	test( 'keeps links to other pages working', async ( {
		page,
		requestUtils,
	} ) => {
		await visit(
			{ page, requestUtils },
			imageBlock( media, { linkDestination: 'custom' }, '/?p=1' )
		);
		await page.locator( 'figure.full-screen-image img' ).click();

		await expect( page ).toHaveURL( /\/\?p=1$/ );
		await expect(
			page.locator( 'body > figure[role="dialog"]' )
		).toHaveCount( 0 );
	} );

	test( 'leaves images with "Expand on click" to the core lightbox', async ( {
		page,
		requestUtils,
	} ) => {
		await visit(
			{ page, requestUtils },
			imageBlock( media, {
				linkDestination: 'none',
				lightbox: { enabled: true },
			} )
		);
		await page.locator( 'figure.full-screen-image img' ).click();

		await expect(
			page.locator( '.wp-lightbox-overlay.active' )
		).toBeVisible();
		await page.waitForTimeout( 500 );
		await expect(
			page.locator( 'body > figure[role="dialog"]' )
		).toHaveCount( 0 );
	} );
} );
