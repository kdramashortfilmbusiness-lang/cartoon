#!/bin/sh
# usage (from code/): sh tools/still.sh <video-folder> <frame> [chrome-headless-shell path]
# Software WebGL (swangle) renders without a GPU.
VIDEO="$1" REMOTION_LOOK=full npx remotion still src/index.ts Preview "out/$1_$2.png" --frame="$2" --gl=swangle ${3:+--browser-executable="$3"}
