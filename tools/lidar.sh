#!/bin/zsh
# One LIDAR tile at a time, long gaps, long back-off when refused.
B=https://environment.data.gov.uk/spatialdata
g(){ [ -f $7 ] && file $7 | grep -q TIFF && return; for i in 1 2 3 4 5 6 7 8; do curl -s -m 200 "$B/$1/wcs?service=WCS&version=2.0.1&request=GetCoverage&CoverageId=$2&format=image/tiff&subset=E($3,$4)&subset=N($5,$6)$8" -o $7; if file $7 | grep -q TIFF; then echo "ok $7"; sleep 40; return; fi; echo "refused $7"; sleep 300; done; }
DTM=13787b9a-26a4-4775-8523-806d13af58fc__Lidar_Composite_Elevation_DTM_1m; FZ=df4e3ec3-315e-48aa-aaaf-b5ae74d7b2bb__Lidar_Composite_Elevation_FZ_DSM_1m; LZ=9ba4d5ac-d596-445a-9056-dae3ddec0178__Lidar_Composite_Elevation_LZ_DSM_1m
D=lidar-composite-digital-terrain-model-dtm-1m; S=lidar-composite-digital-surface-model-first-return-dsm-1m; L=lidar-composite-digital-surface-model-last-return-dsm-1m
sleep 300
g $D $DTM 488800 490200 282300 283700 dtm.tif
g $S $FZ 488800 490200 282300 283700 fz.tif
g $L $LZ 488800 490200 282300 283700 lz.tif
g $D $DTM 484500 494500 278000 288000 far.tif "&scalefactor=0.08"
