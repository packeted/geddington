#!/bin/zsh
# snap.sh name url json w h : one photo session in its own browser profile
cd ${0:A:h}/.. && node tools/shot.mjs work/prof_$1 "$2" shots $3 ${4:-1600} ${5:-900} | grep -vE "favicon|^shot|^= 1$" | grep -E "ERROR:|^>|ready|log:|^= |rror" | grep -vE "VALIDATE|\\{\"frame" | sort -u | head -${LINES_MAX:-14} | cut -c1-420 | sed "s/^/$1: /"
