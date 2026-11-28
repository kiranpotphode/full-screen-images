<?php
/**
 * Full Screen Images
 *
 * @link              https://github.com/kiranpotphode/full-screen-images
 * @since             1.0.0
 * @package           Full_Screen_Images
 *
 * @wordpress-plugin
 * Plugin Name:       Full Screen Images
 * Plugin URI:        https://github.com/kiranpotphode/full-screen-images
 * Description:       View images on the full screen and pan around them with the mouse or touch position.
 * Version:           1.0.2
 * Requires at least: 6.6
 * Requires PHP:      7.4
 * Author:            Kiran Potphode
 * Author URI:        https://github.com/kiranpotphode/full-screen-images
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       full-screen-images
 * Domain Path:       /languages
 */

// If this file is called directly, abort.
if ( ! defined( 'WPINC' ) ) {
	die;
}

define( 'FULL_SCREEN_IMAGES_VERSION', '1.0.2' );

/**
 * Enqueue the viewer scripts on the front end: deferred, in the footer, without jQuery.
 */
function full_screen_images_scripts() {
	$args = array(
		'in_footer' => true,
		'strategy'  => 'defer',
	);

	wp_enqueue_script( 'intense-images-js', plugin_dir_url( __FILE__ ) . 'js/intense.js', array(), FULL_SCREEN_IMAGES_VERSION, $args );

	wp_enqueue_script( 'full-screen-images-js', plugin_dir_url( __FILE__ ) . 'js/full-screen-images.js', array( 'intense-images-js' ), FULL_SCREEN_IMAGES_VERSION, $args );
}

add_action( 'wp_enqueue_scripts', 'full_screen_images_scripts' );

/**
 * Add the help page under Settings.
 */
function full_screen_images_register_page() {
	add_submenu_page(
		'options-general.php',
		__( 'Full Screen Images', 'full-screen-images' ),
		__( 'Full Screen Images', 'full-screen-images' ),
		'manage_options',
		'full-screen-images-page',
		'full_screen_images_page'
	);
}

add_action( 'admin_menu', 'full_screen_images_register_page' );

/**
 * Show the help page: how to mark images for the full screen viewer.
 */
function full_screen_images_page() {
	$code = array( 'code' => array() );
	$link = array(
		'a' => array(
			'href'   => true,
			'target' => true,
			'rel'    => true,
		),
	);
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'Full Screen Images', 'full-screen-images' ); ?></h1>

		<p><?php esc_html_e( 'View large images up close on the full screen. Move the mouse, or touch and drag, to pan around the image.', 'full-screen-images' ); ?></p>

		<p>
			<?php
			echo wp_kses(
				sprintf(
					/* translators: 1: class name, 2: src attribute, 3: data-image attribute, 4: href attribute. */
					__( 'Add the %1$s class to an image (or to a link). The element needs a %2$s, %3$s or %4$s attribute that points to an image file. Use %3$s to open a different version of the image in the viewer, for example a higher resolution one.', 'full-screen-images' ),
					'<code>full-screen-image</code>',
					'<code>src</code>',
					'<code>data-image</code>',
					'<code>href</code>'
				),
				$code
			);
			?>
		</p>

		<p>
			<?php
			echo wp_kses(
				sprintf(
					/* translators: 1: class name. */
					__( 'In the block editor, select an Image block, open Advanced in the block settings and add %1$s to "Additional CSS class(es)".', 'full-screen-images' ),
					'<code>full-screen-image</code>'
				),
				$code
			);
			?>
		</p>

		<p>
			<?php
			echo wp_kses(
				sprintf(
					/* translators: 1: data-title attribute, 2: data-caption attribute, 3: title attribute. */
					__( 'To show a title and a caption at the bottom of the viewer, add the %1$s and %2$s attributes. Without %1$s, the %3$s attribute is used. Both are shown as plain text.', 'full-screen-images' ),
					'<code>data-title</code>',
					'<code>data-caption</code>',
					'<code>title</code>'
				),
				$code
			);
			?>
		</p>

		<p>
			<?php
			echo wp_kses(
				sprintf(
					/* translators: 1: library name with a link, 2: author name with a link. */
					__( 'This plugin uses the %1$s JavaScript library by %2$s, released under the MIT licence.', 'full-screen-images' ),
					'<a href="https://github.com/tholman/intense-images" target="_blank" rel="noopener noreferrer">Intense Image Viewer</a>',
					'<a href="https://github.com/tholman" target="_blank" rel="noopener noreferrer">Tim Holman</a>'
				),
				$link
			);
			?>
		</p>
	</div>
	<?php
}

/**
 * Add a link to the help page on the Plugins screen.
 *
 * @param string[] $links Plugin action links.
 * @return string[] Links with the help page link first.
 */
function full_screen_images_settings_link( $links ) {
	array_unshift(
		$links,
		sprintf(
			'<a href="%1$s">%2$s</a>',
			esc_url( admin_url( 'options-general.php?page=full-screen-images-page' ) ),
			esc_html__( 'More Info', 'full-screen-images' )
		)
	);

	return $links;
}

add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), 'full_screen_images_settings_link' );
