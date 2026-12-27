import json,urllib.request,concurrent.futures as cf
UA={'User-Agent':'village-model/1.0'}
T2='''rustic_stone_wall_02 castle_wall_varriation white_sandstone_bricks_03 white_sandstone_blocks_02 sandstone_blocks_05 sandstone_blocks_08 rustic_stone_wall large_sandstone_blocks_01 castle_wall_slates thatch_roof_angled reed_roof_03 reed_roof_04 roof_slates_02 roof_slates_03 roof_09 roof_07 leafy_grass grass_path_2 brown_mud_02 brown_mud_03 brown_mud_leaves_01 forest_leaves_02 asphalt_02 cobblestone_floor_08 cobblestone_floor_04 stony_dirt_path rough_wood weathered_planks'''.split()
T1='''sandstone_blocks_04 clay_plaster white_rough_plaster beige_wall_001 mixed_brick_wall red_brick_03 church_bricks_02 grey_roof_tiles_02 clay_roof_tiles_03 medieval_wood dark_wooden_planks grass_path_3 sparse_grass withered_grass muddy_tracks winter_leaves farm_soil farm_furrows gravel_floor_02 asphalt_04 clean_asphalt mossy_cobblestone stone_pavers ganges_river_pebbles clean_pebbles slate_floor_02 stone_floor rocks_ground_02 bark_willow_02 bark_brown_02 jolcham_oak_bark_01 rough_linen caban poly_wool_herringbone hessian_230 velour_velvet quatrefoil_jacquard_fabric brown_leather'''.split()
M='''wine_barrel_01 wooden_bucket_01 wooden_bucket_02 wicker_basket_01 wicker_basket_02 wooden_lantern_01 brass_candleholders nettle_plant shrub_01 shrub_04 fern_02 dandelion_01 celandine_01 weed_plant_02 grass_medium_01 grass_medium_02 grass_bermuda_01 tree_small_02 island_tree_02 jacaranda_tree fir_tree_01 dry_branches_medium_01 tree_stump_01 street_lamp_02 wooden_picnic_table painted_wooden_bench moss_01 rock_moss_set_01 large_castle_door outdoor_table_chair_set_01 WoodenTable_02 wooden_table_02 folding_wooden_stool wooden_crate_01 treasure_chest'''.split()
H='overcast_soil_puresky snow_field_2_puresky kloppenheim_01_puresky qwantani_dusk_2_puresky qwantani_moonrise_puresky belfast_sunset_puresky kloppenheim_06_puresky kloofendal_48d_partly_cloudy_puresky sunflowers_puresky'.split()
AV='''Female_Adult_01 Female_Adult_02 Female_Adult_04 Female_Adult_05 Female_Adult_07 Female_Adult_08 Female_Adult_09 Female_Adult_11 Female_Adult_15 Female_Adult_17 Male_Adult_02 Male_Adult_03 Male_Adult_04 Male_Adult_05 Male_Adult_06 Male_Adult_07 Male_Adult_08 Male_Adult_10 Male_Adult_12 Male_Adult_13 Male_Adult_14 Male_Adult_16 Male_Adult_20 Female_Child_01 Female_Child_02 Male_Child_01 Male_Child_02 Fire_Male_01 Fire_Male_05 Fire_Male_07 Gardener_Male_01'''.split()
AN='Horse_Brown_Saddle_01 Horse_LightBrown_Saddle_01 Horse_Brown_01 Dog_Beagle_01 Dog_GermanShepard_01 Sheep_White_01 Pig_Pink_01 Cow_Brown_01 Bird_Goose_White_01 Bird_Chicken_Brown_01 Bird_Duck_Male_01 Bird_Duck_Female_01'.split()
CL='''m_walk_neutral_01 m_walk_neutral_02 m_walk_slow_01 m_walk_slow_02 m_walk_stroll_01 f_walk_neutral_01 f_walk_neutral_02 f_walk_slow_01 f_walk_stroll_01 m_run_neutral_01 f_run_neutral_01 m_idle_neutral_01 m_idle_neutral_02 m_idle_neutral_03 m_idle_breathe_01 m_idle_look_around_01 m_idle_shake_leg_01 f_idle_neutral_01 f_idle_neutral_02 f_idle_neutral_03 f_idle_breathe_01 f_idle_look_around_01 m_claphands_01 f_claphands_01 m_cheer_01 m_cheer_03 f_cheer_01 f_cheer_03 m_gestic_talk_neutral_01 m_gestic_talk_relaxed_01 f_gestic_talk_neutral_01 f_gestic_talk_relaxed_01 m_gestic_listen_neutral_01 f_gestic_listen_neutral_01 m_gestic_listen_sad_01 f_gestic_listen_sad_01 m_gestic_laugh_low f_gestic_laugh_low m_drink_idle f_drink_idle m_take_picture f_take_picture m_wave_01 f_wave_01 m_crouch_idle f_sit_chair_idle_neutral_01 m_sit_chair_idle_neutral_01 m_work_mid m_dancing_neutral'''.split()
def files(n): return json.load(urllib.request.urlopen(urllib.request.Request('https://api.polyhaven.com/files/'+n,headers=UA),timeout=60))
out=[]
def tex(n,r):
  f=files(n);L=[]
  for k,ks in(('diff',['Diffuse']),('nor',['nor_gl']),('arm',['arm']),('disp',['Displacement'])):
    if k=='disp' and r=='1k': continue
    for q in ks:
      if q in f and r in f[q]:
        x=f[q][r].get('jpg') or f[q][r].get('png'); L.append(('Poly Haven texture','CC0',x['url'],x['size'],f'tex/{n}_{k}.'+x['url'].split('.')[-1]))
    
  return L
