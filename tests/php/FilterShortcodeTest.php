<?php
use PHPUnit\Framework\TestCase;

final class FilterShortcodeTest extends TestCase {

	private DOMXPath $xpath;

	protected function setUp(): void {
		$html = do_shortcode( '[algarve_surf_filters]' );
		$document = new DOMDocument();
		$document->loadHTML( '<!doctype html><meta charset="UTF-8">' . $html );
		$this->xpath = new DOMXPath( $document );
	}

	public function test_renders_the_default_level_and_live_result_count(): void {
		$levels = array();
		foreach ( $this->xpath->query( '//div[@role="group" and @aria-label="Filter schools by surf level"]/button' ) as $button ) {
			$levels[ $button->getAttribute( 'data-level' ) ] = $button->getAttribute( 'aria-pressed' );
		}

		self::assertSame(
			array( 'all' => 'true', 'beginner' => 'false', 'intermediate' => 'false', 'advanced' => 'false' ),
			$levels
		);
		self::assertSame( 1.0, $this->xpath->evaluate( 'count(//*[@role="status" and @aria-live="polite"])' ) );
	}

	public function test_renders_area_labels_with_their_filter_values(): void {
		$areas = array();
		foreach ( $this->xpath->query( '//label[span="Filter schools by area"]/select/option' ) as $option ) {
			$areas[ $option->getAttribute( 'value' ) ] = trim( $option->textContent );
		}

		self::assertSame(
			array(
				'all'          => 'All areas',
				'aljezur'      => 'Aljezur',
				'carrapateira' => 'Carrapateira',
				'lagos'        => 'Lagos',
				'portimao'     => 'Portimão',
				'raposeira'    => 'Raposeira',
				'sagres'       => 'Sagres',
			),
			$areas
		);
	}
}
