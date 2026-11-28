/**
 * Open elements with the `full-screen-image` class in the full screen viewer.
 */
( function () {
	// Link targets the viewer can show.
	const IMAGE_FILE = /\.(avif|bmp|gif|jpe?g|png|svg|webp)$/i;

	/**
	 * The element that opens the viewer, or null to leave the element alone.
	 *
	 * Images, links and elements with `data-image` open the viewer themselves. Blocks put the class
	 * on a wrapper (the Image block on its <figure>), so for other elements the image inside is used:
	 * - linked to an image file: the link opens the viewer with that file;
	 * - linked to anything else: the link keeps working, no viewer;
	 * - with the core lightbox ("Expand on click"): the lightbox opens it, no viewer.
	 *
	 * @param {Element} element Element with the class.
	 * @return {Element|null} Trigger element.
	 */
	function trigger( element ) {
		if ( element.matches( 'img, a, [data-image]' ) ) {
			return element;
		}
		if ( element.matches( '.wp-lightbox-container' ) ) {
			return null;
		}
		const image = element.querySelector( 'img' );
		if ( ! image ) {
			return null;
		}
		const link = image.closest( 'a' );
		if ( link && element.contains( link ) ) {
			return IMAGE_FILE.test( link.pathname ) ? link : null;
		}
		return image;
	}

	function init() {
		const triggers = Array.from(
			document.querySelectorAll( '.full-screen-image' ),
			trigger
		).filter( Boolean );

		if ( triggers.length ) {
			window.Intense( triggers );
		}
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', init );
	} else {
		init();
	}
} )();
