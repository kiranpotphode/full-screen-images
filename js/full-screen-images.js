/**
 * Open elements with the `full-screen-image` class in the full screen viewer.
 */
( function () {
	function init() {
		const elements = document.querySelectorAll( '.full-screen-image' );

		if ( elements.length ) {
			window.Intense( elements );
		}
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', init );
	} else {
		init();
	}
} )();
