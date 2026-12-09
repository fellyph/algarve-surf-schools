<?php
/**
 * Newsletter signup, email confirmation, and subscriber management.
 */

function algarve_newsletter_field( $fields, $name ) {
	return isset( $fields[ $name ] ) && is_string( $fields[ $name ] ) ? wp_unslash( $fields[ $name ] ) : '';
}

function algarve_newsletter_valid_token( $token ) {
	return 1 === preg_match( '/\A[a-f0-9]{64}\z/', $token );
}

function algarve_newsletter_url( $state, $token = '' ) {
	$args = array( 'newsletter' => $state );
	if ( $token ) {
		$args['key'] = $token;
	}

	return add_query_arg( $args, home_url( '/' ) ) . '#newsletter';
}

add_action( 'template_redirect', function () {
	if ( is_front_page() && isset( $_GET['newsletter'] ) ) {
		nocache_headers();
		header( 'Referrer-Policy: no-referrer' );
	}
} );

function algarve_newsletter_table() {
	global $wpdb;

	$table = $wpdb->prefix . 'algarve_newsletter';
	if ( ! get_option( 'algarve_newsletter_schema' ) ) {
		require_once ABSPATH . 'wp-admin/includes/upgrade.php';
		$collation = $wpdb->get_charset_collate();
		dbDelta( "CREATE TABLE $table (
			email_key char(64) NOT NULL,
			email varchar(254) NOT NULL,
			token_hash char(64) NOT NULL,
			sent_at bigint unsigned NOT NULL,
			confirmed_at bigint unsigned NOT NULL DEFAULT 0,
			PRIMARY KEY  (email_key),
			UNIQUE KEY token_hash (token_hash),
			KEY confirmed_at (confirmed_at)
		) $collation;" );

		$exists = $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $wpdb->esc_like( $table ) ) );
		if ( $table === $exists ) {
			add_option( 'algarve_newsletter_schema', '1' );
		}
	}

	return $table;
}

function algarve_newsletter_signup( $email ) {
	global $wpdb;

	$email = strtolower( trim( $email ) );
	if ( strlen( $email ) > 254 || ! is_email( $email ) ) {
		return 'invalid';
	}

	$table      = algarve_newsletter_table();
	$email_key  = hash( 'sha256', $email );
	$token      = bin2hex( random_bytes( 32 ) );
	$token_hash = hash( 'sha256', $token );
	$now        = time();

	// Reserve one send per address. The primary key also protects simultaneous signups.
	$wpdb->query( $wpdb->prepare( "DELETE FROM $table WHERE confirmed_at = 0 AND sent_at < %d", $now - 2 * DAY_IN_SECONDS ) );
	$claimed = $wpdb->query( $wpdb->prepare(
		"INSERT IGNORE INTO $table (email_key, email, token_hash, sent_at) VALUES (%s, %s, %s, %d)",
		$email_key, $email, $token_hash, $now
	) );
	if ( 0 === $claimed ) {
		$claimed = $wpdb->query( $wpdb->prepare(
			"UPDATE $table SET token_hash = %s, sent_at = %d WHERE email_key = %s AND confirmed_at = 0 AND sent_at <= %d",
			$token_hash, $now, $email_key, $now - 15 * MINUTE_IN_SECONDS
		) );
	}
	if ( 0 === $claimed ) {
		return 'check-email';
	}
	if ( false === $claimed ) {
		return 'error';
	}

	$switched_locale = switch_to_locale( get_locale() );
	$subject = __( 'Confirm your Algarve Surf Schools newsletter subscription', 'algarve-surf-schools' );
	$body    = sprintf(
		/* translators: %1$s: confirmation URL. %2$s: unsubscribe URL. */
		__( "Confirm your subscription to get surf updates from Algarve Surf Schools. This confirmation link expires in 48 hours.\n\n%1\$s\n\nYou can ignore this email if you didn’t sign up. To cancel your request or unsubscribe later, use this link:\n\n%2\$s", 'algarve-surf-schools' ),
		algarve_newsletter_url( 'confirm', $token ),
		algarve_newsletter_url( 'unsubscribe', $token )
	);
	$sent = wp_mail( $email, $subject, $body );
	if ( $switched_locale ) {
		restore_previous_locale();
	}
	if ( $sent ) {
		return 'check-email';
	}

	// Release the reservation after a transport failure so the visitor can retry.
	$wpdb->delete( $table, array( 'token_hash' => $token_hash, 'confirmed_at' => 0 ), array( '%s', '%d' ) );
	return 'error';
}

