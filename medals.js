// Achievements: the list, their pictures, and their page on Hero. Harder ones get grander pictures and frames.
// Which ones you have is worked out from the log each time. settings.rpg.ach only remembers which were announced.
// Loaded before the main script; uses its globals, the colors in gear.js (GP) and the game in rpg.js.

// ---------- pictures ----------
// 14 by 14, one letter a pixel, a dot is empty. The letters' colors are GP in gear.js.
const MEDAL_PICS = {
  book: `
..............
..aaaaaaaaR...
.aAAAAAAAAaR..
.aAaaaaaaaaR..
.aAaayyyyaaR..
.aAaaaaaaaaR..
.aAaaayyaaaR..
.aAaaaaaaaaR..
.aAaaaaaaaaR..
.aAaaaaaaaaR..
.aoooooooooR..
.aoBoBoBoBoR..
.raaaaaaaaaR..
..rrrrrrrrrr..`,
  stack: `
..............
...MMMMMMM....
..mmmmmmmmL...
..mooooooo....
..lLLLLLLLl...
.CCCCCCCCCC...
.cCyCCCCyCCc..
.cooooooooo...
.nccccccccccn.
..AAAAAAAAAA..
.aaayaaaayaaR.
.aooooooooooR.
.raaaaaaaaaaR.
..rrrrrrrrrr..`,
  shelf: `
eeeeeeeeeeeeee
eDDDDDDDDDDDDe
eaACCMMyyVVadd
eaACCMMyyVVaAd
eaACCMMGyVvaAd
erRcCLmGGPvrRd
eeeeeeeeeeeeed
edddddddddddde
eyGVVaAA.MMCCd
eyGVVaAAwMMCCd
eyGVvaAATMMCCd
egGPvrRatLmcCd
eeeeeeeeeeeeee
dd..........dd`,
  chest: `
...a.CC.MM....
..aA.CCiMM.y..
..aAyCCiMMyY..
.kaAyCCcMMyYk.
.kkkkkkkkkkkk.
eEEEEyyyyEEEEe
eDDDDGyyGDDDDe
eEeeeGkkGeeeEe
eGGGGGkkGGGGGe
eEeeeGyyGeeeEe
eDeeeeGGeeeeDe
eDDDDDDDDDDDDe
gGGGGGGGGGGGGg
.dddddddddddd.`,
  tower: `
......A.......
......Aa......
......A.......
.....tTt......
....tTTSs.....
...tTTTSSs....
...tTyySSs....
....TyySS.....
....TTTSS.....
.a..TyySS..C..
AaR.TTTSS.cCi.
AaR.TyySS.cCi.
ssSSSTTSSSSsss
.ssssssssssss.`,
  hoard: `
..o......A....
..oA...AAaR...
.AAAA.AaaRr...
AyAAaAaaRr....
AAAAaaaRr.....
.w.AAaaaaR....
...AooaaaaR...
...AooaaaaaR..
..yAooaaaaRaR.
.yYyAAaaaaRyaR
yCyyyYAAaRyyya
yyYyayyyyYyCyy
GyyGyyYyyGyyyG
gGGgGGGGGgGGGg`,
  club: `
..........eee.
.........eEEDe
........eEoEDd
.......eoEEDd.
.......eEEoDd.
......eEEDDd..
......eoEDd...
.....eEDDd....
....eEDd......
...eEDd.......
..eEDd........
.oeDd.........
.ood..........
..............`,
  tome: `
.vVVVVVVVVVVp.
vVvvvvvvvvvvPp
vvttvvvvvvttPp
vvtSvvyyvvtSPp
vvvvvyAAyvvvPp
ttttyAwkAyttTs
SSSSyAkkAySSSs
vvvvvyAAyvvvPp
vvttvvyyvvttPp
vvtSvvvvvvtSPp
vvvvvvvvvvvvPp
vooooooooooooP
vBoBoBoBoBoBoP
.pPPPPPPPPPPPp`,
  titan: `
....tTTTTt....
...tTwTTTSs...
...TiiTTiiS...
...TTTttTTS...
...tTkkkkSs...
.tTt.TwTw.tTs.
tTTTtSSSStTTSs
tTTSsTTTTsTTSs
.TSs.TyyT.sTSs
.TS..tTTS..TSs
tTTs.tSSs.tTTs
.ss.tTs.TSs.s.
...tTSs.tTSs..
...ssss.ssss..`,
  trio: `
..............
..aa..CC..MM..
.aaaRCCCcMMML.
.ayaRCyCcMyML.
.aaaRCCCcMMML.
.aaaRCCCcMMML.
.yyyyyyyyyyyy.
.GGGGGyYGGGGG.
.aaaRCGGcMMML.
.aaaRGCCGMMML.
.ayaRGyCGMyML.
.aaaRCCCcMMML.
.oooRooocoooL.
..............`,
  banner: `
y............y
GeeeeeeeeeeeeG
.aaaaaaaaaaaR.
.aAAAAAAAAAaR.
.aAyAyAyAyAaR.
.aAyyyyyyyAaR.
.aAGGGGGGGAaR.
.aAAAAAAAAAaR.
.aAAoooooAAaR.
.aAAoBoBoAAaR.
.aAAoooooAAaR.
.aAaAAAAAaAaR.
.aa..aAa..aaR.
.y....y....y..`,
  epic: `
.C..y....y..a.
CCc.yy..yy.aaR
CCcyyYyyYyyaaR
CCcGyayyiyGaaR
CCcGGGGGGGGaaR
CyCMMLvvPooaya
CCcMMLvvPoBaaR
CCcMyLvyPyoaaR
CCcMMLvvPoBaaR
CCcMMLvvPooaaR
CyCMMLvvPoBaya
CCcMMLvvPooaaR
wwwwwwwwwwwwww
gGGGGGGGGGGGGg`,
  portrait: `
GyyyyyyyyyyyyG
yGggggggggggGy
ygNNNNNNNNNNgy
ygNNNddddNNNgy
ygNNdddddDNNgy
ygNNdooooDNNgy
ygNNokookoNNgy
ygNNooBooBNNgy
ygNNNoaaBNNNgy
ygNNNNBBNNNNgy
ygNmMMwwMMmNgy
ygmMMMwwMMMmgy
yGggggggggggGy
GyyyyyyyyyyyyG`,
  masks: `
.oooooo.......
oowwwwoo......
owkwwkwo......
owwwwwwoVVVVV.
owawwawVVvvvVV
oowaawoVkvvkvv
.oowwoVVvvvvvv
..ooooVvvkkvvv
......VvkvvkvP
......VvvvvvPP
.......VvvvPP.
........PPPP..
..............
..............`,
  prism: `
......w.......
.....wTt......
.....wTt......
....wTTSt.....
....wTTSt...aa
wwwwTTTSSt.aAA
....TTTSSAAAyy
...wTTTSSyyyyM
...wTTTSSMMMMM
..wTTTTSSSCCCC
..wTTTTSSStVVC
.wTTTTTSSSSttV
.tSSSSSSSSSSs.
..............`,
  quill: `
...........ww.
.........wwwT.
........wwwTt.
.......wwoTTt.
......wwwoTt..
.....wwwoTTt..
.....wwoTTt...
....wwoTTt....
....woTTt.....
....oTt.......
...o.....kk...
..o.....kNuk..
.k......kNNk..
kkkkk....kk...`,
  throne: `
.y...y..y...y.
.yy.yYyyYy.yy.
.yaayayyayaay.
..yaaaaaaaay..
..yaRaaaaRay..
..yaaaRRaaay..
..yaaRaaRaay..
..yaaaaaaaay..
yyyaaaaaaaayyy
yGyyyyyyyyyyGy
yGyAAAAAAAAyGy
yGyaaaaaaaayGy
.yyyyyyyyyyyy.
.yG........Gy.`,
  heart: `
..............
..AAA....AAA..
.AAwAA..AAAAa.
AAwwAAAAAAAAaa
AAwAAAAAAAAAaa
AAAAAAAAAAAaaa
AAAAAAAAAAAaaR
.AAAAAAAAAaaR.
..AAAAAAAaaR..
...AAAAAaaR...
....AAAaaR....
.....AaaR.....
......aR......
..............`,
  flag: `
..e...........
..ewww....ww..
..ewwwwwwwwwT.
..ewwwwwwwwTT.
..ewwwwwwwTT..
..ewwwwwwwwT..
..ewTTwwwwwwT.
..eT..TTTTTT..
..e...........
..e...........
..e...........
..D...........
.mDMm..Mm.....
mMMMMmmMMMmm..`,
  open: `
..............
..............
.ooooo..ooooo.
owwwwwooowwwwo
owBBBwwowBBBwo
owwwwwwowwwwwo
owBBBwwowBBwwo
owwwwwwowwwwwo
owBBwwwowBBBwo
owwwwwwowwwwwo
.ooooowooooooo
aaaaaaaaaaaaaa
.rrrrrrrrrrrr.
..............`,
  boots: `
..............
..eEEe........
..eEEe.eEEe...
..eEEe.eEEe...
..DEEe.eEEe...
..eEEe.DEEe...
..DEEe.eEEe...
..eEEEeDEEe...
..DEEEEEEEEe..
..eeEEEEEEEEe.
..DDDDeEEEEEEe
.....DDDDDDDDD
..kkkkkkkkkkk.
..............`,
  road: `
......ee......
.EEEEEEEEEe...
.EddEdEddEEe..
.EEEEEEEEEe...
......ee......
...eEEEEEEEEE.
..eEEddEdEddE.
...eEEEEEEEEE.
......eD......
.....meDm.....
.MmMmmeDmMmMM.
mMooomeDmooomm
.LmmoooooommL.
...LLLLLLLL...`,
  ship: `
......e..A....
......eAAA....
...wwwewww....
..wwwwewwwT...
..wwwwewwwT...
.wwaawewwaTT..
.wwwwwewwwTT..
......e.......
E....eeeee...E
EEEEEEEEEEEEEe
.EeyeeyeeyeeD.
C.DDDDDDDDDD.C
iCCiiCCCiiCCii
CcCCCcCCCCcCCC`,
  mountain: `
......A.......
......AAa.....
......A.......
.....wwT......
....wwwTT.....
...wwTwTtS....
...tTttwtSs...
..tTTttStSS...
..TTttSSSSSs..
.tTttStSSSSs..
.TttSSSSsSSSs.
tTtSSSSssSSSSs
LmmLLLlLLmmLLl
lLLlLLLlLLLLll`,
  globe: `
....CCCCCC....
..CCiMMCCCCc..
.CiCMMMMCCMcc.
.CCMMMMCCMMMc.
CiCMMMCCCMMLcc
CCCCMMCCCCMLcc
CCCCCMMCCCCLcc
CCCCCMMMCCCccc
.CCCCMMMLCCcc.
.CCCCCMLCCccc.
..CCCCLCCccc..
...gCCccccg...
.....gGGg.....
...GGGGGGGG...`,
  dagger: `
...........wT.
..........wTt.
.........wTt..
........wTt...
.......wTt....
......wTt.....
.....wTt......
.y..wTt.......
.yywTt........
..yyt.........
..Dyy.........
.De.yy........
aD............
aa............`,
  swords: `
wT..........Tw
wTT........TTw
.TTT......TTt.
..TTT....TTt..
...TTT..TTt...
....TTTTTt....
.....TTTt.....
....TTtTTT....
y..TTt..TTT..y
yyTTt....TTTyy
.yyt......tyy.
.Dyy......yyD.
De.yy....yy.eD
a............a`,
  greatsword: `
......wT......
.....wwTt.....
.....wwTt.....
.....wiTt.....
.....wwTt.....
.....wiTt.....
.....wwTt.....
.....wiTt.....
.....wwTt.....
y....wwTt....y
yyGGyyaayyGGyy
.g...DeeD...g.
......De......
.....yAay.....`,
  meteor: `
..........yy.A
........yYyA..
......yYYyA.AA
.....yYyyAAA..
...AyYYyAA..a.
..AyyyyAAa.a..
.ADEEDAAa.....
.DEeeEDAa.a...
DEeeDeeDa.....
DeDeeeeDa.....
DeeeeDeD......
.DeeeeD.......
..DDDD........
..............`,
  drum: `
.e..........e.
..e........e..
...eooooooe...
.oooeooooeooo.
oowwwewwewwwoo
aoooowwwwooooa
aAaooooooooaAR
aAyaaaaaaaayAR
aayyaaaaaayyaR
ayaayaaaayaayR
yaaaayaayaaaay
GyyyyyyyyyyyyG
.RaaaaaaaaaaR.
..rrrrrrrrrr..`,
  ember: `
..............
..............
..............
.......A......
......AA......
......AyA.....
.....AyyA.....
.....AyYA.....
......yY......
......k.......
......E.......
......E.......
......e.......
......e.......`,
  campfire: `
..............
......A.......
......AA..A...
...A..AyAA....
...AAAyyAA....
...AAyyYyAA...
..AAyyYYyyA...
..AAyYYYYyA...
...AyYwwYyA...
.eE.yYwwYy.Ee.
.DeEEyyyyEEeD.
..DDeEEEEeDD..
.DDeD.dd.DeDD.
..............`,
  brazier: `
.....A........
...A.AA..A....
...AAAyA.A....
..A.AyyyAA....
..AAyyYyyAA...
...AyYYYyyA...
..AyYwwYYyA...
.tTTTTTTTTTTs.
..tttttttttS..
...tSSSSSSs...
.....tSs......
.....tSs......
....tTSSs.....
...ssssssss...`,
  bonfire: `
.A....A.......
.....AA...A..A
...A.AyA.AA...
..AA.AyyAAA...
..AAAyyYyAA.A.
.AAyAyYYyyAA..
.AyyyyYYYyyA..
AAyyYYYYYYyAA.
AAyYYwwwwYyyA.
AyyYwwwwwwYyA.
.EeyYwwwwYyeE.
eEEeeyyyyeeEEe
DeeEEEeeEEEeeD
.DDDdDDDDdDDD.`,
  phoenix: `
A.....yy.....A
AA...yYky...AA
AyA..yYYyy.AyA
AyyA..yYA.AyyA
.AyyA.yYy.yyA.
.aAyyyyYyyyAa.
..aAyyYYyyAa..
...aAyYYyAa...
....aAyyAa....
.....AyyA.....
....AyA.yA....
...AyA.A.yA...
..AA..AyA.AA..
......A.A.....`,
  sun: `
......y.......
.y....y....y..
..y..GGG..y...
....yyyyyy....
...yYYYYYyy...
...YYkYkYyyG..
yyGYYYYYYyyGyy
..GYkYYYkyyG..
...YYkkkyyy...
...yYYYyyyG...
....yyyyGG....
..y..GGG..y...
.y....y....y..
......y.......`,
  candle: `
..............
......A.......
......yA......
.....AyA......
......Y.......
......k.......
.....ooB......
....ooooB.....
....oooBB.....
....ooooB..G..
....oooBB.G.G.
..GyyyyyyyyG..
...GGGGGGGG...
..............`,
  century: `
.tTTTTTTTTTTs.
tTTTTTTTTTTTSs
tTaaaaaaaaaaSs
tTaAyAyyAyyASs
tTayAyAyAyASs.
tTaAyAyAyAyaSs
tTaAyAyyAyyaSs
tTaaaaaaaaaaSs
tTRaaaaaaaaRSs
.tTRaaaaaaRSs.
..tTRaaaaRSs..
...tTRaaRSs...
....tTSSSs....
.....ssss.....`,
  castle: `
a......a.....a
AA.....AA...AA
s......s.....s
TtT.T.TTt.TtT.
TTS.TTTTS.TTS.
TTS.TTTTS.TTS.
TyStTyTySSTyS.
TTTTTTTTSTTTS.
TTSTTTTTSSTTS.
TySTTddTSSTyS.
TTSTdeedSSTTS.
TTSTdeedSSTTS.
TTSTdeydSSTTS.
mMmmmoommmmMMm`,
  scroll: `
..............
.EooooooooooE.
EEooooooooooEE
.BooooooooooB.
..oBBBBBBBoo..
..oooooooooo..
..oBBBBBoooo..
..oooooooooo..
..oBBBBBBBoo..
..oooooooooo..
.BooooooooooB.
EEooooooooooEE
.EooooooooooE.
..............`,
  sealed: `
..............
.EE........EE.
EooooooooooooE
.oBBBBBBBBBBo.
.ooooaaaaoooo.
.oBBaAAAAaBBo.
.ooaAAyyAAaoo.
.oBaAyyyyAaBo.
.ooaAAyyAAaoo.
.oBBaAAAAaBBo.
.ooooaaaaoooo.
EoooaRooaRoooE
.EE.aR..aR.EE.
....a....R....`,
  trophy: `
.yyyyyyyyyyyy.
y.yYYYyyyyG.y.
y.yYYyyyyyG.y.
yy.YYyyyyG.yy.
.yyYYyayyGyy..
...yYaaayG....
...yyyayyG....
....yyyyG.....
.....yyG......
......G.......
......G.......
.....yyG......
...eEEEEEe....
...DDDDDDD....`,
  star: `
......yy......
......yy......
.....yYYy.....
.....yYYy.....
yyyyyYYYYyyyyG
.yYYYYYYYYYyG.
..yYYYYYYYyG..
...yYYYYYyG...
...yYYYYYyG...
..yYYYyyYYyG..
..yYyyG.yyyG..
.yyyG....GyyG.
.yG........Gy.
..............`,
  chalice: `
yYyyyyyyyyyyyG
.yaaaaaaaaaaG.
.yYyyyyyyyyyG.
.yYyCyyAyyMyG.
..yYyyyyyyyG..
...yyyyyyyG...
....yyyyyG....
.....yyyG.....
......yG......
.....VyGv.....
......yG......
.....yyyG.....
...yyyyyyGG...
..GGGGGGGGGG..`,
  gem: `
..............
..............
...iiiiiiii...
..iwwiCCCCCc..
.iwwiiCCCCCcc.
.iiiCCCCCcccc.
..iiiCCCcccc..
...iiiCCccc...
....iiCccc....
.....iCcc.....
......Cc......
..............
..............
..............`,
  cluster: `
......w.......
.....wiC......
.....wiC..V...
.....wiC.wVv..
..M..wiC.wVv..
.wMm.wiC.wVvv.
.wMm.wiCcwVvv.
.wMmLwiCcwVvv.
.wMmLwiCcwVvv.
.wMmLwiCcwVvv.
.tMmLwiCcwVvs.
tTTSSSCcSSvSSs
.sSSSSSSSSSSs.
..ssssssssss..`,
  crystal: `
......ww......
.....wiiC.....
....wiiCCc....
...wwiiCCCc...
...wiiiCCCc...
..wwiiiCCCcc..
..wiiwiCCCcc..
..wiwiiCCcCc..
..wwiiiCCCcc..
...wiiiCCCc...
yG.wiiiCCCc.yG
yyG.wiiCCc.yyG
.yyyGiiCcyyyG.
...GGGGGGGG...`,
  spellbook: `
...i......V...
.i...wiiC...V.
....wiwiCc....
..V.wiiiCc.i..
....wiiCCc....
.....CCcc.....
.oooo.CC.oooo.
owwwwwiiwwwwwo
owPPPwwowPPPwo
owwwwwwowwwwwo
owPPwwwowPPPwo
.oooowwowwoooo
vvvvvvvvvvvvvv
.pppppppppppp.`,
  inkwell: `
.........ww...
........wwT...
.......wwTt...
......wwoTt...
......woTt....
......oTt.....
.....o........
....SooS......
...tTkkTS.....
..tTkkkkTS....
..TkkNNkkS....
..TkNuNkkS....
..tTkkkkSs....
...ssssss.....`,
  rune: `
...tTTTTts....
..tTTTTTTSs...
..TTTiTTTTS...
.tTTTiiTTTSs..
.TTTTiTiTTSs..
.TTTTiTTiTSs..
.TTiTiTiTTSs..
.TTTiiiTTTSs..
.TTTTiTTTTSs..
.TTTTiTTTTSs..
.tTTTiTTTSSs..
.tTTTTTTTSSs..
mMMmTTTSSmMMm.
.LmmmLLmmmLL..`,
  wand: `
...........y..
.........y.Y.y
..........YYY.
.........yYwYy
..V.......YYY.
.......wT..Y..
.i....DwT.y...
.....DeD......
....DeD....C..
...DeD........
..DeD....V....
.wTD..........
.wT....y......
..............`,
  star1: `
..............
..............
..............
......yy......
.....yYYy.....
.yyyyyYYyyyyG.
..yYYYYYYYyG..
...yYYYYYyG...
...yYYYYYyG...
..yYYyyYYyyG..
..yyG...GyyG..
..............
..............
..............`,
  star2: `
..............
...y..........
...y......y...
.yyYyyG...y...
..yYyG..yyYyyG
..y.yG...yYyG.
.........y.yG.
....SSSSSS....
.TTTTTTTTTTTT.
..tTTTTTTTTt..
....SSSSSS....
......SS......
......SS......
..............`,
  star3: `
......y.......
......y.......
...yyyYyyyG...
....yYYYyG....
.....yYyG.....
....yG.yG.....
..y........y..
..y........y..
yyYyG....yyYyG
.yYG......yYG.
.y.G......y.G.
.MmL......LmM.
..MmLLmmLLmM..
....MMmmMM....`,
  comet: `
...........V..
..i.......V...
.iCi....VVv.w.
..i....VvVv...
......VyVv....
.....yYyV.....
...yyYYyv..i..
.yyyYwwYyy....
..yYwwwwYy....
...YwwwwY...w.
...YYwwYY.....
..yYyYYyYy....
..yy.yy.yy.i..
.w............`,
  skull: `
..............
...wwwwwwww...
..wwwwwwwwoo..
.wwwwwwwwwooB.
.wkkkwwkkkooB.
.wkakwwkakooB.
.wkkkwwkkkooB.
.wwwwkkwwwooB.
..wwwwwwwooB..
...wowowowB...
...wowowowB...
...kwkwkwk....
...wowowoB....
..............`,
  skulls: `
.....wwww.....
....wwwwoo....
....kkwkko....
....wwkwoB....
.....wowB.....
.wwww..wwwwo..
wwwwoowwwwwoo.
wkkwkkowkkwkko
wwwkwoBwwwkwoB
.wowoB..wowoB.
wwwwwwwwwwwooo
kkwkkokkwkkokk
wwkwoowwkwoBwk
wowoBoBwowoBwo`,
  reaper: `
..TTTTTT......
.T.nnnnTTT....
T.nNNNNn.TTe..
.nNNuNNNn..e..
.nNkkkkNn..e..
.nkAkkAkn..e..
.nkkkkkkn..e..
.nNkkkkNnn.e..
nNNNkkNNNNoo..
nNNNNNNNNnoe..
nNNuNNNNn..e..
nNNuNNuNn..e..
nNNuNNuNNn.e..
.nn.nnn.nn.e..`,
  eyebook: `
.mMMMMMMMMMMl.
mMmmmmmmmmmmLl
mmyymmmmmmyyLl
mmymmmmmmmmyLl
mmmmwwwwwwmmLl
mmmwwaaaawwmLl
mmwwaakkaawwLl
mmmwwaaaawwmLl
mmmmwwwwwwmmLl
mmymmmmmmmmyLl
mmyymmmmmmyyLl
mooooooooooooL
mBoBoBoBoBoBoL
.lLLLLLLLLLLLl`,
  dragon: `
.....o....o...
..o..oo...oo..
..oo.AAAAAAo..
...AAAAAAAAa..
..AAyyAAAAAaa.
.AAAykAAAAAaa.
AAAAAAAAAAaaaR
AkAAAAAAAaaaaR
AAAAAaaaaaaaRR
wRwRwR.aaaaaRr
......aaaaaaRr
.wRwRaaaaaaRRr
.AAAAaaaaaRRr.
..aaaa.aaaRr..`,
  horns: `
o............o
oo..........oo
Boo........ooB
.Booo.kk.oooB.
..BooRaaRooB..
...RaaaaaaR...
...aAyaayAa...
...aaykkyaa...
...RaaaaaaR...
....akwwka....
....RaaaaR....
.....wRRw.....
..............
..............`,
  demon: `
A.o........o.A
AAoo..kk..ooAA
.ABoo.kk.ooBA.
...BooPPooB...
.p.PvvvvvvP.p.
pPpvyyvvyyvpPp
pPPvykvvkyvPPp
pPPvvvkkvvvPPp
.pPvkwkwkwvPp.
..pvkkkkkkvp..
...vwkwkwkv...
...PvvvvvvP...
....PPvvPP....
......PP......`,
  dragonhead: `
y....y..y....y
yy..yYyyYy..yy
yYyyYYyyYYyyYy
.GyaGyiiyGayG.
o.GGGGGGGGGG.o
oo.vVVVVVVv.oo
.oVVVVVVVVVVo.
.vVyyVVVVyyVv.
.vVykVVVVkyVv.
.vvVVVVVVVVvv.
..vVVkVVkVVv..
..PvvvvvvvvP..
...wPwPPwPw...
....PvvvvP....`,
  armor: `
.tT........Ts.
tTTt.tTTs.tTSs
tTTTTTTTTTTTSs
tTSTTwTTTTSTSs
.s.TTwTTTTS.s.
...TTTTTTTS...
...yyyGyyyG...
...TTTTTTTS...
...tTTTTTSs...
...tTTTTTSs...
..eEEEyEEEEe..
..tTSsTTSsTS..
..tTSs.TSsTS..
..............`,
  knight: `
......aA......
.....aAA......
....aAa.......
...tTTTTTs....
..tTTwTTTSs...
..TTTTTTTSS...
..TkkkkkkkS...
..TTTkTTTSS...
..tTTkTTTSs...
...TTkTTSS....
.tTTsssssTTs..
tTTTTyyTTTTSs.
tTSTTyyTTTSSs.
.ssTTTTTTSss..`,
  king: `
.....y.yy.y...
.....yyYYyG...
.....GaiiaG...
.....oooooB...
.....okokoB...
.....wwowwT...
...aawwwwwaR..
y.aaAawwwaAaR.
Yyaaayywyyaa.w
yoaaayyayyaaow
e.aAaayyaaAa.w
e.aAAayyaAAaRw
e.wwaaaaaawwRy
e.wkwwwwwwkwRe`,
  target: `
....aaaaaa....
..aawwwwwwaa..
.awwwaaaawwwa.
.awwaaaaaawwaD
awwaawwwwaaee.
awaawwwwwaeEaw
awaawwaawEeawa
awaawwaEEwaawa
awaawwwEwwaawa
awwaawwwwaawwa
.awwaaaaaawwa.
.awwwaaaawwwa.
..aawwwwwwaa..
....aaaaaa....`,
  compass: `
.....GyyG.....
...GywwwwyG...
..yww.aa.wwy..
.Gww..aa..wwG.
.yw...aaR..wy.
Gww..aaaR..wwG
yw...aaaR...wy
yw...NNNn...wy
Gww..NNNn..wwG
.yw...Nn...wy.
.Gww..Nn..wwG.
..yww.nn.wwy..
...GywwwwyG...
.....GyyG.....`,
  friends: `
..............
...yy.........
..yyyy...dd...
..yooo..dddd..
..okok..dooo..
..oooo..okok..
...oo...oooo..
.CCCCCC..oo...
CCCCCCCcaaaaa.
CiCCCCCooaaaaR
o.CCCCC.aaaaRo
..cCCCc.aaaaR.
..cC.Cc.aa.aR.
..dd.dd.dd.dd.`,
  horn: `
..............
...........yy.
.........yyYyG
.......yyYYyyG
.....yyYYyyyyG
yy.yyYYyyyyyyG
Yyyyyyyyyyyyyk
yyGGGyyyyyyyyG
GG..GGGyyyyyyG
...a...GGyyyyG
...aa....GGyyG
..aaaa.....GG.
..a.aa........
...a.a........`,
  owl: `
.E..........e.
.EE........ee.
.EEEEEeeeeeee.
.EooooEoooooe.
.EoyyoEoyyoee.
.EoykoeokyoeD.
.EooooyoooooD.
.EEoooyoooeeD.
.EEBoBBoBBeeD.
EEEoBooBooeeDD
EEeBoBBoBBeDDD
.EeeoBooBeeDD.
eeeeGGeGGeeeee
.dddddddddddd.`,
  ash: `
......A.......
....A.yA......
....AyyA..A...
...A.yYyAA....
....AyYYyA....
...AyYwYyA....
....AyYYA.....
.t...AyA...t..
..tT.....Tt...
.tTTtTtTTTTs..
tTTsTTTtTTSTs.
tTtTTTTTTTtSSs
.sSSsSSSSSSSs.
..............`,
  daggers: `
.wT........Tw.
.wTt......tTw.
.wTt......tTw.
.wTt......tTw.
.wTt......tTw.
.wTt......tTw.
.wTt......tTw.
.wTt......tTw.
yyyyG....yyyyG
..D........D..
..e........e..
..D........D..
..G........G..
..............`,
  bolt: `
.......yyyyy..
......yYYYy...
.....yYYYy....
....yYYYy.....
...yYYYy......
..yYYYYyyyy...
.yyyyYYYYy....
....yYYYy.....
...yYYYy......
...yYYy.......
..yYYy........
..yYy.........
.yYy..........
.yy...........`,
  firework: `
..y...a...y...
...y..a..y....
....A.a.A..C..
.yy..AAA.....C
...aaAwAaa.C..
.yy..AAA....V.
....A.a.A..V..
...y..a..y....
..y.C.a...y.V.
...C.C...V.V..
....C.....V...
..C..e...V.V..
.....e....e...
.....e....e...`,
  sunrise: `
......y.......
..y...y...y...
...y.....y....
.....yyyy.....
.y..yYYYYy..y.
...yYYwwYYy...
.y.yYwwwwYy.y.
...yYwwwwYy...
AAAAAAAAAAAAAA
aCCaaiiiiaaCCa
CCcCCyyyyCCcCC
cCCcCCyyCCCcCc
cccCcCCCCcCccc
..............`,
  pumpkin: `
.......mM.....
......mm......
...AAAmmAAA...
.AAAaAAAAaAAA.
AAAaAAAAAAaAAa
AAyyaAAAAyyAAa
AyyyaAAAAyyyAa
AAAaAAyyAAaAAa
AAAaAAAAAAaAAa
AyAyAyyyyAyAya
AayyyyyyyyyyAa
.AayAyyyAyyAa.
.aAAaAAAAaAAa.
..aaaaaaaaaa..`,
  snow: `
......ww......
...w..ww..w...
....w.ww.w....
.w...wwww...w.
..w.w.ww.w.w..
...ww.ww.ww...
wwwwwwiiwwwwww
wwwwwwiiwwwwww
...ww.ww.ww...
..w.w.ww.w.w..
.w...wwww...w.
....w.ww.w....
...w..ww..w...
......ww......`,
  cat: `
..............
.u....u.......
.uu..uu.......
.uuuuuu.....u.
.uyuuyu......u
.uykuyku.....u
.uuuauuu....uu
..uuuuu....uu.
..Nuuuuuuuuu..
.uNuuuuuuuuuN.
.uNuuuuuuuuNN.
.uNuuNuuuuuNN.
.uuNuuuNNuuuN.
..uu.uu..uuuu.`,
  frog: `
..............
..MM......MM..
.MwwM....MwwM.
.MwkMMMMMMkwM.
.MMMMMMMMMMMM.
MMMMMMMMMMMMmm
MkMMMMMMMMMkmm
MMkkkkkkkkkMmm
.MMMMMMMMMMmm.
mMoooooooooMmL
MMMooooooooMmm
MMmMooooooMmMm
MmLMMMmmMMLmmL
mm.mmm..mmm.mm`,
  mouse: `
..............
..............
..tt..........
.tVVt.........
.tVVttttt.....
.tttTTTTTtt...
ktTkTTTTTTTt..
VTTTTTTTTTTTt.
.TTTTTTTTTTTt.
..oooTTTTTTtt.
...V..V.V..t..
.wwwwwwwwwwwtt
.wBBBBBwBBBw..
.wwwwwwwwwwww.`,
  answer: `
..............
.CC.CC.CCCCCC.
.CC.CC.CCCCCC.
.CC.CC.....CC.
.CC.CC.....CC.
.CCCCC.CCCCCC.
.CCCCC.CCCCCC.
....CC.CC.....
....CC.CC.....
....CC.CCCCCC.
....CC.CCCCCC.
..............
.yyyyyyyyyyyy.
..............`,
  mirror: `
....GyyyyG....
...yYiiiiyG...
..yYiiwwiCyG..
..yiiwwiiCCG..
..yiwwiiiCCG..
..yiwiiiiCCG..
..yiiiiiCCCG..
..yiiiiCCCCG..
...yiiCCCCG...
....yyCCyG....
.....yyyG.....
......yG......
......yG......
.....yyyG.....`,
  key: `
..............
..............
..............
..yyyyy.......
.yYGGGyy......
.yG...yG......
.yG...yyyyyyyG
.yG...yyyyyyyG
.yG...yGG.yGyG
.yyyyyyG..yGyG
..yyyyG...yG..
..GGGG........
..............
..............`,
  cursed: `
.M..M....M....
...M...M...M..
.pPPPPPPPPPPn.
pPvvvvvvvvvvPn
pvvvMMMMMMvvPn
pvvMMMMMMMMvPn
pvvMkkMMkkMvPn
pvvMkkMMkkMvPn
pvvMMMkkMMMvPn
pvvvMMMMMMvvPn
pvvvMkMkMkvvPn
pvvvvvvvvvvvPn
pooooooooooooP
.nPPPPPPPPPPPn`,
  ice: `
...wwwwwwwww..
..wiiiiiiiiCc.
.wiwiiiiiiiCCc
.wwiaaaaaaRiCc
.wiiaAAAAaRiCc
.wiiaAaaaaRiCc
.wiiaAayyaRiCc
.wiiaAaaaaRwCc
.wiiaAaaaaRwCc
.wiiaoooooRiCc
.wiiraaaaaRiCc
.CiiiiiiiiiCCc
..CCCCCCCCCCc.
...c..c...c...`,
  checker: `
.e............
.ewwkkwwkkww..
.ewwkkwwkkwwk.
.ekkwwkkwwkkw.
.ekkwwkkwwkkw.
.ewwkkwwkkwwk.
.ewwkkwwkkwwk.
.ekkwwkkwwkkw.
.ekk..kkwwkk..
.e......ww....
.e............
.e............
.e............
.d............`,
  double: `
.aaaaaaa......
.aAAAAAaR.....
.aAyyyAaR.....
.aAAAAAaR.....
.aAAyCCCCCCC..
.aAAACiiiiiCc.
.aAAACiyyyiCc.
.aAAACiiiiiCc.
.aoooCiiyiiCc.
.raaaCiiiiiCc.
..rrrCiiiiiCc.
.....CoooooCc.
.....cCCCCCCc.
......cccccc..`,
  chain: `
.tTTTs........
tTssTTs.......
TS..tTS.......
TS.tTTTTs.....
tTsTSsTTTs....
.tTTTS..TS....
..ssTS..TTTTs.
....tTsTTSsTTs
.....tTTS..tTS
......sTS..tTS
.......tTsTTTs
........tTTTs.
.........sss..
..............`,
  balls: `
......aa......
.....aAAa.....
..CC..aa..yy..
.CiiC....yYYy.
..CC......yy..
..............
MM..........VV
Mw.........wVV
...oooooo.....
...okooko.....
.a.oooooo..a..
.aA.oaao..Aa..
..aAAooAAAa...
...aAAAAAa....`,
  pile: `
.....aaaa.....
.....rooR.....
....CCCCCC....
....coooooc...
...MMMMMM.....
...LooooL.....
....yyyyyyy...
....Gooooog...
..VVVVVVVV....
..PooooooP....
...aaaaaaaaa..
...rooooooor..
.CCCCCCCCCCCC.
.cooooooooooc.`,
  hand: `
.....oo.......
....oooB......
....oooB......
....oooB......
....oooB......
....ooooBoo...
....oooooooBoo
.oo.oooooooooo
.ooooooooooooo
..oooooooooooo
...oooooooooB.
....ooooooooB.
....aaaaaaaa..
....RRRRRRRR..`,
  coat: `
......VV......
.....VvvP.....
...VVv..vPP...
..VvvVyyVvvP..
.VvvvvyyvvvvP.
.VvPvvyyvvPvP.
.VvPvvyyvvPvP.
.VvPvvyyvvPvP.
.oo.vvyyvv.oo.
...VvvyyvvP...
...VvvyyvvP...
..VvvvyyvvvP..
..VvvvyyvvvP..
..yyyyyyyyyy..`,
  tent: `
.w..........w.
......A...w...
...w..Aa......
......e.......
.....eEa......
....aAAaR.....
...aAAoaaR....
...aAAokaaR...
..aAAoykaaR...
..aAAoykkaaR..
.aAAoyYykaaaR.
.aAAoyYykkaaR.
mMmMMyyMmMmMMm
LLmLLLLmLLLmLL`,
  calendar: `
.S..S..S..S...
wSwwSwwSwwSwww
aaaaaaaaaaaaaR
aaaaaaaaaaaaaR
wwwwwwwwwwwwwT
wMwMwMwMwMwMwT
wwwwwwwwwwwwwT
wMwMwMwMwMwMwT
wwwwwwwwwwwwwT
wMwMwMwMwMwMwT
wwwwwwwwwwwwwT
wMwMwMwMwywywT
wwwwwwwwwwwwwT
.TTTTTTTTTTTTT`,
  broken: `
..............
.aaaaa...aaaa.
aAAAAa..aAAAaR
aAAAa..aAAAAaR
aAAAAa..aAAAaR
aAAa...aAAAAaR
aAAAa...aAAAaR
aAAAAa.aAAAAaR
aAAa....aAAAaR
aAAAa..aAAAAaR
aAAAAa..aAAAaR
aooo...ooooooR
raaaa...raaaaR
..............`,
};

