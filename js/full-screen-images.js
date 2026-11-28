/**
 * Open elements with the `full-screen-image` class in the full screen viewer.
 */
( function () {
	/**
	 * The element that opens the viewer. Images, links and elements with `data-image` open it
	 * themselves. Blocks put the class on a wrapper (the Image block on its <figure>), so for
	 * other elements the image inside is used.
	 *
	 * @param {Element} element Element with the class.
	 * @return {Element|null} Trigger element.
	 */
	function trigger( element ) {
		if ( element.matches( 'img, a, [data-image]' ) ) {
			return element;
		}
		return element.querySelector( 'img' );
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
