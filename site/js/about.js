// About the project: how it was made, how to help, and every source it rests on.
export const REPO = 'https://github.com/packeted/geddington';
const HER = (k, t) => [t, 'https://her.northamptonshire.gov.uk/' + k], LB = (k, t) => [t, 'https://britishlistedbuildings.co.uk/' + k], GEO = (...L) => L.map(n => ['Photo ' + n, 'https://www.geograph.org.uk/photo/' + n]);
export const ABOUT = [
  'This is a model of Geddington that you can walk around, at four points in its history, with Boughton House nearby. It was made by Francis Wong with Anthropic’s Opus 5.6, in a weekend with 70 prompts for refinement and about $300 in usage credits.',
  'Buildings stand where OpenStreetMap puts them, and their heights come from a laser survey of the ground. For how they look, we used listed building records, photographs and Google Street View. Street View was only looked at. None of its pictures are used here, and nothing was measured from it.',
  'Where the evidence runs out we made a reasoned guess, and the labels say so. The people are stock figures dressed for each year. None is meant to be anyone real.'
];
export const TODAY = ['To learn more about Geddington today, visit ', ['geddington.net', 'https://geddington.net/'], '.'];
export const HELP = [
  'This is an open source project. The code, and the scripts that built the village, are on GitHub. The code is free to reuse under the MIT licence. The map, people and surfaces keep their own licences, listed below.',
  'Suggestions are very welcome. If you know the village and something looks wrong, please tell us. A date, a correction or a memory helps as much as code does. Open an issue to suggest something, or send a pull request to change it yourself.'
];
/** Heading, a note if one is needed, then [what, where to find it]. */
export const SOURCES = [
  ['Map, ground, surfaces and people', '', [
    ['Buildings, roads and river: © OpenStreetMap contributors, Open Database Licence', 'https://www.openstreetmap.org/copyright'],
    ['Shape of the ground and building heights: Environment Agency LIDAR, Open Government Licence v3.0', 'https://www.data.gov.uk/dataset/f0db0249-f17b-4036-9e65-309148c97ce4/national-lidar-programme'],
    ['Surfaces and skies: Poly Haven, CC0', 'https://polyhaven.com/license'],
    ['People and animals: Microsoft Rocketbox, MIT licence, re-dressed for each year', 'https://github.com/microsoft/Microsoft-Rocketbox'],
    ['3D engine: three.js, MIT licence', 'https://github.com/mrdoob/three.js'],
    ['Lighter shapes for distant things: meshoptimizer, MIT licence', 'https://github.com/zeux/meshoptimizer'],
    ['Lettering: Alegreya, SIL Open Font Licence', 'https://fonts.google.com/specimen/Alegreya']]],
  ['Old maps', 'Ordnance Survey six-inch maps, sheet Northamptonshire XXV.NE. Read on the National Library of Scotland’s website. No map image is shown here.', [
    ['Surveyed 1884, published 1885', 'https://maps.nls.uk/view/101574832'], ['Revised 1899, published 1901', 'https://maps.nls.uk/view/101574829'], ['Revised 1923, published 1927', 'https://maps.nls.uk/view/101574826'], ['Revised 1950, published 1952', 'https://maps.nls.uk/view/101574823']]],
  ['Queen Eleanor’s last journey', '', [
    ['Sara Cockerill, Eleanor of Castile: The Shadow Queen, chapters 12 and 18'],
    ['Vetusta Monumenta on the Eleanor crosses, University of Missouri', 'https://scalar.missouri.edu/vm/vol3plates12-17-eleanor-crosses.79'],
    ['English Heritage: history of the Geddington Cross', 'https://www.english-heritage.org.uk/visit/places/eleanor-cross-geddington/history/'],
    ['Historic UK: the Eleanor crosses', 'https://www.historic-uk.com/HistoryMagazine/DestinationsUK/The-Eleanor-Crosses'],
    ['Wikipedia: Eleanor of Castile', 'https://en.wikipedia.org/wiki/Eleanor_of_Castile'], ['Wikipedia: Eleanor cross', 'https://en.wikipedia.org/wiki/Eleanor_cross'],
    ['Annals of Dunstable, for the custom at each stop'],
    HER('Monument/MNN116045', 'Northamptonshire Historic Environment Record: Geddington’s market')]],
  ['The Cross and how it was built', '', [
    LB('101286992-queen-eleanors-cross-geddington', 'List entry for the Cross'), HER('Monument/MNN107045', 'Historic Environment Record: the Cross'), HER('Designation/DNN3215', 'Scheduling record, with the remains of paint'),
    ['A measured plan of the Cross published in 1876, and photographs of it on Wikimedia Commons'],
    ['The queen’s executors’ accounts, 1291 to 1294, as printed in 1841 and summarised in The History of the King’s Works'],
    ['Vale Royal Abbey’s building accounts, 1278 to 1280, British History Online'],
    ['N. Smith on the 1927–28 repairs, English Heritage Conservation Bulletin 5, 1988'],
    ['Queen Eleanor’s Cross at Stamford, Stamford Local History Society', 'https://www.stamfordlocalhistorysociety.org.uk/stamford-historian-articles/queen-eleanor\'s-cross'],
    ['Salisbury Cathedral on its foundations', 'https://www.salisburycathedral.org.uk/the-cathedral-that-moved/'],
    ['Gervase on rebuilding Canterbury', 'https://projects.mcah.columbia.edu/medieval-architecture/htm/sw/ma_sw_prim_gervase.htm'],
    ['Exeter Cathedral’s building notes', 'https://chestofbooks.com/architecture/Exeter-Cathedral/Cathedral-Church-Of-Exeter-Notes-Part-4.html'],
    ['The fabric roll of Rochester Castle, Kent Archaeological Society', 'https://kentarchaeology.org.uk/journal/2/fabric-roll-rochester-castle'],
    ['Masons and their tracing floors, Drawing Matter', 'https://drawingmatter.org/medieval-masons-and-tracing-floors/'], ['Masons’ marks, University of Warwick', 'https://warwick.ac.uk/fac/arts/scapvc/arthistory/people/ja/research/masonsmarks/'],
    ['Scaffolding, Building Conservation Directory', 'https://buildingconservation.com/articles/scaffold/scaffold.htm'], ['Lime mortar, Building Conservation Directory', 'https://buildingconservation.com/articles/mythmix/mythmix.htm'],
    ['Wikipedia: treadwheel crane', 'https://en.wikipedia.org/wiki/Treadwheel_crane'], ['Wikipedia: wheelbarrow', 'https://en.wikipedia.org/wiki/Wheelbarrow']]],
  ['The medieval bridge', '', [
    LB('101191813-bridge-over-river-ise-geddington', 'List entry for the bridge'), HER('Monument/MNN107093', 'Historic Environment Record: the bridge'), HER('Monument/MNN103679', 'Historic Environment Record: the ford'),
    ['The contract for Catterick Bridge, 1422, Archaeological Journal 7', 'https://zenodo.org/records/2043871'],
    ['David Harrison on medieval bridges, Medieval Settlement Research Group', 'https://archaeologydataservice.ac.uk/catalogue/adsdata/arch-1164-1/dissemination/pdf/MSRG_Vol_25/032-039_Harrison.pdf'],
    ['Wikipedia: Old Exe Bridge', 'https://en.wikipedia.org/wiki/Old_Exe_Bridge'], ['Wikipedia: pontage, a tax for bridges', 'https://en.wikipedia.org/wiki/Pontage'], ['Wikipedia: centring', 'https://en.wikipedia.org/wiki/Centring'],
    ['Yorkshire Historical Dictionary: centre', 'https://yorkshiredictionary.york.ac.uk/words/centre'], ['Parts of an old stone bridge', 'https://scotlandsoldestbridges.co.uk/parts-of-a-bridge-and-glossary-of-old-stone-bridges.html'],
    ['Photographs of the bridge and ford', 'https://travelgumbo.com/2024/07/19/a-bridge-and-a-ford']]],
  ['The church and the king’s lodge', 'The ringing platform behind the curtain is modelled from local memory.', [
    ['Geddington and Weekley church: a royal place', 'https://www.geddingtonweekleychurch.org.uk/a-royal-place'], ['Its Saxon church', 'https://www.geddingtonweekleychurch.org.uk/the-saxon-church'], ['Its chancel', 'https://www.geddingtonweekleychurch.org.uk/the-chancel'], ['Its windows and memorials', 'https://www.geddingtonweekleychurch.org.uk/windows-and-memorials'], ['Its Treshams', 'https://www.geddingtonweekleychurch.org.uk/the-treshams'], ['Centuries of change', 'https://www.geddingtonweekleychurch.org.uk/centuries-of-change'],
    LB('101052076-church-of-st-mary-magdalen-geddington', 'List entry for the church'), HER('Monument/MNN107097', 'Historic Environment Record: the church'),
    ['National Churches Trust', 'https://www.nationalchurchestrust.org/church/st-mary-magdalene-geddington'], ['Corpus of Romanesque Sculpture', 'https://www.crsbi.ac.uk/view-item?i=6050'], ['Dove’s Guide: the bells', 'https://dove.cccbr.org.uk/tower/10253'], ['The Victorian Web: Scott’s restoration', 'https://victorianweb.org/victorian/art/architecture/churches/90.html'],
    ['Painted walls: David Park on Bushmead Priory, Bedfordshire Archaeology 17', 'https://archaeologydataservice.ac.uk/catalogue/adsdata/arch-5499-1/dissemination/vol_17/BedsArch17-72-76.pdf'], ['Painted walls at West Walton', 'https://buildingconservation.com/articles/west-walton-wallpaintings/west-walton-wallpaintings.htm'],
    ['A plan of the church from 1899']]],
  ['The singing', 'Traditional plainsong, some of it checked against lists of Sarum and Worcester chant books. The voices are made by computer. No recording is used.', [
    ['GregoBase: Kyrie, In paradisum, Requiem aeternam, Placebo Domino, Vexilla regis, Crux fidelis', 'https://gregobase.selapa.net/'], ['Cantus Database', 'https://cantusdatabase.org/']]],
  ['What people are talking about', 'The conversations are invented. These are the sources for what they discuss.', [
    ['J. C. Cox, The Royal Forests of England', 'https://www.gutenberg.org/ebooks/78499'], ['W. H. R. Curtler, A Short History of English Agriculture', 'https://www.gutenberg.org/ebooks/16594'], ['J. H. Munro on medieval prices and wages, University of Toronto, working paper MUNRO-04-04'],
    ['Wikipedia: purveyance', 'https://en.wikipedia.org/wiki/Purveyance'], ['Wikipedia: the maltolt on wool', 'https://en.wikipedia.org/wiki/Maltolt'],
    ['The King’s D-Day broadcast', 'https://www.royal.uk/king-george-vis-speech-d-day'], ['Hansard, March 1944, on the cheese ration'], ['Historic UK on rationing']]],
  ['1944', '', [['Geddington.net archive', 'https://geddington.net/archive/'], ['384th Bomb Group', 'https://384thbombgroup.com/'], LB('101425141-geddington-war-memorial-geddington', 'List entry for the war memorial')]],
  ['The Squirt and the fire brigade', 'Photographs of the day were used for reference only.', [['Geddington.net on the 2023 Squirt', 'https://geddington.net/2023/12/gvfb-win-the-2023-squirt/'], ['Calendar Customs', 'https://calendarcustoms.com/?p=15946'], ['Northamptonshire Fire and Rescue', 'https://www.northantsfire.gov.uk/?p=8877']]],
  ['The road round the village', '', [['Photograph dating the bypass to the 1920s', 'https://www.geograph.org.uk/photo/7126920']]],
  ['Boughton House', '', [
    LB('101192643', 'List entry for the house'), LB('101372406', 'List entry for the stables'), ['Parks and Gardens UK', 'https://www.parksandgardens.org/places/boughton-house'], ['Historic Houses', 'https://www.historichouses.org/house/boughton-house/'], ['Wikipedia: Boughton House', 'https://en.wikipedia.org/wiki/Boughton_House'],
    ['Kim Wilkie on Orpheus', 'https://www.kimwilkie.com/?p=124'], ['European Garden Award 2011: Orpheus', 'https://www.eghn.org/en/european-garden-award/ega-2011/ega-2011-orpheus/'], ['Photographs on Wikimedia Commons, used to model from and not shown here', 'https://commons.wikimedia.org/wiki/Category:Boughton_House']]],
  ['Newton', '', [['List entry for the dovecote', 'https://historicengland.org.uk/listing/the-list/list-entry/1192042'], HER('Monument/MNN107158', 'Historic Environment Record: the dovecote'), ['Wikipedia: the Midland Revolt of 1607', 'https://en.wikipedia.org/wiki/Midland_Revolt'], LB('101191773-newton-mill-farmhouse-that-part-in-geddington-civil-parish-newton-mill-farmhouse-that-part-in-newton-civil-parish-geddington', 'List entry for Newton Mill Farmhouse')]],
  ['Houses in the village', 'Recent houses were also modelled from Google Street View, private photographs and a public sale notice, all for reference only.', [
    LB('101286906-the-priory-geddington', 'The Priory'), LB('101052048-west-end-house-geddington', 'West End House'), LB('101052078-stoneleigh-geddington', 'Stoneleigh'), LB('101191692-hill-croft-geddington', 'Hill Croft'), LB('101052043-the-croft-geddington', 'The Croft'), LB('101372418-retaining-wall-and-railings-to-the-croft-geddington', 'The Croft’s railings'), LB('101191742-school-and-attached-wall-geddington', 'The school'), ['The Old School', 'https://www.geograph.org.uk/photo/3974284'], LB('101372395-the-old-bakery-geddington', 'The Old Bakery'), LB('101052082-post-office-geddington', 'The post office'), LB('101052084-k6-telephone-kiosk-geddington', 'The telephone box'), LB('101052072-1-and-2-church-hill-geddington', '1 and 2 Church Hill'), LB('101052073-6-grafton-road-geddington', '6 Grafton Road'), LB('101286930-wall-adjoining-noumber-6-geddington', 'The wall beside it'), LB('101052074-17-grafton-road-geddington', '17 Grafton Road'), LB('101286934-19-and-21-grafton-road-geddington', '19 and 21 Grafton Road'), LB('101372396-2-grafton-road-geddington', '2 Grafton Road'), LB('101372397-1-lees-way-geddington', '1 Lees Way'), LB('101191854-1-wormleightons-way-geddington', '1 Wormleightons Way'), LB('101372400-jessleton-cottage-geddington', 'Jessleton Cottage'), LB('101191763-grange-cottage-geddington', 'Grange Cottage'), LB('101052079-geddington-grange-farmhouse-geddington', 'Geddington Grange Farmhouse'), LB('101286960-church-farmhouse-geddington', 'Church Farmhouse'),
    LB('101286938-chest-tomb-of-samuel-rowlatt-circa-10-metres-south-of-church-of-st-mary-magdelene-geddington', 'Chest tomb in the churchyard'), LB('101052077-group-of-3-chest-tombs-including-that-of-samuel-lee-circa-10-metres-south-of-church-of-st-mary-geddington', 'Three more chest tombs'), LB('101052075-chest-tomb-circa-15-metres-north-east-of-west-end-of-st-mary-magdelene-geddington', 'Chest tomb to the north-east'), ['The Star', 'https://www.thegeddingtonstar.co.uk/local-info/'], ['Village character appraisal, North Northamptonshire Council', 'https://cms.northnorthants.gov.uk/media/5813/download'],
    ...GEO(7127972, 7127983, 7127762, 7127754, 7126878, 7126821, 7126818, 7126815, 7125879, 7125868, 5547228, 533784, 533776, 533771, 4591821, 2372424)]]
];
