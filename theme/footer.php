<?php
if ( is_front_page() ) {
	get_template_part( 'newsletter-form' );
}
?>
<footer class="site-footer"><div class="shell">
<div class="footer-row"><a href="#top" class="foot-brand"><?php esc_html_e( 'Algarve Surf Schools', 'algarve-surf-schools' ); ?></a><a href="#top"><?php esc_html_e( 'Back to top', 'algarve-surf-schools' ); ?> <span aria-hidden="true">↑</span></a></div>
<details class="credits"><summary><?php esc_html_e( 'Photography credits', 'algarve-surf-schools' ); ?></summary><p><?php
	printf(
		/* translators: Links to photos by %1$s: Bernd Dittrich, %2$s: Bernd Dittrich (Sagres), %3$s: Tino Rischawy, %4$s: Cassia Tofano, %5$s: Pier, %6$s: Daniel J. Schwarz, %7$s: Tanya Chuvpylova. */
		esc_html__( 'Algarve photographs on Unsplash by %1$s (%2$s), %3$s, %4$s, %5$s, %6$s and %7$s.', 'algarve-surf-schools' ),
		'<a href="https://unsplash.com/photos/zI8cpcbJLzE">Bernd Dittrich</a>',
		'<a href="https://unsplash.com/photos/XAsuahHjSrw">' . esc_html_x( 'Sagres', 'Algarve place name', 'algarve-surf-schools' ) . '</a>',
		'<a href="https://unsplash.com/photos/lPAvYBLs32k">Tino Rischawy</a>',
		'<a href="https://unsplash.com/photos/9hjwGdISzW8">Cassia Tofano</a>',
		'<a href="https://unsplash.com/photos/oQDlowyoTOM">Pier</a>',
		'<a href="https://unsplash.com/photos/LU8l2yiJTx8">Daniel J. Schwarz</a>',
		'<a href="https://unsplash.com/photos/aBSx1jGyyVU">Tanya Chuvpylova</a>'
	);
?></p></details>
</div></footer>
<?php wp_footer(); ?>
</body></html>