// ---------- frames ----------
// Four grades, easiest first. Each frame is 22 by 22 and is drawn by rule, with more trim the higher it goes.
//   l, m, d  the metal's light, middle and dark     f  the field behind the picture     j  jewels
const GRADES = [
  null,
  { name: "Bronze", l: "#dda467", m: "#a9713a", d: "#663f1c", f: "#2b2138", j: "#dda467" },
  { name: "Silver", l: "#e6edf7", m: "#9aa8c2", d: "#54617d", f: "#1c2c49", j: "#9fe3ee" },
  { name: "Gold", l: "#ffe9a0", m: "#f0b63c", d: "#946118", f: "#43182f", j: "#e8403f" },
  { name: "Mythic", l: "#e2c6ff", m: "#9a5cf0", d: "#4d2a97", f: "#120f38", j: "#62f0e0" },
];

// The frame's rows for a grade: l, m, d, f and j as above, and g and G for the gold trim on Mythic.
function frameRows(t) {
  const rows = [];
  for (let y = 0; y < 22; y++) {
    let r = "";
    for (let x = 0; x < 22; x++) {
      const X = Math.min(x, 21 - x),
        Y = Math.min(y, 21 - y),
        d = Math.min(X, Y) - (t < 3 ? 2 - (t - 1) : 1),
        lit = Y < X ? y < 11 : x < 11, // light comes from the top left
        corner = X + Y - 2 * (t < 3 ? 3 - t : 1);
      let c = ".";
      if (d >= 0 && corner >= (t === 1 ? 1 : 2)) {
        const band = 4 - (Math.min(X, Y) - d); // how wide the metal is here
        c =
          d >= band
            ? "f"
            : d === 0
              ? lit
                ? "l"
                : "d"
              : d === band - 1
                ? "d"
                : lit
                  ? "m"
                  : t > 1
                    ? "m"
                    : "d";
      }
      // studs on Silver
      if (t === 2 && X >= 2 && X <= 3 && Y >= 2 && Y <= 3) c = X + Y === 4 ? "l" : "m";
      // Gold and Mythic: points on the corners, and a jewel in the middle of each side
      if (t > 2) {
        if (X < 4 && Y < 4)
          c = X + Y === 6 ? "d" : X + Y >= 5 ? "m" : X === 0 && Y === 0 ? "." : X * Y ? "l" : "m";
        if (X === 2 && Y === 2) c = "j";
        const a = x > 10 ? x - 11 : 10 - x,
          b = y > 10 ? y - 11 : 10 - y;
        if (Y < 3 && a < 3 - (Y === 0 ? 1 : 0)) c = a === 0 && Y > 0 ? "j" : Y === 0 ? "l" : "m";
        if (t === 4 && X < 3 && b < 3 - (X === 0 ? 1 : 0)) c = b === 0 && X > 0 ? "j" : X === 0 ? "l" : "m";
      }
      // gold thread and a crown's points on Mythic
      if (t === 4) {
        if (d === 1 && c === "m" && X > 3 && Y > 3) c = lit ? "g" : "G";
        if (d === 1 && c === "m" && (X > 5 || Y > 5)) c = lit ? "g" : "G";
        if (y === 0 && (X === 5 || X === 7)) c = "g";
        if (c === "f" && (x * 7 + y * 13) % 29 === 0) c = "s"; // stars in the field
      }
      r += c;
    }
    rows.push(r);
  }
  return rows;
}
const FRAMES = [null, 1, 2, 3, 4].map((t) => t && frameRows(t));

