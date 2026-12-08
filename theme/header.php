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
<a class="skip" href="#main">Skip to content</a>
<header class="masthead" id="top"><div class="shell mast-inner">
<a class="brand" href="<?php echo esc_url( home_url( '/' ) ); ?>" aria-label="Algarve Surf Schools home">
<span class="brand-icon" aria-hidden="true"><i></i><b></b></span>
<span class="wordmark">Algarve<span>Surf Schools</span></span></a>
<nav aria-label="Main navigation"><a href="#schools">School directory</a><a href="#levels">Surf levels</a></nav>
<a href="#schools" class="head-book">Book a class <span aria-hidden="true">↓</span></a></div></header>