def mod(n):
  f=files(n)['gltf']['1k']['gltf'];L=[('Poly Haven model','CC0',f['url'],f['size'],f'models/{n}/{n}.gltf')]
  for p,x in f['include'].items(): L.append(('Poly Haven model','CC0',x['url'],x['size'],f'models/{n}/{p}'))
  return L
def hdr(n): x=files(n)['hdri']['4k']['hdr'];return [('Poly Haven sky','CC0',x['url'],x['size'],f'hdri/{n}.hdr')]
with cf.ThreadPoolExecutor(8) as ex:
  J=[ex.submit(tex,n,'2k') for n in T2]+[ex.submit(tex,n,'1k') for n in T1]+[ex.submit(mod,n) for n in M]+[ex.submit(hdr,n) for n in H]
  for j in J:
    try: out+=j.result()
    except Exception as e: print('ERR',e)
rb=json.load(open('work/rb.json'))['tree'];R='https://media.githubusercontent.com/media/microsoft/Microsoft-Rocketbox/master/';
for x in rb:
  p=x['path'];s=p.split('/')
  if x['type']!='blob' or not p.startswith('Assets/'): continue
  b=s[-1]
  if s[1]=='Avatars' and s[3] in AV and ('_color' in b or '_normal' in b or (b==s[3]+'.fbx')): out.append(('Rocketbox person','MIT','rb:'+p,x['size'],'rb/'+'/'.join(s[3:])))
  if s[1]=='Animals' and s[2] in AN and ('_color' in b.lower() or '_normal' in b.lower() or b.endswith('.fbx')): out.append(('Rocketbox animal','MIT','rb:'+p,x['size'],'rb/'+'/'.join(s[2:])))
  if s[1]=='Animations' and b.replace('.max.fbx','') in CL: out.append(('Rocketbox motion','MIT','rb:'+p,x['size'],'rb/anim/'+s[2]+'/'+b))
json.dump(out,open('work/manifest.json','w'),indent=0)
import collections
c=collections.OrderedDict()
for k,l,u,s,o in out: c.setdefault((k,l),[0,0]);c[(k,l)][0]+=1;c[(k,l)][1]+=s
for k,v in c.items(): print(k,v[0],'files',round(v[1]/1e6),'MB')
print('total',round(sum(x[3] for x in out)/1e6),'MB')
for k in ('Rocketbox animal',): print([ (o[4],round(o[3]/1e6,1)) for o in out if o[0]==k][:8])
