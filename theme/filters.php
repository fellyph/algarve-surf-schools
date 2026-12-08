<div class="filter-tools" hidden>
	<div class="level-filters" role="group" aria-label="Filter schools by surf level">
		<?php foreach ( array( 'all' => 'All levels', 'beginner' => 'Beginner', 'intermediate' => 'Intermediate', 'advanced' => 'Advanced' ) as $value => $label ) : ?>
			<button type="button" data-level="<?php echo esc_attr( $value ); ?>" aria-pressed="<?php echo 'all' === $value ? 'true' : 'false'; ?>"><?php echo esc_html( $label ); ?></button>
		<?php endforeach; ?>
	</div>
	<div class="filter-side">
		<span class="result-count" role="status" aria-live="polite"></span>
		<label class="area-select"><span class="sr-only">Filter schools by area</span>
			<select><option value="all">All areas</option>
				<?php foreach ( array( 'Aljezur', 'Carrapateira', 'Lagos', 'Portimão', 'Raposeira', 'Sagres' ) as $area ) : ?>
					<option value="<?php echo esc_attr( sanitize_title( $area ) ); ?>"><?php echo esc_html( $area ); ?></option>
				<?php endforeach; ?>
			</select>
		</label>
	</div>
</div>
