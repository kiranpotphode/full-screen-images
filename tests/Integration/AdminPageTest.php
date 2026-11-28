<?php
/**
 * Settings → Full Screen Images help page and the plugin action link.
 *
 * @package Full_Screen_Images
 */

/**
 * Help page and action link.
 */
class AdminPageTest extends WP_UnitTestCase {

	const SLUG = 'full-screen-images-page';

	public function tear_down() {
		unset( $GLOBALS['submenu']['options-general.php'] );
		$GLOBALS['_wp_submenu_nopriv'] = array();
		parent::tear_down();
	}

	/**
	 * Register the admin menu as the given role and return the Settings submenu slugs.
	 *
	 * @param string $role Role.
	 * @return string[] Slugs.
	 */
	private function settings_slugs_for( $role ) {
		wp_set_current_user( self::factory()->user->create( array( 'role' => $role ) ) );
		set_current_screen( 'dashboard' );
		do_action( 'admin_menu' );

		return wp_list_pluck( $GLOBALS['submenu']['options-general.php'] ?? array(), 2 );
	}

	public function test_page_is_listed_for_administrators() {
		$this->assertContains( self::SLUG, $this->settings_slugs_for( 'administrator' ) );
	}

	public function test_page_is_not_listed_for_editors() {
		$this->assertNotContains( self::SLUG, $this->settings_slugs_for( 'editor' ) );
	}

	public function test_page_explains_how_to_use_the_plugin() {
		ob_start();
		full_screen_images_page();
		$html = ob_get_clean();

		$this->assertStringContainsString( '<h1>Full Screen Images</h1>', $html );
		$this->assertStringContainsString( '<code>full-screen-image</code>', $html );
		$this->assertStringContainsString( '<code>data-caption</code>', $html );
		$this->assertStringNotContainsString( '<core>', $html );
		$this->assertStringContainsString( 'rel="noopener noreferrer"', $html );
	}

	public function test_page_escapes_translated_strings() {
		$inject = static function ( $translation, $text, $domain ) {
			return 'full-screen-images' === $domain ? $translation . '<script>alert(1)</script><b onclick="x">b</b>' : $translation;
		};
		add_filter( 'gettext', $inject, 10, 3 );

		ob_start();
		full_screen_images_page();
		$html = ob_get_clean();

		remove_filter( 'gettext', $inject, 10 );
		$this->assertStringNotContainsString( '<script', $html );
		// Escaped text may still contain the word; no tag may carry the attribute.
		$this->assertDoesNotMatchRegularExpression( '/<[^>]*onclick/', $html );
		$this->assertStringNotContainsString( '<b', $html );
	}

	public function test_action_link_escapes_its_label() {
		$inject = static function ( $translation, $text, $domain ) {
			return 'full-screen-images' === $domain ? '<img src=x onerror=alert(1)>' : $translation;
		};
		add_filter( 'gettext', $inject, 10, 3 );
		$links = full_screen_images_settings_link( array() );
		remove_filter( 'gettext', $inject, 10 );

		$this->assertStringNotContainsString( '<img', $links[0] );
	}

	public function test_action_link_points_to_the_page() {
		$links = apply_filters( 'plugin_action_links_' . plugin_basename( dirname( __DIR__, 2 ) . '/full-screen-images.php' ), array() );

		$this->assertCount( 1, $links );
		$this->assertStringContainsString(
			'href="' . esc_url( admin_url( 'options-general.php?page=' . self::SLUG ) ) . '"',
			$links[0]
		);
	}
}
