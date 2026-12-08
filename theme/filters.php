<div class="filter-tools" hidden>
	<div class="level-filters" role="group" aria-label="<?php esc_attr_e( 'Filter schools by surf level', 'algarve-surf-schools' ); ?>">
		<?php
		$levels = array(
			'all'          => __( 'All levels', 'algarve-surf-schools' ),
			'beginner'     => __( 'Beginner', 'algarve-surf-schools' ),
			'intermediate' => __( 'Intermediate', 'algarve-surf-schools' ),
			'advanced'     => __( 'Advanced', 'algarve-surf-schools' ),
		);
		foreach ( $levels as $value => $label ) :
		?>
			<button type="button" data-level="<?php echo esc_attr( $value ); ?>" aria-pressed="<?php echo 'all' === $value ? 'true' : 'false'; ?>"><?php echo esc_html( $label ); ?></button>
		<?php endforeach; ?>
	</div>
	<div class="filter-side">
		<span class="result-count" role="status" aria-live="polite"
			data-singular="<?php esc_attr_e( '%d school', 'algarve-surf-schools' ); ?>"
			data-plural="<?php esc_attr_e( '%d schools', 'algarve-surf-schools' ); ?>"></span>
		<label class="area-select"><span class="sr-only"><?php esc_html_e( 'Filter schools by area', 'algarve-surf-schools' ); ?></span>
			<select><option value="all"><?php esc_html_e( 'All areas', 'algarve-surf-schools' ); ?></option>
				<?php foreach ( array( 'Aljezur', 'Carrapateira', 'Lagos', 'Portimão', 'Raposeira', 'Sagres' ) as $area ) : ?>
					<option value="<?php echo esc_attr( sanitize_title( $area ) ); ?>"><?php echo esc_html( $area ); ?></option>
				<?php endforeach; ?>
			</select>
		</label>
	</div>
</div>
