#!/bin/sh
# Start command of the image (Dockerfile): downloads Satoshi when its files are missing, then
# starts the server whether the download succeeded or not.
#
# The licence of Satoshi lets a site host its files and forbids to redistribute them, so they
# cannot be in a public image. Without them the headings are shown in the text typeface.
set -u

for file in Satoshi-Variable.woff2 Satoshi-VariableItalic.woff2; do
  if [ ! -s "$SATOSHI_DIR/$file" ]; then
    if ! node scripts/fetch-fonts.ts "$SATOSHI_DIR"; then
      echo "Satoshi could not be downloaded: the headings are shown in Open Sans until a start downloads it." >&2
    fi
    break
  fi
done

# exec: the server must receive the stop signal of the container to end its requests.
exec node build
