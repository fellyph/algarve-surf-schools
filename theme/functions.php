<?php
require_once __DIR__ . '/newsletter.php';

add_action( 'after_setup_theme', function () {
	load_theme_textdomain( 'algarve-surf-schools', get_theme_file_path( 'languages' ) );
	add_theme_support( 'title-tag' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'editor-styles' );
	add_editor_style( 'editor.css' );
} );
add_action( 'wp_enqueue_scripts', function () {
	wp_enqueue_style( 'algarve-surf', get_stylesheet_uri(), array(), '1.1' );
	wp_enqueue_script( 'algarve-directory-rules', get_theme_file_uri( 'directory-rules.js' ), array(), '1.2', true );
	wp_enqueue_script( 'algarve-directory', get_theme_file_uri( 'directory.js' ), array( 'algarve-directory-rules', 'wp-i18n' ), '1.3', true );
	wp_set_script_translations( 'algarve-directory', 'algarve-surf-schools', get_theme_file_path( 'languages' ) );
} );
add_shortcode( 'algarve_surf_filters', function () {
	ob_start();
	get_template_part( 'filters' );
	return ob_get_clean();
} );
