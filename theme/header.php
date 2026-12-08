<!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="<?php echo esc_attr( get_bloginfo( 'description' ) ); ?>">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip" href="#main"><?php esc_html_e( 'Skip to content', 'algarve-surf-schools' ); ?></a>
<header class="masthead" id="top"><div class="shell mast-inner">
<a class="brand" href="<?php echo esc_url( home_url( '/' ) ); ?>" aria-label="<?php esc_attr_e( 'Algarve Surf Schools home', 'algarve-surf-schools' ); ?>">
<span class="brand-icon" aria-hidden="true"><i></i><b></b></span>
<span class="wordmark"><?php
	/* translators: %1$s and %2$s wrap the smaller line of the wordmark. */
	printf( esc_html__( 'Algarve %1$sSurf Schools%2$s', 'algarve-surf-schools' ), '<span>', '</span>' );
?></span></a>
<nav aria-label="<?php esc_attr_e( 'Main navigation', 'algarve-surf-schools' ); ?>"><a href="#schools"><?php esc_html_e( 'School directory', 'algarve-surf-schools' ); ?></a><a href="#levels"><?php esc_html_e( 'Surf levels', 'algarve-surf-schools' ); ?></a></nav>
<a href="#schools" class="head-book"><?php esc_html_e( 'Book a class', 'algarve-surf-schools' ); ?> <span aria-hidden="true">↓</span></a></div></header>
