// Independently authored color roles, informed by the reference's separate
// environment/vegetation/water/object palettes. Not recovered tile assignments.
export const COLOR_VERSION='material-colors-1';
const WOOD={ink:'#542b31',dark:'#8e432b',mid:'#c97635',light:'#ffc874'};
const METAL={ink:'#283754',dark:'#4b6384',mid:'#8aaec5',light:'#def2ed'};
const CLAY={ink:'#683044',dark:'#ab4650',mid:'#dd7855',light:'#ffd193'};
function scheme(wall,ground,leaves,water,path){
 return {ink:wall[0],dark:wall[1],mid:wall[2],light:wall[3],floor:ground[0],fleck:ground[1],floorLight:ground[2],floorDark:ground[3],foliage:{ink:leaves[0],dark:leaves[1],mid:leaves[2],light:leaves[3]},water:water[0],waterDark:water[1],shine:water[2],waterLight:water[3],path:{dark:path[0],mid:path[1],light:path[2]},wood:WOOD,metal:METAL,clay:CLAY};
}
export const PALETTES={
 garden:scheme(['#44303b','#895538','#ca8c4c','#ffda8b'],['#c4e58a','#a2c66d','#e4f4b2','#739b53'],['#183d32','#236c40','#3b9e4b','#b6e877'],['#377fc9','#285294','#8bdbed','#e1f5e4'],['#c09b5b','#e6c886','#fff0b2']),
 stone:scheme(['#29334f','#505e87','#8c9fbe','#deebf0'],['#f1d5a0','#d1b785','#ffe9ba','#b28b62'],['#193f3a','#246b51','#42985c','#b7db79'],['#337dc6','#2c4f8d','#8edce8','#e5f5ed'],['#b47949','#d9a967','#ffe1a0']),
 root:scheme(['#203c44','#32686b','#61a394','#bee5bc'],['#e4c28f','#c2a271','#f6dfad','#9e7859'],['#153b36','#1c694b','#32a05b','#a3df73'],['#278fa6','#275279','#88dfd6','#e1f8df'],['#a58154','#c9a475','#f3d59d']),
 water:scheme(['#273454','#405c98','#799fcd','#cbebf3'],['#c9e8dc','#a7ccc3','#e8f6df','#79a5a6'],['#193e43','#216c60','#42a575','#b3e696'],['#337ed0','#294e9c','#8cdff1','#ecfbf1'],['#b49a70','#ddc997','#fff0bd']),
 bell:scheme(['#3e294e','#70468f','#ab7dbd','#efd2ec'],['#edcedd','#d2adca','#ffe4e8','#ab80a3'],['#203d3d','#307251','#58a75f','#d0e79c'],['#4c82ce','#3a5099','#a2dcf0','#f1f4ef'],['#8f3159','#c45482','#ffadc4'])
};
export function paletteRows(p){return [
 ['Ground',[p.floorDark,p.fleck,p.floor,p.floorLight]],
 ['Masonry',[p.ink,p.dark,p.mid,p.light]],
 ['Leaves',[p.foliage.ink,p.foliage.dark,p.foliage.mid,p.foliage.light]],
 ['Water',[p.waterDark,p.water,p.shine,p.waterLight]],
 ['Wood',[p.wood.ink,p.wood.dark,p.wood.mid,p.wood.light]],
 ['Path',[p.path.dark,p.path.mid,p.path.light]]
];}
