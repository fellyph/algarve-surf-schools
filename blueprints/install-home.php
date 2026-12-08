<?php
require '/wordpress/wp-load.php';

$html = file_get_contents( '/tmp/algarve-surf-home.html' );
if ( false === $html ) {
	throw new RuntimeException( 'Could not read the directory homepage.' );
}

$content = str_replace( '{{ASSETS}}', esc_url( get_theme_file_uri( 'assets' ) ), $html );
$page    = get_page_by_path( 'surf-directory' );
$id      = wp_insert_post(
	wp_slash(
		array(
			'ID'           => $page ? $page->ID : 0,
			'post_type'    => 'page',
			'post_title'   => get_option( 'blogname' ),
			'post_name'    => 'surf-directory',
			'post_status'  => 'publish',
			'post_content' => $content,
		)
	),
	true
);

if ( is_wp_error( $id ) ) {
	throw new RuntimeException( $id->get_error_message() );
}

update_option( 'show_on_front', 'page' );
update_option( 'page_on_front', $id );