// Not earned yet: the same picture in dim stone grays, so its shape still shows.
const dim = (hex, lo, hi) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)),
    k = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
  return `rgb(${lo.map((v, i) => Math.round(v + (hi[i] - v) * k)).join()})`;
};
const dimmed = (c) => dim(c, [46, 40, 50], [172, 162, 150]),
  GP_DIM = Object.fromEntries(Object.entries(GP).map(([k, c]) => [k, dimmed(c)]));

// A piece of gear cut to the 14 by 14 of a medal's picture, in the middle.
function prizeRows(g) {
  const art = g.small?.[0] || g.art,
    w = art[0].length,
    top = Math.max(0, Math.floor((14 - art.length) / 2));
  return Array.from({ length: 14 }, (_, y) =>
    Array.from({ length: 14 }, (_, x) => art[y - top]?.[x + Math.round((w - 14) / 2)] || ".").join(""),
  );
}

// Each class has seven of its own, which earn its Gold and Mythic gear: 3 books, 1,000 pages, a boss, 10 books, 5,000 pages, and
// for its second Gold set, 5 books and 2,500 pages.
// The letter is how that class's gear ids start, in classgear.js.
const CLASS_ACH = {
  Mage: [
    "m",
    "Hedge Wizard",
    "Spellbound",
    "Wyrmslayer",
    "Archmagus",
    "Weaver of Worlds",
    "Coven Member",
    "Ley Line Walker",
  ],
  Starfarer: [
    "f",
    "Escape Velocity",
    "Light Years",
    "First Contact",
    "Fleet Admiral",
    "Edge of the Universe",
    "Gravity Assist",
    "Deep Space",
  ],
  Sage: [
    "s",
    "Beginner’s Mind",
    "The Long Question",
    "Fear Conquered",
    "Philosopher King",
    "Out of the Cave",
    "Open Question",
    "Still Waters",
  ],
  Scholar: [
    "c",
    "Hypothesis",
    "Peer Reviewed",
    "Controlled Explosion",
    "Laureate",
    "Theory of Everything",
    "Field Work",
    "Double Blind",
  ],
  Chronicler: [
    "h",
    "Footnote",
    "Through the Ages",
    "Grave Matters",
    "Keeper of Ages",
    "Written in Stone",
    "Primary Source",
    "Long Memory",
  ],
  Bard: [
    "b",
    "Open Mic",
    "Standing Ovation",
    "Showstopper",
    "Virtuoso",
    "Legend Without End",
    "Crowd Favorite",
    "Second Act",
  ],
  Tactician: [
    "t",
    "Field Manual",
    "Long Campaign",
    "Decisive Victory",
    "Grand Strategist",
    "Total Command",
    "Promoted",
    "Supply Lines",
  ],
  Wanderer: [
    "w",
    "Off the Map",
    "The Scenic Route",
    "Big Game",
    "Pathfinder",
    "No Road Back",
    "Trail Marker",
    "Wide Horizon",
  ],
};

