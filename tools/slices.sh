#!/bin/bash
# slices.sh <png> <cols> <colwidth> <out.png> : tile a tall screenshot into side-by-side columns for review
f=$1; c=$2; cw=$3; out=$4; tmp=$(mktemp -d -t slices)
w=$(sips -g pixelWidth "$f" | awk '/Width/{print $2}'); h=$(sips -g pixelHeight "$f" | awk '/Height/{print $2}')
dfull=$(( h * cw / w )); dh=$(( (dfull + c - 1) / c ))
html=$tmp/t.html; echo "<body style='margin:0;display:flex;gap:6px;background:#888;align-items:flex-start'>" > $html
for i in $(seq 0 $((c-1))); do echo "<div style='width:${cw}px;height:${dh}px;overflow:hidden;background:#fff'><img src='file://$f' style='width:${cw}px;display:block;margin-top:-$((i*dh))px'></div>" >> $html; done
echo "</body>" >> $html
node "$(dirname "$0")/shot.mjs" "file://$html" "$out" $(( c*cw + (c-1)*6 )) viewport $dh >/dev/null && echo "$out"
