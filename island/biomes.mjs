// Environment families, not arbitrary numeric tile pools. Source rooms identify
// the native art/placement reference; every generated seed contains every entry.
const b=(name,source,family,rule)=>({name,source:'ow-00-'+source,family,rule});
export const BIOMES={
 turtle:b('Turtle Rock','00','highland','A rocky upper plateau, cave mouth and broad approach above the clouds.'),
 westMountain:b('Western Tal Tal Mountains','04','highland','Rock shelves and suspension bridges span connected chasms.'),
 summit:b('Mount Tamaranch','06','highland','A nested summit platform, long stair approach and an unmistakable egg landmark.'),
 eastMountain:b('Eastern Tal Tal Mountains','0e','highland','Narrow elevated routes lead to a stone tower and cave shortcuts.'),
 heights:b('Tal Tal Heights','20','foothill','Long cliff faces belong to terraces; stairs join their two elevations.'),
 waterfall:b('Waterfall & Manbo’s Pond','2b','waterfall','Water collects below an owned cliff face; a cave sits beside the pool.'),
 forest:b('Mysterious Woods','40','woodland','Complete canopy clusters surround branching, legible clearings.'),
 swamp:b('Goponga Swamp','22','swamp','Shallow water, grouped reeds and lily pads leave dry approaches and wading lanes.'),
 prairie:b('Koholint Prairie','54','grassland','Open grass and broad lush patches frame a pond and a few readable obstacles.'),
 wasteland:b('Tabahl Wasteland','56','wasteland','Dead trees and rocky soil gather in patches, with gaps between their silhouettes.'),
 graveyard:b('Cemetery','77','graveyard','Aligned graves have open fronts; a perimeter and connected walks organize the rows.'),
 rapids:b('Rapids Ride','2e','rapids','A continuous current channel has a launch bank, exit bank and places to escape the flow.'),
 village:b('Mabe Village','a1','settlement','Buildings face a connected street; yards keep walking and conversation space.'),
 ukuku:b('Ukuku Prairie','95','grassland','Grassland routes link settlements, caves and isolated landmark clearings.'),
 field:b('Pothole Field','c6','field','A bounded field of cuttable bushes hides pits; a readable outer route stays safe.'),
 castle:b('Kanalet Castle','69','castle','A moat encloses masonry grounds; the bridge owns the front approach.'),
 ruins:b('Ancient Ruins & Face Shrine','ac','ruins','Paired statues, stone paving and a recessed temple make a deliberate procession.'),
 lake:b('Lakes & Reservoirs','81','lake','Connected deep water, curved banks and islands support swimming detours.'),
 tailCoast:b('Tail Cave Lowlands','93','lowland','Tall grass, trees and a low cave terrace connect village and shore.'),
 signMaze:b('Signpost Maze','d4','maze','An ordered sign trail crosses bush-lined lanes and jumpable holes.'),
 beach:b('Toronbo Shores','f2','beach','A broad continuous sand field meets one waterline, with scattered palms above the surf.'),
 bay:b('Martha’s Bay','d9','bay','An inlet wraps grassy banks and a small island entrance; bridges join the shores.'),
 animalVillage:b('Animal Village','cc','settlement','A compact group of houses surrounds paving and a common green.'),
 desert:b('Yarna Desert','ce','desert','Rocky margins enclose sand and cactus groups; quicksand is a complete converging basin.'),
};
export const BANDS=[['turtle','westMountain','summit','eastMountain','heights','waterfall'],['forest','swamp','prairie','wasteland','graveyard','rapids'],['village','ukuku','field','castle','ruins','lake'],['tailCoast','signMaze','beach','bay','animalVillage','desert']];
export const INTERIORS=[
 {id:'color',name:'Color Dungeon',context:'in-ff-01',biome:'graveyard',style:'pillars'},
 {id:'grotto',name:'Rock Grotto',context:'in-0a-b6',biome:'wasteland',style:'cave'},
 {id:'tail',name:'Tail Cave',context:'in-00-17',biome:'tailCoast',style:'pit'},
 {id:'bottle',name:'Bottle Grotto',context:'in-01-36',biome:'swamp',style:'pillars'},
 {id:'key',name:'Key Cavern',context:'in-02-52',biome:'ukuku',style:'pillars'},
 {id:'angler',name:'Angler’s Tunnel',context:'in-03-7a',biome:'waterfall',style:'water'},
 {id:'catfish',name:'Catfish’s Maw',context:'in-04-a1',biome:'bay',style:'water'},
 {id:'face',name:'Face Shrine',context:'in-05-d4',biome:'ruins',style:'pillars'},
 {id:'eagle',name:'Eagle’s Tower',context:'in-06-0e',biome:'eastMountain',style:'pit'},
 {id:'turtle-room',name:'Turtle Rock',context:'in-07-5d',biome:'turtle',style:'lava'},
 {id:'cave',name:'Mountain Cave',context:'in-11-7c',biome:'westMountain',style:'cave'},
 {id:'water-cave',name:'Water Cave',context:'in-1f-f8',biome:'lake',style:'water'},
];
export const AQUATIC=new Set(['water','current']);
export const BARREN=new Set(['highland','foothill','desert','beach','wasteland']);