// A medal: the frame for its grade with its picture inside. A secret shows a question mark until it's earned.
function medal(a, px, on = a.on) {
  const g = GRADES[a.grade],
    show = on || !a.hidden,
    f = on
      ? { l: g.l, m: g.m, d: g.d, f: g.f, j: g.j, g: "#ffd76a", G: "#b98323", s: "#6f5cc4" }
      : {
          l: "#7a7078",
          m: "#5e555e",
          d: "#423b44",
          f: "#17131a",
          j: "#8c8288",
          g: "#6e656c",
          G: "#4e464f",
          s: "#17131a",
        },
    prize = a.pic.startsWith("gear:") && GEAR_BY[a.pic.slice(5)], // a class achievement shows the gear it earns
    pic = prize ? prizeRows(prize) : MEDAL_PICS[a.pic].trim().split("\n"),
    full = prize ? gearPal(prize) : GP,
    dull = prize ? Object.fromEntries(Object.entries(full).map(([k, c]) => [k, dimmed(c)])) : GP_DIM,
    rect = (rows, pal, ox, oy) =>
      pix(rows, pal, 1)
        .replace(/^<svg[^>]*>|<\/svg>$/g, "")
        .replace(/x="(\d+)" y="(\d+)"/g, (_, x, y) => `x="${+x + ox}" y="${+y + oy}"`);
  return `<svg class="pix medal" width="${22 * px}" height="${22 * px}" viewBox="0 0 22 22" shape-rendering="crispEdges" aria-hidden="true">${rect(FRAMES[a.grade], f, 0, 0)}${show ? rect(pic, on ? full : dull, 4, 4) : rect(QMARK, { a: "#8d98c4" }, 7, 6)}${on && a.grade === 4 ? `<g class="twinkle"><rect x="5" y="5" width="1" height="1" fill="#fff"/><rect x="16" y="15" width="1" height="1" fill="#fff"/></g><g class="twinkle late"><rect x="16" y="6" width="1" height="1" fill="#fff"/><rect x="5" y="16" width="1" height="1" fill="#fff"/></g>` : ""}</svg>`;
}
const QMARK = [
  ".aaaaaa.",
  "aaaaaaaa",
  "aa....aa",
  "......aa",
  "....aaaa",
  "...aaa..",
  "...aa...",
  "........",
  "...aa...",
  "...aa...",
];

