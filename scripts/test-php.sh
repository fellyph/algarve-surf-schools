#!/bin/sh
set -eu

bundle=.playground-phpunit/algarve-surf-schools.zip
python3 scripts/build.py --test-runtime --output "$bundle"

exec wp-playground-cli php \
  --php=8.3 \
  --blueprint="$bundle" \
  --mount-dir tests/php /directory-tests \
  --mount-dir vendor /vendor \
  -- \
  /vendor/bin/phpunit --no-configuration --do-not-cache-result \
  --bootstrap /directory-tests/bootstrap.php /directory-tests
