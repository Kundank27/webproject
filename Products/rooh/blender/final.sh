# Ek time par ek hi render chalao (GPU 4 GB). BPY = woh Python jisme bpy install hai.
mkdir -p r; BPY="${BPY:-python}"; B="$BPY -W ignore"
for k in 0 1 2 3 4 5; do $B palace.py 2560x1440 56 g_ back-$k mid-$k; done
$B court.py 2560 48 b_ court courtp
$B studio.py 2560x1440 56 b_ d-plate d-dome d-foot
$B studio.py 1x1 48 b_ turn 1 $(seq -s, 0 29) 0,1,2,3,4,5      # bottle, plate on the front and the back
for j in door doorp hall hallp; do $B mahal.py 3840 32 b_ $j; done # last page
for k in 0 1 2 3 4 5; do $B cards.py 3840 32 b_ $k; done           # 4K collection pictures
python packp.py r ../img b_
python pack3.py stills r ../img b_
python pack3.py mahal r ../img b_
python pack3.py cards r ../img b_
$B pack3.py bottle r ../img b_