// ---------- the list ----------
// Works out every achievement. x is what rpgState() has already counted.
// Each line: id, name, what to do, picture, grade, how far along, target. Never change an id: gear and saved logs use them.
function achievements(x) {
  const { all, done, ws, day, keys, pages, best, reviews, mastered, lvl, qDone, weeks, st, skills } = x,
    r = settings.rpg || {},
    out = [];
  let group = "",
    hidden = false;
  const add = (id, name, desc, pic, grade, have, n = 1, hint = "") =>
      out.push({
        id,
        name,
        desc,
        pic,
        grade,
        group,
        hidden,
        hint,
        n,
        have: Math.min(n, Math.floor(+have || 0)),
        on: +have >= n,
      }),
    most = (l) => Math.max(0, ...l),
    count = (l, f) => {
      const m = {};
      for (const v of l) if (f(v)) m[f(v)] = (m[f(v)] || 0) + 1;
      return most(Object.values(m));
    },
    longBook = most(done.map((b) => b.pages || 0));
  // series: how many you finished and how many there are
  const bySeries = {};
  for (const b of all) if (b.series) (bySeries[b.series] = bySeries[b.series] || []).push(b);
  const sd = Object.values(bySeries).map((m) => [m.filter((b) => b.status === "done").length, m.length]),
    saga = sd.filter((s) => s[1] >= 5).sort((a, b) => b[0] / b[1] - a[0] / a[1])[0] || [0, 5];
  // pages by week (from Sunday) and by weekend (from Saturday)
  const wk = {},
    we = {},
    months = {};
  for (const k of keys) {
    const d = fromKey(k),
      w = d.getDay();
    const s = key(addDays(d, -w));
    wk[s] = (wk[s] || 0) + day[k].p;
    if (w === 6 || w === 0) {
      const sat = w === 6 ? k : key(addDays(d, -1));
      we[sat] = (we[sat] || 0) + day[k].p;
    }
    months[k.slice(0, 7)] = (months[k.slice(0, 7)] || 0) + 1;
  }
  // monsters met and beaten
  const log = beastLog();
  let kills = 0,
    bosses = 0;
  for (const [k, l] of log)
    for (const m of l)
      if (m.st === "won") {
        kills++;
        if (BEAST[k][3]) bosses++;
      }
  const kinds = [...log.values()].filter((l) => l.length).length;

  group = "Books";
  add("first", "First Blood", "Finish a book", "book", 1, done.length);
  add("five", "Party of Five", "Finish 5 books", "stack", 1, done.length, 5);
  add("ten", "Shelf Raider", "Finish 10 books", "shelf", 2, done.length, 10);
  add("b25", "Dragon’s Hoard", "Finish 25 books", "chest", 3, done.length, 25);
  add("b50", "Living Library", "Finish 50 books", "tower", 3, done.length, 50);
  add("b100", "Wyrm of the Archive", "Finish 100 books", "hoard", 4, done.length, 100);
  add("giant", "Giant Killer", "Finish a book of 500 pages or more", "club", 2, longBook, 500);
  add("tome", "Tome Slayer", "Finish a book of 1,000 pages or more", "tome", 3, longBook, 1000);
  add(
    "titan",
    "Titanfall",
    "Finish 3 books of 1,000 pages or more",
    "titan",
    4,
    done.filter((b) => b.pages >= 1000).length,
    3,
  );
  add("tri", "Trilogy Complete", "Finish 3 books in one series", "trio", 2, most(sd.map((s) => s[0])), 3);
  add("saga", "Saga Master", "Finish a whole series of 5 or more books", "banner", 3, saga[0], saga[1]);
  add("epic", "The Long Saga", "Finish 10 books in one series", "epic", 4, most(sd.map((s) => s[0])), 10);
  add(
    "loyal",
    "Sworn Reader",
    "Finish 5 books by one author",
    "portrait",
    2,
    count(done, (b) => b.author),
    5,
  );
  add("multi", "Multiclass", "Finish books in 4 genres", "masks", 2, new Set(done.map(genreOf)).size, 4);
  add(
    "poly",
    "Jack of All Tomes",
    "Finish books in 7 genres",
    "prism",
    3,
    new Set(done.map(genreOf)).size,
    7,
  );
  add("critic", "Critic’s Quill", "Write 5 reviews", "quill", 1, reviews, 5);
  add("judge", "The High Critic", "Write 25 reviews", "throne", 3, reviews, 25);
  add(
    "perfect",
    "Flawless Victory",
    "Give a book a 10",
    "heart",
    1,
    done.some((b) => b.score === 10),
  );
  add(
    "retreat",
    "Tactical Retreat",
    "Quit a book that isn’t working",
    "flag",
    1,
    all.filter((b) => b.status === "dnf").length,
  );

  group = "Pages";
  add("p500", "Page Turner", "Read 500 pages", "open", 1, pages, 500);
  add("p1k", "Thousand Steps", "Read 1,000 pages", "boots", 1, pages, 1000);
  add("p5k", "Long Road", "Read 5,000 pages", "road", 2, pages, 5000);
  add("p10k", "Epic Journey", "Read 10,000 pages", "ship", 3, pages, 10000);
  add("p25k", "The Summit", "Read 25,000 pages", "mountain", 4, pages, 25000);
  add("p50k", "Around the World", "Read 50,000 pages", "globe", 4, pages, 50000);
  add("d50", "Critical Hit", "Read 50 pages in one day", "dagger", 1, best, 50);
  add("d100", "Overkill", "Read 100 pages in one day", "swords", 2, best, 100);
  add("d200", "Berserker", "Read 200 pages in one day", "greatsword", 3, best, 200);
  add("d300", "Extinction Event", "Read 300 pages in one day", "meteor", 4, best, 300);
  add("w300", "Forced March", "Read 300 pages in one week", "drum", 2, most(Object.values(wk)), 300);

  group = "Habit";
  add("s3", "Kindling", "Read 3 days in a row", "ember", 1, st.best, 3);
  add("s7", "Campfire", "Read 7 days in a row", "campfire", 1, st.best, 7);
  add("s14", "Keeper of the Flame", "Read 14 days in a row", "brazier", 2, st.best, 14);
  add("s30", "Eternal Flame", "Read 30 days in a row", "bonfire", 3, st.best, 30);
  add("s100", "Phoenix", "Read 100 days in a row", "phoenix", 4, st.best, 100);
  add("s365", "The Unsetting Sun", "Read every day for a year", "sun", 4, st.best, 365);
  add("t25", "Regular", "Read on 25 different days", "candle", 1, keys.length, 25);
  add("t100", "Centurion", "Read on 100 different days", "century", 2, keys.length, 100);
  add("t365", "Castle of Days", "Read on 365 different days", "castle", 3, keys.length, 365);

  group = "Words";
  add("w10", "Word Hunter", "Collect 10 new words", "gem", 1, ws.length, 10);
  add("w50", "Lexicon", "Collect 50 new words", "cluster", 2, ws.length, 50);
  add("w200", "Heart of the Mine", "Collect 200 new words", "crystal", 3, ws.length, 200);
  add("w500", "Speaker of Names", "Collect 500 new words", "spellbook", 4, ws.length, 500);
  add("m25", "Wordsmith", "Master 25 words in practice", "inkwell", 2, mastered, 25);
  add("m100", "Runekeeper", "Master 100 words in practice", "rune", 3, mastered, 100);
  add("made", "World Builder", "Save 5 made-up words", "wand", 1, ws.filter((w) => w.made).length, 5);

  group = "Quests and levels";
  add("q1", "Quest Taker", "Complete a weekly quest", "scroll", 1, qDone);
  add("q10", "Guild Member", "Complete 10 weekly quests", "sealed", 2, qDone, 10);
  add("q50", "Guild Champion", "Complete 50 weekly quests", "trophy", 3, qDone, 50);
  const clears = weeks.filter((w) => w.q.every((q) => q.have >= q.n)).length;
  add("clear", "Full Clear", "Complete all 3 quests in one week", "star", 2, clears);
  add("clear5", "The Grail", "Complete all 3 quests in 5 different weeks", "chalice", 3, clears, 5);
  add("l5", "Apprenticed", "Reach level 5", "star1", 1, lvl, 5);
  add("l10", "Double Digits", "Reach level 10", "star2", 2, lvl, 10);
  add("l20", "Decorated", "Reach level 20", "star3", 3, lvl, 20);
  add("l35", "Among the Stars", "Reach level 35", "comet", 4, lvl, 35);
  add("spec", "Specialist", "Reach level 5 in one skill", "target", 2, most(skills.map((s) => s.l)), 5);
  add(
    "round",
    "Well Rounded",
    "Reach level 3 in 4 skills",
    "compass",
    3,
    skills.filter((s) => s.l >= 3).length,
    4,
  );

  group = "Monsters and gear";
  add("k10", "Monster Hunter", "Beat 10 monsters", "skull", 1, kills, 10);
  add("k50", "Bone Collector", "Beat 50 monsters", "skulls", 2, kills, 50);
  add("k150", "Reaper", "Beat 150 monsters", "reaper", 3, kills, 150);
  add("z25", "Field Notes", "Meet 25 kinds of monster", "eyebook", 2, kinds, 25);
  add("z97", "Complete Bestiary", `Meet all ${BEASTS.length} monsters`, "dragon", 4, kinds, BEASTS.length);
  add("boss1", "Boss Slayer", "Beat a boss", "horns", 1, bosses);
  add("boss10", "Demon’s Bane", "Beat 10 bosses", "demon", 3, bosses, 10);
  add("boss25", "Kingslayer", "Beat 25 bosses", "dragonhead", 4, bosses, 25);
  const gearAt = out.length; // the gear ones go here, once everything gear depends on is counted

  group = "Friends";
  add("party", "Party Up", "Add a friend", "friends", 1, !!r.friend);
  add(
    "rec",
    "Word of Mouth",
    "Recommend a book to friends",
    "horn",
    1,
    all.some((b) => b.rec),
  );

  // Secrets. The last part is the riddle shown until it's found.
  group = "Secrets";
  hidden = true;
  const on = (f) => keys.some(f),
    exactly = (n) => on((k) => Math.round(day[k].p) === n),
    took = (b) => (b.started && b.finished ? daysBetween(b.started, b.finished) : null),
    secret = (id, name, desc, pic, grade, have, hint) => add(id, name, desc, pic, grade, have, 1, hint);
  secret("owl", "Night Owl", "Log pages between midnight and 4 a.m.", "owl", 1, !!r.owl, "Who’s still up?");
  secret(
    "early",
    "Dawn Patrol",
    "Log pages between 5 and 7 a.m.",
    "sunrise",
    1,
    !!r.early,
    "Beat the sun to it.",
  );
  secret(
    "wind",
    "Second Wind",
    "Come back after two weeks away",
    "ash",
    1,
    keys.some((k, i) => i && daysBetween(keys[i - 1], k) >= 14),
    "Even cold ashes can catch.",
  );
  secret(
    "dual",
    "Dual Wield",
    "Read 2 books in one day",
    "daggers",
    1,
    on((k) => day[k].b.size > 1),
    "One for each hand.",
  );
  secret(
    "one",
    "Just One Page",
    "Read exactly 1 page in a day",
    "mouse",
    1,
    exactly(1),
    "The smallest step still counts.",
  );
  secret(
    "tiny",
    "Pocket Dungeon",
    "Finish a book under 100 pages",
    "key",
    1,
    done.some((b) => b.pages && b.pages < 100),
    "Good things come in small spines.",
  );
  secret(
    "harsh",
    "Cursed Tome",
    "Give a book a 1",
    "cursed",
    1,
    done.some((b) => b.score === 1),
    "Some books deserve it.",
  );
  secret(
    "chain",
    "No Rest for the Wicked",
    "Start a new book the day you finish another",
    "chain",
    1,
    done.some((b) => b.finished && all.some((o) => o !== b && o.started === b.finished)),
    "Close one door, open the next.",
  );
  secret(
    "juggle",
    "Fool’s Juggle",
    "Have 5 books going at once",
    "balls",
    1,
    all.filter((b) => b.status === "reading").length >= 5,
    "Surely one more won’t hurt.",
  );
  secret(
    "poke",
    "Stop Poking Me",
    "Poke a monster 25 times in a row",
    "hand",
    1,
    !!r.poke,
    "It has feelings, you know.",
  );
  secret(
    "ny",
    "New Chapter",
    "Read on New Year’s Day",
    "firework",
    1,
    on((k) => k.endsWith("-01-01")),
    "A fresh page for a fresh start.",
  );
  secret(
    "hallow",
    "Things That Go Bump",
    "Read on Halloween",
    "pumpkin",
    1,
    on((k) => k.endsWith("-10-31")),
    "Trick or read.",
  );
  secret(
    "snow",
    "The Longest Night",
    "Read on December 21",
    "snow",
    1,
    on((k) => k.endsWith("-12-21")),
    "When the dark lasts longest.",
  );
  secret(
    "speed",
    "Speedrun",
    "Finish a book within 3 days of starting it",
    "bolt",
    2,
    done.some((b) => Object.keys(b.reads || {}).length && took(b) != null && took(b) < 3),
    "Blink and it’s over.",
  );
  secret(
    "pile",
    "Mount Unread",
    "Keep 100 books in Up next",
    "pile",
    2,
    all.filter((b) => b.status === "want").length >= 100,
    "The pile only grows.",
  );
  secret(
    "style",
    "Dressed to Kill",
    "Wear a hat, a robe, a weapon and a companion",
    "coat",
    2,
    [settings.rpg?.kit?.on, ...Object.values(settings.rpg?.kit?.by || {})].some((k) =>
      ["hat", "robe", "held", "pet"].every((slot) => cleanKit(k)[slot]),
    ),
    "Look the part.",
  );
  secret(
    "answer",
    "The Answer",
    "Read exactly 42 pages in a day",
    "answer",
    2,
    exactly(42),
    "Life, the universe, and so on.",
  );
  secret(
    "fri13",
    "Unlucky for Some",
    "Read on a Friday the 13th",
    "cat",
    2,
    on((k) => k.endsWith("-13") && fromKey(k).getDay() === 5),
    "Mind the black cat.",
  );
  secret(
    "photo",
    "Photo Finish",
    "Finish a book on December 31",
    "checker",
    2,
    done.some((b) => (b.finished || "").endsWith("-12-31")),
    "Right down to the wire.",
  );
  secret(
    "tent",
    "Weekend Warrior",
    "Read 100 pages over one weekend",
    "tent",
    2,
    most(Object.values(we)) >= 100,
    "Cancel your plans.",
  );
  secret(
    "broken",
    "Sunk Cost",
    "Quit a book past the halfway point",
    "broken",
    2,
    all.some((b) => b.status === "dnf" && totalOf(b) && b.current / totalOf(b) >= 0.5),
    "It’s never too late to walk away.",
  );
  secret(
    "double",
    "Double Kill",
    "Finish 2 books on the same day",
    "double",
    3,
    count(done, (b) => b.finished) >= 2,
    "Two birds, one evening.",
  );
  secret(
    "cold",
    "Cold Case",
    "Finish a book a year after starting it",
    "ice",
    3,
    done.some((b) => took(b) >= 365),
    "It waited for you.",
  );
  secret(
    "mirror",
    "Mirror, Mirror",
    "Read a number of pages, 101 or more, that is the same backwards",
    "mirror",
    3,
    on((k) => {
      const n = String(Math.round(day[k].p));
      return +n > 100 && n === [...n].reverse().join("");
    }),
    "The same coming and going.",
  );
  secret(
    "month",
    "Perfect Month",
    "Read every day of a calendar month",
    "calendar",
    3,
    Object.entries(months).some(([m, n]) => n === new Date(+m.slice(0, 4), +m.slice(5), 0).getDate()),
    "Not one square left empty.",
  );
  secret(
    "leap",
    "Leap of Faith",
    "Read on February 29",
    "frog",
    4,
    on((k) => k.endsWith("-02-29")),
    "Not this year. Maybe not next year.",
  );

  // seven for each class
  const classAt = out.findIndex((a) => a.group === "Friends");
  const classFrom = out.length;
  group = "Classes";
  hidden = false;
  for (const [cls, [k, ...names]] of Object.entries(CLASS_ACH)) {
    const genre = genreFor(cls),
      other = genre === "Other",
      g = genre.toLowerCase(),
      mine = done.filter((b) => classFor(b) === cls).length,
      read = keys.reduce(
        (sum, d) => sum + Object.entries(day[d].g).reduce((a, [x, p]) => a + (classOf(x) === cls ? p : 0), 0),
        0,
      ),
      won = [...log].some(([m, l]) => BEAST[m][3] && l.some((x) => x.st === "won" && classFor(x.b) === cls)),
      pet = MORE_PETS.find((p) => p.how[1] === "cb" + cls).id,
      finish = (n) => (other ? `Finish ${n} books in other genres` : `Finish ${n} ${g} books`),
      readIt = (n) => (other ? `Read ${n} pages in other genres` : `Read ${n} pages of ${g}`);
    add("c3" + cls, names[0], finish(3), `gear:${k}3_hat`, 2, mine, 3);
    add("cp" + cls, names[1], readIt("1,000"), `gear:${k}3_wep`, 3, read, 1000);
    add(
      "cb" + cls,
      names[2],
      other ? "Beat a boss in another genre" : `Beat a boss in a ${g} book`,
      "gear:" + pet,
      3,
      won,
    );
    add("c5" + cls, names[5], finish(5), `gear:${k}7_hat`, 3, mine, 5);
    add("cq" + cls, names[6], readIt("2,500"), `gear:${k}7_wep`, 3, read, 2500);
    add("c10" + cls, names[3], finish(10), `gear:${k}4_wep`, 4, mine, 10);
    add("c5k" + cls, names[4], readIt("5,000"), `gear:${k}4_arm`, 4, read, 5000);
  }
  out.splice(classAt, 0, ...out.splice(classFrom)); // listed before Friends

  // gear is earned from the ones above, so it's counted last
  const mine = gearState({ lvl, skills, ach: out }).filter((g) => g.own),
    anyone = (g) => !g.cls && g.slot !== "pet",
    shared = GEAR.filter(anyone).length;
  group = "Monsters and gear";
  hidden = false;
  add("g8", "Well Equipped", "Earn 8 pieces of gear", "armor", 1, mine.length, 8);
  add("g20", "Full Plate", "Earn 20 pieces of gear", "knight", 3, mine.length, 20);
  add(
    "g32",
    "Royal Armory",
    `Earn all ${shared} hats, robes and weapons that every class can use`,
    "king",
    4,
    mine.filter(anyone).length,
    shared,
  );
  out.splice(gearAt, 0, ...out.splice(-3));
  return out;
}

