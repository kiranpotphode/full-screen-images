<?php
/**
 * PHPUnit bootstrap: loads the WordPress test library and this plugin.
 *
 * Run inside the wp-env test site: npm run test:php
 *
 * @package Full_Screen_Images
 */

$full_screen_images_tests_dir = getenv( 'WP_TESTS_DIR' );
if ( ! $full_screen_images_tests_dir ) {
	$full_screen_images_tests_dir = '/wordpress-phpunit';
}

if ( ! file_exists( $full_screen_images_tests_dir . '/includes/functions.php' ) ) {
	fwrite( STDERR, "WordPress test library not found in {$full_screen_images_tests_dir}. Run the tests with: npm run test:php\n" ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fwrite
	exit( 1 );
}

require_once dirname( __DIR__ ) . '/vendor/yoast/phpunit-polyfills/phpunitpolyfills-autoload.php';
require_once $full_screen_images_tests_dir . '/includes/functions.php';

tests_add_filter(
	'muplugins_loaded',
	static function () {
		require dirname( __DIR__ ) . '/full-screen-images.php';
	}
);

// Admin tests fire admin_init, which checks WordPress.org for updates. Report every check as just
// done so tests never depend on the network.
foreach ( array( 'update_core', 'update_plugins', 'update_themes' ) as $full_screen_images_transient ) {
	tests_add_filter(
		'pre_site_transient_' . $full_screen_images_transient,
		static function () {
			return (object) array(
				'last_checked'    => time(),
				'version_checked' => $GLOBALS['wp_version'],
				'updates'         => array(),
				'translations'    => array(),
				'response'        => array(),
				'checked'         => array(),
			);
		}
	);
}

require $full_screen_images_tests_dir . '/includes/bootstrap.php';
