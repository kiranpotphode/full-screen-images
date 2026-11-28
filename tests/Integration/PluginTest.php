<?php
/**
 * Smoke tests: the plugin loads and registers its hooks.
 *
 * @package Full_Screen_Images
 */

/**
 * Plugin bootstrap.
 */
class PluginTest extends WP_UnitTestCase {

	public function test_registers_front_end_scripts_hook() {
		$this->assertNotFalse( has_action( 'wp_enqueue_scripts', 'full_screen_images_scripts' ) );
	}

	public function test_enqueues_viewer_scripts_on_the_front_end() {
		do_action( 'wp_enqueue_scripts' );

		$this->assertTrue( wp_script_is( 'intense-images-js', 'enqueued' ) );
		$this->assertTrue( wp_script_is( 'full-screen-images-js', 'enqueued' ) );
	}
}