// ---------- the page on Hero ----------
// rPick (rpg.js) is the one that was tapped.
const closest = (l) =>
  l.filter((a) => !a.on && !a.hidden).sort((a, b) => b.have / b.n - a.have / a.n || a.grade - b.grade);
const howFar = (a) => `${a.have.toLocaleString()} of ${a.n.toLocaleString()}`;

// Medals four to a row. where is "a" in the whole list, which has names, "l" for the latest and "n" for the closest.
// The details of the one tapped open right under its row.
function medalGrid(l, where) {
  let h = "";
  l.forEach((a, i) => {
    const known = a.on || !a.hidden,
      open = rPick === where + a.id;
    h += `<button type="button" class="medalbox ${a.on ? "on" : ""}" data-g="ach" data-id="${where + a.id}" aria-expanded="${open}" aria-label="${known ? esc(a.name) : "Secret achievement"}, ${GRADES[a.grade].name}${a.on ? ", earned" : ""}">${medal(a, 3)}${where === "a" ? `<small>${known ? esc(a.name) : "???"}</small>` : ""}${where === "n" && a.n > 1 ? `<i class="mbar"><u style="width:${(a.have / a.n) * 100}%"></u></i>` : ""}</button>`;
    if (i % 4 === 3 || i === l.length - 1) {
      const p = l.slice(i - (i % 4), i + 1).find((x) => rPick === where + x.id);
      if (p) h += medalInfo(p);
    }
  });
  return `<div class="medals">${h}</div>`;
}
function medalInfo(a) {
  const known = a.on || !a.hidden;
  return `<div class="medalinfo" role="status">${known ? `<button type="button" class="medalzoom" data-cu="ach" data-id="${a.id}" aria-label="Close-up of ${esc(a.name)}">${medal(a, 4)}${ZOOM}</button>` : medal(a, 4)}<div><b>${known ? esc(a.name) : "???"}</b><small class="gr${a.grade}">${GRADES[a.grade].name}${a.hidden ? " secret" : ""}</small><p>${known ? esc(a.desc) : `“${esc(a.hint)}”`}</p>${a.on ? `<small>Earned ✓</small>` : known && a.n > 1 ? `${seg(a.have, a.n)}<small>${howFar(a)}</small>` : ""}</div></div>`;
}

