<?php
/**
 * Plugin bootstrap and front-end scripts.
 *
 * @package Full_Screen_Images
 */

/**
 * Plugin bootstrap and front-end scripts.
 */
class PluginTest extends WP_UnitTestCase {

	const SCRIPTS = array(
		'intense-images-js'     => 'js/intense.js',
		'full-screen-images-js' => 'js/full-screen-images.js',
	);

	public function set_up() {
		parent::set_up();
		// Start every test with no scripts registered or enqueued.
		$GLOBALS['wp_scripts'] = new WP_Scripts();
	}

	public function tear_down() {
		$GLOBALS['wp_scripts'] = null;
		parent::tear_down();
	}

	public function test_defines_the_version_constant() {
		$this->assertTrue( defined( 'FULL_SCREEN_IMAGES_VERSION' ) );
		$this->assertMatchesRegularExpression( '/^\d+\.\d+\.\d+/', FULL_SCREEN_IMAGES_VERSION );
	}

	public function test_registers_front_end_scripts_hook() {
		$this->assertNotFalse( has_action( 'wp_enqueue_scripts', 'full_screen_images_scripts' ) );
	}

	public function test_enqueues_viewer_scripts_on_the_front_end() {
		do_action( 'wp_enqueue_scripts' );

		foreach ( array_keys( self::SCRIPTS ) as $handle ) {
			$this->assertTrue( wp_script_is( $handle, 'enqueued' ), $handle );
		}
	}

	public function test_scripts_load_deferred_in_the_footer_with_the_plugin_version() {
		do_action( 'wp_enqueue_scripts' );
		$scripts = wp_scripts();

		foreach ( self::SCRIPTS as $handle => $file ) {
			$script = $scripts->registered[ $handle ];
			$this->assertStringEndsWith( $file, $script->src, $handle );
			$this->assertSame( FULL_SCREEN_IMAGES_VERSION, $script->ver, $handle );
			$this->assertSame( 1, $scripts->get_data( $handle, 'group' ), "$handle in the footer" );
			$this->assertSame( 'defer', $scripts->get_data( $handle, 'strategy' ), $handle );
		}
	}

	public function test_scripts_do_not_depend_on_jquery() {
		do_action( 'wp_enqueue_scripts' );
		$scripts = wp_scripts();

		$this->assertSame( array(), $scripts->registered['intense-images-js']->deps );
		$this->assertSame( array( 'intense-images-js' ), $scripts->registered['full-screen-images-js']->deps );
		$this->assertFalse( wp_script_is( 'jquery', 'enqueued' ) );
	}
}
