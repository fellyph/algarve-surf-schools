<?php
use PHPUnit\Framework\TestCase;

final class NewsletterTest extends TestCase {

	public function test_a_repeat_signup_sends_one_email_and_requires_confirmation(): void {
		global $wpdb;

		$mail = array();
		$capture = static function ( $result, $message ) use ( &$mail ) {
			$mail[] = $message;
			return true;
		};
		add_filter( 'pre_wp_mail', $capture, 10, 2 );

		$email = 'newsletter-test@example.test';
		$table = $wpdb->prefix . 'algarve_newsletter';
		$subscriber_status = static function () use ( $wpdb, $email, $table ) {
			return $wpdb->get_var( $wpdb->prepare( "SELECT confirmed_at FROM $table WHERE email = %s", $email ) );
		};

		try {
			self::assertSame( 'check-email', algarve_newsletter_signup( $email ) );
			self::assertSame( 'check-email', algarve_newsletter_signup( strtoupper( $email ) ) );
			self::assertCount( 1, $mail );
			self::assertSame( $email, $mail[0]['to'] );
			self::assertSame( 0, (int) $subscriber_status() );

			preg_match( '/newsletter=confirm&key=([a-f0-9]{64})/', $mail[0]['message'], $confirmation );
			self::assertNotEmpty( $confirmation[1] );
			self::assertSame( 'confirmed', algarve_newsletter_change_subscription( 'confirm', $confirmation[1] ) );
			self::assertGreaterThan( 0, (int) $subscriber_status() );

			preg_match( '/newsletter=unsubscribe&key=([a-f0-9]{64})/', $mail[0]['message'], $unsubscribe );
			self::assertNotEmpty( $unsubscribe[1] );
			self::assertSame( 'unsubscribed', algarve_newsletter_change_subscription( 'unsubscribe', $unsubscribe[1] ) );
			self::assertNull( $subscriber_status() );
		} finally {
			remove_filter( 'pre_wp_mail', $capture, 10 );
			$wpdb->delete( $table, array( 'email' => $email ) );
		}
	}
}