// The ways to sort the full list. The choice is remembered on this device.
const ACH_SORTS = {
  type: "Type",
  close: "Closest to done",
  hard: "Hardest first",
  easy: "Easiest first",
  latest: "Latest earned",
};
let achSort = "type";
try {
  const k = localStorage.getItem("reading-ach-sort");
  if (Object.hasOwn(ACH_SORTS, k)) achSort = k;
} catch (_) {}

// The list as [heading, achievements] pairs for the chosen sort. order is the ids in the order they were earned.
function achSorted(all, order) {
  const on = all.filter((a) => a.on),
    late = [...on].sort((a, b) => order.indexOf(b.id) - order.indexOf(a.id)),
    near = closest(all),
    secret = all.filter((a) => !a.on && a.hidden);
  if (achSort === "close")
    return [
      ["Still to earn", near],
      ["Secrets", secret],
      ["Earned", late],
    ];
  if (achSort === "latest")
    return [
      ["Earned", late],
      ["Still to earn", near],
      ["Secrets", secret],
    ];
  if (achSort === "type")
    return [...new Set(all.map((a) => a.group))].map((g) => {
      const l = all.filter((a) => a.group === g);
      return [g, g === "Secrets" ? [...l.filter((a) => a.on), ...l.filter((a) => !a.on)] : l];
    });
  // by grade: earned ones first in each, then the closest, then secrets
  return (achSort === "hard" ? [4, 3, 2, 1] : [1, 2, 3, 4]).map((t) => [
    GRADES[t].name,
    [...late, ...near, ...secret].filter((a) => a.grade === t),
  ]);
}
document.addEventListener("change", (e) => {
  if (e.target.id !== "achSort") return;
  achSort = e.target.value;
  rPick = null;
  try {
    localStorage.setItem("reading-ach-sort", achSort);
  } catch (_) {}
  render();
});

