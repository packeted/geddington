#!/bin/zsh
# Ground survey round Boughton House: one tile at a time, long gaps, long back-off when refused.
B=https://environment.data.gov.uk/spatialdata; cd ${0:A:h}/../data/raw/boughton
g(){ [ -f $3 ] && file $3 | grep -q TIFF && return; for i in 1 2 3 4 5 6; do curl -s -m 200 --max-filesize 45000000 "$B/$1/wcs?service=WCS&version=2.0.1&request=GetCoverage&CoverageId=$2&format=image/tiff&subset=E(489200,490900)&subset=N(280600,282320)" -o $3; if file $3 | grep -q TIFF; then echo "ok $3 $(stat -f %z $3)"; sleep 40; return; fi; echo "refused $3: $(head -c 200 $3)"; sleep 240; done; }
g lidar-composite-digital-terrain-model-dtm-1m 13787b9a-26a4-4775-8523-806d13af58fc__Lidar_Composite_Elevation_DTM_1m dtm.tif
g lidar-composite-digital-surface-model-first-return-dsm-1m df4e3ec3-315e-48aa-aaaf-b5ae74d7b2bb__Lidar_Composite_Elevation_FZ_DSM_1m fz.tif
g lidar-composite-digital-surface-model-last-return-dsm-1m 9ba4d5ac-d596-445a-9056-dae3ddec0178__Lidar_Composite_Elevation_LZ_DSM_1m lz.tif
