<?php
$newsletter_state = algarve_newsletter_field( $_GET, 'newsletter' );
$newsletter_token = algarve_newsletter_field( $_GET, 'key' );
$newsletter_action = '';
if ( algarve_newsletter_valid_token( $newsletter_token ) && in_array( $newsletter_state, array( 'confirm', 'unsubscribe' ), true ) ) {
	$newsletter_action = $newsletter_state;
}

$newsletter_messages = array(
	'check-email'  => __( 'Check your inbox for a confirmation link.', 'algarve-surf-schools' ),
	'confirmed'    => __( 'You’re subscribed to the Algarve Surf Schools newsletter.', 'algarve-surf-schools' ),
	'unsubscribed' => __( 'You’ve been unsubscribed.', 'algarve-surf-schools' ),
	'invalid'      => __( 'Enter a valid email address.', 'algarve-surf-schools' ),
	'expired'      => __( 'This link is invalid or has expired. Enter your email to request a new link.', 'algarve-surf-schools' ),
	'error'        => __( 'We couldn’t complete your request. Please try again.', 'algarve-surf-schools' ),
);
?>
<section class="newsletter" id="newsletter" aria-labelledby="newsletter-title" tabindex="-1">
	<div class="shell newsletter-inner">
		<div class="newsletter-copy">
			<h2 id="newsletter-title"><?php esc_html_e( 'Algarve surf updates', 'algarve-surf-schools' ); ?></h2>
			<p><?php esc_html_e( 'Get new surf-school listings and tips for planning your next surf trip.', 'algarve-surf-schools' ); ?></p>
		</div>
		<form class="newsletter-form" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" method="post">
			<?php if ( isset( $newsletter_messages[ $newsletter_state ] ) ) : ?>
				<p class="newsletter-message" role="status"><?php echo esc_html( $newsletter_messages[ $newsletter_state ] ); ?></p>
			<?php endif; ?>
			<input type="hidden" name="action" value="algarve_newsletter">
			<?php wp_nonce_field( 'algarve_newsletter', 'newsletter_nonce', false ); ?>
			<?php if ( $newsletter_action ) : ?>
				<input type="hidden" name="operation" value="<?php echo esc_attr( $newsletter_action ); ?>">
				<input type="hidden" name="key" value="<?php echo esc_attr( $newsletter_token ); ?>">
				<button type="submit">
					<?php
					if ( 'confirm' === $newsletter_action ) {
						esc_html_e( 'Confirm subscription', 'algarve-surf-schools' );
					} else {
						esc_html_e( 'Unsubscribe', 'algarve-surf-schools' );
					}
					?>
				</button>
			<?php else : ?>
				<label for="newsletter-email"><?php esc_html_e( 'Email address', 'algarve-surf-schools' ); ?></label>
				<div class="newsletter-fields">
					<input type="email" name="email" id="newsletter-email" required maxlength="254" autocomplete="email" aria-describedby="newsletter-note">
					<button type="submit"><?php esc_html_e( 'Subscribe', 'algarve-surf-schools' ); ?></button>
				</div>
				<p class="newsletter-note" id="newsletter-note"><?php esc_html_e( 'Confirm by email. Unsubscribe at any time.', 'algarve-surf-schools' ); ?></p>
			<?php endif; ?>
		</form>
	</div>
</section>