// The four latest and the four closest first, then the whole list. Names show in the details, and in the whole list.
function renderAwards() {
  const s = rpgState(),
    got = s.ach.filter((a) => a.on),
    // announced in the order they were earned, so the end of that list is the latest
    order = settings.rpg?.ach || [],
    latest = [...got].sort((a, b) => order.indexOf(b.id) - order.indexOf(a.id)).slice(0, 4),
    near = closest(s.ach).slice(0, 4);
  let h = `<section class="win"><div class="wh"><h2>Achievements</h2><span>${got.length} of ${s.ach.length}</span></div><div class="grades">${[
    1, 2, 3, 4,
  ]
    .map((t) => {
      const l = s.ach.filter((a) => a.grade === t);
      return `<span><b class="gr${t}">${GRADES[t].name}</b>${l.filter((a) => a.on).length} of ${l.length}</span>`;
    })
    .join("")}</div>`;
  if (latest.length) h += `<div class="wh sub"><h3>Latest</h3></div>${medalGrid(latest, "l")}`;
  if (near.length) h += `<div class="wh sub"><h3>Closest</h3></div>${medalGrid(near, "n")}`;
  h += `</section><section class="win" id="achWin"><div class="wh"><h2>All achievements</h2></div><label class="achsort">Sort by <select id="achSort">${Object.entries(
    ACH_SORTS,
  )
    .map(([k, t]) => `<option value="${k}" ${k === achSort ? "selected" : ""}>${t}</option>`)
    .join("")}</select></label>`;
  for (const [name, l] of achSorted(s.ach, order))
    if (l.length)
      h += `<div class="wh sub"><h3>${name}</h3><span>${l.filter((a) => a.on).length} of ${l.length}</span></div>${medalGrid(l, "a")}`;
  paint(document.getElementById("v-awards"), h + "</section>");
}

// The list's number. Raise it when adding several at once, so people get one message and not a pile of them.
const ACH_SET = 4;
const achPop = (a) =>
  pop({
    big: a.grade > 2,
    snd: a.grade > 2 ? "level" : "achievement",
    head: a.name,
    text: `${GRADES[a.grade].name}: ${a.desc}`,
    art: medal(a, 3, true),
  });

// ---------- things to notice as they happen ----------
// Some can't be worked out from the log, so they leave a mark: settings.rpg.owl, early, poke and friend.
function achMark(k) {
  if (lab || settings.rpg?.[k]) return;
  settings.rpg = { ...(settings.rpg || {}), [k]: true };
  persistSettings();
}
let pokes = 0,
  poked = null;
function countPoke(id) {
  pokes = poked === id ? pokes + 1 : 1;
  poked = id;
  if (pokes === 25) {
    achMark("poke");
    rpgCheck();
  }
}