function algarve_newsletter_change_subscription( $operation, $token ) {
	global $wpdb;

	if ( ! algarve_newsletter_valid_token( $token ) ) {
		return 'expired';
	}

	$table = algarve_newsletter_table();
	$hash  = hash( 'sha256', $token );
	if ( 'unsubscribe' === $operation ) {
		$removed = $wpdb->delete( $table, array( 'token_hash' => $hash ), array( '%s' ) );
		return false === $removed ? 'error' : 'unsubscribed';
	}

	$now = time();
	$confirmed = $wpdb->query( $wpdb->prepare(
		"UPDATE $table SET confirmed_at = %d WHERE token_hash = %s AND confirmed_at = 0 AND sent_at >= %d",
		$now, $hash, $now - 2 * DAY_IN_SECONDS
	) );
	if ( false === $confirmed ) {
		return 'error';
	}

	$active = $confirmed || $wpdb->get_var( $wpdb->prepare(
		"SELECT confirmed_at FROM $table WHERE token_hash = %s",
		$hash
	) );
	return $active ? 'confirmed' : 'expired';
}

function algarve_newsletter_handle_form() {
	$status = 'error';
	if ( wp_verify_nonce( algarve_newsletter_field( $_POST, 'newsletter_nonce' ), 'algarve_newsletter' ) ) {
		$operation = algarve_newsletter_field( $_POST, 'operation' );
		$status = in_array( $operation, array( 'confirm', 'unsubscribe' ), true )
			? algarve_newsletter_change_subscription( $operation, algarve_newsletter_field( $_POST, 'key' ) )
			: algarve_newsletter_signup( algarve_newsletter_field( $_POST, 'email' ) );
	}

	wp_safe_redirect( algarve_newsletter_url( $status ), 303 );
	exit;
}
add_action( 'admin_post_algarve_newsletter', 'algarve_newsletter_handle_form' );
add_action( 'admin_post_nopriv_algarve_newsletter', 'algarve_newsletter_handle_form' );

add_action( 'admin_menu', function () {
	$title = __( 'Newsletter subscribers', 'algarve-surf-schools' );
	add_management_page( $title, $title, 'manage_options', 'algarve-newsletter', 'algarve_newsletter_admin_page' );
} );

function algarve_newsletter_admin_page() {
	global $wpdb;

	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}

	$table      = algarve_newsletter_table();
	$page       = max( 1, (int) algarve_newsletter_field( $_GET, 'paged' ) );
	$page_size  = 50;
	$total      = (int) $wpdb->get_var( "SELECT COUNT(*) FROM $table WHERE confirmed_at > 0" );
	$pages      = max( 1, (int) ceil( $total / $page_size ) );
	$page       = min( $page, $pages );
	$subscribers = $wpdb->get_results( $wpdb->prepare(
		"SELECT email, confirmed_at FROM $table WHERE confirmed_at > 0 ORDER BY confirmed_at DESC, email_key LIMIT %d OFFSET %d",
		$page_size, ( $page - 1 ) * $page_size
	) );
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'Newsletter subscribers', 'algarve-surf-schools' ); ?></h1>
		<?php if ( $subscribers ) : ?>
			<table class="widefat striped">
				<thead><tr>
					<th scope="col"><?php esc_html_e( 'Email address', 'algarve-surf-schools' ); ?></th>
					<th scope="col"><?php esc_html_e( 'Confirmed on', 'algarve-surf-schools' ); ?></th>
				</tr></thead>
				<tbody>
					<?php foreach ( $subscribers as $subscriber ) : ?>
						<tr>
							<td><?php echo esc_html( $subscriber->email ); ?></td>
							<td><?php echo esc_html( wp_date( get_option( 'date_format' ), (int) $subscriber->confirmed_at ) ); ?></td>
						</tr>
					<?php endforeach; ?>
				</tbody>
			</table>
			<p><?php echo wp_kses_post( paginate_links( array( 'current' => $page, 'total' => $pages ) ) ); ?></p>
		<?php else : ?>
			<p><?php esc_html_e( 'No confirmed subscribers yet.', 'algarve-surf-schools' ); ?></p>
		<?php endif; ?>
	</div>
	<?php
}
