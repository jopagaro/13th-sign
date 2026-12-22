// ---------- SAGITTARIUS: the plan of the road from the yard straight on. Loaded by road.js; plain numbers, no drawing ----------
// s is Taurus's own: 0 is the line on the yard straight beside the table. Up to SG.br the road is Taurus's yard straight; from there:
//   SG.br .. SG.lane      the estate's north track, dirt, through the vines and up to the north gate on the crest
//   SG.lane .. SG.junc    the canyon road down to the sea, two lanes, asphalt
//   SG.junc               a T with the coast highway: the race turns right, north; the highway goes on south (to the Solarium and Ellery Cove)
//   SG.hwy .. SG.bay      the coast highway north, wide and fast, the sea on the left
//   SG.bay .. SG.fork     round the headland into the bay and along its south shore
//   SG.fork               the shore road goes on east (to Ellery Cove and the city); the race turns right, up the school's mountain
//   SG.fork .. SG.gates   the climb: two hairpins on the face of the hill above the bay, then through the redwoods to the Front Gates of Redwood Academy
//   SG.gates .. end       the avenue, 392 m of maples, level with the forecourt in front of the east front (the shared school is built on one level)
const SG={br:170,ngate:452,lane:480,junc:2390,hwy:2460,bay:7250,fork:8000,climb:8100,gates:9440,stop:9806,court:9832,end:9960};
// [from, to, degrees]: a bend eased in and out, positive to the right
const SGBENDS=[[205,335,-24],
 [520,600,-28],[690,770,22],[860,950,-38],[1040,1110,26],[1190,1280,-34],[1370,1440,18],[1520,1610,-30],[1700,1770,16],[1850,1940,-24],[2030,2100,10],[2160,2230,-12],
 [SG.junc-62,SG.junc+62,94],
 [2700,2900,-10],[3150,3380,16],[3650,3880,-20],[4150,4400,14],[4750,4950,-16],[5250,5550,18],[5850,6050,-14],[6350,6600,12],[6850,7100,-15],
 [SG.bay,7520,88],[7700,7800,-6],
 [8030,8100,82],[8380,8450,-172],[8680,8750,172],[9080,9190,-80]];
// [s, height]: the road's height at these places, metres against the yard straight's (which is 140.6 m over the sea: day.js RISE), joined smoothly
const SGZ=[[SG.br,0],[300,3],[SG.lane,7],[700,-12],[1000,-28],[1300,-44],[1600,-60],[1900,-76],[2200,-88],[SG.junc,-96],
 [2600,-102],[3000,-92],[3400,-108],[3800,-118],[4200,-110],[4700,-88],[5100,-100],[5500,-126],[5900,-131],[6300,-122],[6800,-104],[7100,-112],[7500,-122],[7800,-127],
 [SG.fork,-126],[SG.climb,-121],[8380,-92],[8450,-86],[8680,-60],[8750,-54],[9080,-17],[9190,-6],[SG.gates,20],[9600,20],[SG.court,20],[SG.end,20]];
