/* השירים והקולות של הקהל. משותף לצעדה ולמשחק */
"use strict";
const BEAT = 0.56;                                       // קצב התוף בשניות
/* שירים מקוריים של המשחק. ליד כל שורה כתוב איך הוגים אותה: הברה אחרי הברה, אות גדולה היא הדגשה (sing.js שר לפי זה) */
const TOWN = {
  "הפועל באר שבע": ["באר שבע", "be er SHE va"], "מכבי תל אביב": ["תל אביב", "tel a VIV"], "הפועל תל אביב": ["תל אביב", "tel a VIV"], "מכבי חיפה": ["חיפה", "xey FA"], "בית\"ר ירושלים": ["ירושלים", "ye ru sha LA yim"],
  "מכבי נתניה": ["נתניה", "ne TA nya"], "בני סכנין": ["סכנין", "sax NIN"], "הפועל חיפה": ["חיפה", "xey FA"], "מכבי פתח תקווה": ["פתח תקווה", "PE tax TIK va"], "הפועל פתח תקווה": ["פתח תקווה", "PE tax TIK va"],
  "הפועל רמת גן": ["רמת גן", "ra mat GAN"], "עירוני קריית שמונה": ["קריית שמונה", "kir yat SHMO na"], "הפועל ירושלים": ["ירושלים", "ye ru sha LA yim"], "עירוני טבריה": ["טבריה", "tve RYA"]
}[team];
const CREW = { "אולטרא סאוט": "UL tra SA ut", "מכבי פנאטיקס": "ma KA bi fa NA tiks", "אולטראס הפועל": "UL tras ha po EL", "הקופים הירוקים": "ha ko FIM ha ye ru KIM", "אולטראס חיפה": "UL tras xey FA", "לה פמיליה": "la fa MI lya", "ואטוס לוקוס": "VA tos LO kos", "אולטראס סכנין": "UL tras sax NIN", "גייט 5": "GEYT FAYV", "KIB": "key ay BI", "החזית הכחולה": "ha xa ZIT ha kxu LA", "הבריגדה": "ha bri GA da" }[ORG];
const PLACE = TOWN[0], [P_, p_] = TOWN, [W_, w_] = CREW ? [ORG, CREW] : TOWN;
const song_ = (name, tune, ...l) => ({ name, tune, lines: l.map(x => x[0]), say: l.map(x => x[1]) });
const TUNES = [[0, 0, 3, 5, 5, 3, 0, 0], [0, 3, 5, 7, 5, 3, 2, 0], [7, 7, 5, 3, 5, 5, 3, 0], [0, 5, 7, 7, 0, 5, 7, 7], [5, 5, 3, 0, 3, 5, 3, 0], [0, 2, 3, 0, 5, 3, 2, 0], [3, 3, 5, 3, 0, 0, 2, 0], [0, 0, 5, 5, 7, 5, 3, 5], [5, 7, 8, 7, 5, 3, 2, 0]];
/* שני שירים לכל ארגון, רק שלו */
const THEIRS = {
  "הפועל באר שבע": [
    song_("רוח מהמדבר", TUNES[7], ["רוח באה מהמדבר", "RU ax BA a me ha mid BAR"], ["מביאה את השיר", "me vi A et ha SHIR"], ["מדרום ועד צפון", "mi da ROM ve AD tsa FON"], ["כל הארץ תכיר!", "KOL ha A rets ta KIR"]),
    song_("אדום על החול", TUNES[8], ["אדום על החול, לבן על הלב", "a DOM al ha XOL la VAN al ha LEV"], ["ארבעים מעלות, אף אחד לא עוזב", "ar ba IM ma a LOT AF e XAD lo o ZEV"], ["השמש יורדת, התוף מתעורר", "ha SHE mesh yo RE det ha TOF mit o RER"], ["באר שבע שרה יותר!", "be er SHE va SHA ra yo TER"])],
  "מכבי תל אביב": [
    song_("צהוב בלילה", TUNES[8], ["צהוב בלילה, כחול בים", "tsa HOV ba LAY la ka XOL ba YAM"], ["תשעים דקות, כולם", "tish IM da KOT ku LAM"], ["השיר הזה עובר ברחוב", "ha SHIR ha ZE o VER ba re XOV"], ["עד שהעיר קמה איתנו!", "AD she ha IR KA ma i TA nu"]),
    song_("הקו האחרון", TUNES[7], ["עולים על הקו האחרון", "o LIM al ha KAV ha a xa RON"], ["הנהג כבר שר איתנו", "ha ne HAG KVAR SHAR i TA nu"], ["צעיף צהוב על החלון", "tsa IF tsa HOV al ha xa LON"], ["וכל הדרך שלנו!", "ve XOL ha DE rex she LA nu"])],
  "הפועל תל אביב": [
    song_("שער חמש", TUNES[7], ["שער חמש, כולם לקום", "SHA ar xa MESH ku LAM la KUM"], ["האדום הזה לא נרדם", "ha a DOM ha ZE lo nir DAM"], ["מבלומפילד ועד הים", "mi BLUM fild ve AD ha YAM"], ["שרים בלילה וביום!", "sha RIM ba LAY la u va YOM"]),
    song_("מהמשמרת ליציע", TUNES[2], ["מהמשמרת ליציע", "me ha mish ME ret la ya TSI a"], ["חולצה אדומה על הכתף", "xul TSA a du MA al ha ka TEF"], ["סבא שר ואבא שר", "SA ba SHAR ve A ba SHAR"], ["ועכשיו תורי, בלי סוף!", "ve ax SHAV to RI bli SOF"])],
  "מכבי חיפה": [
    song_("מהכרמל לים", TUNES[8], ["ירוק יורד מהכרמל", "ya ROK yo RED me ha kar MEL"], ["עד הגלים שבמפרץ", "AD ha ga LIM she ba mif RATS"], ["חיפה שרה, מי שואל", "xey FA SHA ra MI sho EL"], ["למה כל הצפון רץ!", "LA ma KOL ha tsa FON RATS"]),
    song_("אלף מדרגות", TUNES[7], ["אלף מדרגות בעיר", "E lef mad re GOT ba IR"], ["ובכל אחת יש שיר", "u ve XOL a XAT yesh SHIR"], ["עולים, יורדים, לא עוצרים", "o LIM yor DIM lo ots RIM"], ["ירוק בלב, ירוק בקיר!", "ya ROK ba LEV ya ROK ba KIR"])],
  "בית\"ר ירושלים": [
    song_("העיר על ההר", TUNES[8], ["העיר על ההר מתעוררת", "ha IR al ha HAR mit o RE ret"], ["צהוב שחור על הגב", "tsa HOV sha XOR al ha GAV"], ["הרוח קרה, השיר חם", "ha RU ax ka RA ha SHIR XAM"], ["ירושלים, עכשיו!", "ye ru sha LA yim ax SHAV"]),
    song_("מהשוק עד טדי", TUNES[7], ["מהשוק עד טדי ברגל", "me ha SHUK ad TE di ba RE gel"], ["עם שקית של גרעינים", "im sa KIT shel gar i NIM"], ["מי שאיבד את הקול אתמול", "MI she i BED et ha KOL et MOL"], ["שר היום כמו מאה איש!", "SHAR ha YOM kmo ME a ISH"])],
  "מכבי נתניה": [
    song_("עיר של גלים", TUNES[7], ["הגל עולה, הגל יורד", "ha GAL o LE ha GAL yo RED"], ["נתניה פה, כמו תמיד", "ne TA nya PO kmo ta MID"], ["צהוב שחור על כל החוף", "tsa HOV sha XOR al KOL ha XOF"], ["שרים עד שהבוקר מגיע!", "sha RIM ad she ha BO ker ma GI a"]),
    song_("מלח בשיער", TUNES[2], ["מלח בשיער, חול בנעליים", "ME lax ba se AR XOL ba na a LA yim"], ["ישר מהים ליציע", "ya SHAR me ha YAM la ya TSI a"], ["תנו לתוף לדבר בינתיים", "TNU la TOF le da BER bey na TA yim"], ["הקול שלנו מגיע!", "ha KOL she LA nu ma GI a"])],
  "בני סכנין": [
    song_("בין ההרים", TUNES[8], ["בין ההרים יש עיר אחת", "BEYN he ha RIM yesh IR a XAT"], ["וכל העיר במגרש", "ve XOL ha IR ba mig RASH"], ["אדום עולה, לבן עולה", "a DOM o LE la VAN o LE"], ["סכנין שרה, הלב רועש!", "sax NIN SHA ra ha LEV ro ESH"]),
    song_("קפה על האש", TUNES[7], ["הדלת פתוחה, הקפה על האש", "ha DE let ptu XA ha ka FE al ha ESH"], ["מי שבא אלינו, אורח", "MI she BA e LEY nu o RE ax"], ["אבל כשהתוף מתחיל לרעוש", "a VAL kshe ha TOF mat XIL lir OSH"], ["סכנין לא תברח!", "sax NIN LO tiv RAX"])],
  "הפועל חיפה": [
    song_("אדום על הנמל", TUNES[8], ["אדום על הנמל בלילה", "a DOM al ha na MEL ba LAY la"], ["מנוף מרים דגל ענק", "ma NOF me RIM DE gel a NAK"], ["מעטים? תקשיבו רגע", "me a TIM tak SHI vu RE ga"], ["הקול שלנו לא נשחק!", "ha KOL she LA nu lo nish XAK"]),
    song_("שער חמש", TUNES[7], ["שער חמש, פותחים גרון", "SHA ar xa MESH pot XIM ga RON"], ["אדום על המדרון", "a DOM al ha mid RON"], ["מי שבא פעם אחת", "MI she BA PA am a XAT"], ["נשאר עד היום האחרון!", "nish AR ad ha YOM ha a xa RON"])],
  "מכבי פתח תקווה": [
    song_("כחול ישן", TUNES[2], ["כחול ישן על החולצה", "ka XOL ya SHAN al ha xul TSA"], ["שסבא שלי תלה בארון", "she SA ba she LI ta LA ba a RON"], ["אם המושבות פה ביציע", "EM ha mo sha VOT PO ba ya TSI a"], ["שרה עד היום האחרון!", "SHA ra ad ha YOM ha a xa RON"]),
    song_("לא זזים", TUNES[3], ["הפסדנו? לא זזים", "hif SAD nu lo za ZIM"], ["ניצחנו? לא זזים", "ni TSAX nu lo za ZIM"], ["פתח תקווה על המפה", "PE tax TIK va al ha ma PA"], ["כחול לבן, לא זזים!", "ka XOL la VAN lo za ZIM"])],
  "הפועל פתח תקווה": [
    song_("קול אחד", TUNES[7], ["חזית אחת, קול אחד", "xa ZIT a XAT KOL e XAD"], ["כחול עד קצה הרחוב", "ka XOL ad ke TSE ha re XOV"], ["פתח תקווה שרה ביחד", "PE tax TIK va SHA ra be YA xad"], ["וזה נשמע ממש קרוב!", "ve ZE nish MA ma MASH ka ROV"]),
    song_("סיר על האש", TUNES[8], ["שבת בצהריים, סיר על האש", "sha BAT ba tso ho RA yim SIR al ha ESH"], ["אמא, אני כבר חוזר", "I ma a NI KVAR xo ZER"], ["רק עוד משחק, רק עוד שיר", "RAK od mis XAK RAK od SHIR"], ["וכבר שנה אני אומר!", "u XVAR sha NA a NI o MER"])],
  "הפועל רמת גן": [
    song_("עיר של תופים", TUNES[7], ["עיר של גנים ושל תופים", "IR shel ga NIM ve shel tu PIM"], ["רמת גן, קדימה", "ra mat GAN ka DI ma"], ["קטנים במפה, גדולים בקול", "kta NIM ba ma PA gdo LIM ba KOL"], ["אדום שחור, נשימה!", "a DOM sha XOR ne shi MA"]),
    song_("מאה איש", TUNES[3], ["מאה איש ותוף אחד", "ME a ISH ve TOF e XAD"], ["נשמעים כמו אלפיים", "nish ma IM kmo al PA yim"], ["מי שפה לא מתחרט", "MI she PO lo mit xa RET"], ["רמת גן, פעמיים!", "ra mat GAN pa a MA yim"])],
  "עירוני קריית שמונה": [
    song_("הכי צפון", TUNES[8], ["הכי צפון שאפשר", "ha XI tsa FON she ef SHAR"], ["השלג על ההר", "ha SHE leg al ha HAR"], ["קריית שמונה מחממת", "kir yat SHMO na me xa ME met"], ["את הלילה הקר!", "et ha LAY la ha KAR"]),
    song_("שלוש שעות נסיעה", TUNES[7], ["שלוש שעות באוטובוס", "sha LOSH sha OT ba O to bus"], ["תוף בין הרגליים", "TOF BEYN ha rag LA yim"], ["כחול לבן על החלון", "ka XOL la VAN al ha xa LON"], ["ושרים בינתיים!", "ve sha RIM bey na TA yim"])],
  "הפועל ירושלים": [
    song_("אדום על ההר", TUNES[8], ["אדום עולה על ההר", "a DOM o LE al ha HAR"], ["העיר הזאת גם שלנו", "ha IR ha ZOT GAM she LA nu"], ["בנינו קבוצה ביד", "ba NI nu kvu TSA ba YAD"], ["והיא של כולנו!", "ve HI shel ku LA nu"]),
    song_("קול מהסמטה", TUNES[7], ["קול עולה מהסמטה", "KOL o LE me ha sim TA"], ["שחור אדום על הצעיף", "sha XOR a DOM al ha tsa IF"], ["ירושלים, בואי איתנו", "ye ru sha LA yim BO i i TA nu"], ["הלילה אין עייף!", "ha LAY la EYN a YEF"])],
  "עירוני טבריה": [
    song_("רוח מהכינרת", TUNES[8], ["רוח באה מהכינרת", "RU ax BA a me ha ki NE ret"], ["כל הסירות על הגל", "KOL ha si ROT al ha GAL"], ["טבריה שרה, העיר בוערת", "tve RYA SHA ra ha IR bo E ret"], ["מי שישן, שיתרגל!", "MI she ya SHEN she yit ra GEL"]),
    song_("מתחת לפני הים", TUNES[7], ["מתחת לפני הים", "mi TA xat lif NEY ha YAM"], ["השיר שלנו גבוה", "ha SHIR she LA nu ga VO a"], ["חם פה תמיד, חם לכולם", "XAM po ta MID XAM le xu LAM"], ["טבריה, בלי לנוח!", "tve RYA bli la NU ax"])]
}[team];
/* שירים שכל היציעים בארץ שרים, עם שם העיר */
const SONGS = [...THEIRS,
  song_("מהרחוב עד השער", TUNES[0], ["מהרחוב ועד השער", "me ha re XOV ve AD ha SHA ar"], [`כל ${P_} יורדת`, `KOL ${p_} yo RE det`], ["מי שבא איתנו הלילה", "MI she BA i TA nu ha LAY la"], ["לא חוזר בשקט!", "LO xo ZER be SHE ket"]),
  song_("אף אחד לא לבד", TUNES[1], ["יד על הלב, יד באוויר", "YAD al ha LEV YAD ba a VIR"], [`${P_}, זה השיר`, `${p_} ZE ha SHIR`], ["תוף אחד וקול אחד", "TOF e XAD ve KOL e XAD"], ["אף אחד לא לבד!", "AF e XAD lo le VAD"]),
  song_("אבא לקח אותי", TUNES[2], ["אבא לקח אותי ביד", "A ba la KAX o TI ba YAD"], ["ליציע, בגיל שש", "la ya TSI a be GIL SHESH"], ["מאז עברו הרבה שנים", "me AZ av RU har BE sha NIM"], ["ואני עוד פה, רועש!", "va a NI od PO ro ESH"]),
  song_("מי הולך?", TUNES[3], ["מי הולך?  אנחנו!", "MI ho LEX a NAX nu"], ["לאן הולכים?  הביתה!", "le AN hol XIM ha BAY ta"], ["מי שר?  כולם!", "MI SHAR ku LAM"], ["עד מתי?  תמיד!", "AD ma TAY ta MID"]),
  song_("גשם או שמש", TUNES[4], ["גשם או שמש, בית או חוץ", "GE shem o SHE mesh BA yit o XUTS"], ["יש לנו שיר בכל מקום", "YESH LA nu SHIR be XOL ma KOM"], ["גם אם הטבלה הפוכה", "GAM im ha tav LA ha fu XA"], ["אנחנו באים מחר והיום!", "a NAX nu ba IM ma XAR ve ha YOM"]),
  song_("לה לה לה", TUNES[5], [`לה לה לה, ${P_}!`, `LA la LA ${p_}`], ["לה לה לה, קדימה!", "LA la LA ka DI ma"], ["לה לה לה, עוד פעם!", "LA la LA OD PA am"], [`לה לה לה, ${W_}!`, `LA la LA ${w_}`]),
  song_("הסבתא מהקומה השלישית", TUNES[6], ["סבתא מהקומה השלישית", "SAV ta me ha ko MA ha shli SHIT"], ["צועקת: תרדו לישון!", "tso E ket ter DU li SHON"], ["אמרנו לה: בואי למטה", "a MAR nu LA BO i le MA ta"], ["יש לך מקום ראשון!", "YESH LAX ma KOM ri SHON"])
];
function voices(notes, volume) {                         // מקהלה של גברים, כל אחד קצת אחרת
  if (!audio || muted) return; notes.forEach(([n, at, len]) => { for (let v = 0; v < 6; v++) { const t = audio.currentTime + at + Math.random() * 0.05, o = audio.createOscillator(), a = audio.createBiquadFilter(), g = audio.createGain(); o.type = "sawtooth"; const f = 130.8 * 2 ** (n / 12) * (v % 3 === 2 ? 0.5 : 1) * (0.984 + Math.random() * 0.032); o.frequency.setValueAtTime(f * 0.96, t); o.frequency.linearRampToValueAtTime(f, t + 0.08); a.type = "bandpass"; a.Q.value = 1.5; a.frequency.value = v % 2 ? 620 : 1050; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volume * 0.05, t + 0.06); g.gain.setValueAtTime(volume * 0.05, t + len * 0.7); g.gain.linearRampToValueAtTime(0, t + len); o.connect(a).connect(g).connect(master); o.start(t); o.stop(t + len + 0.03); } });
}
function noiseBurst(freq, q, volume, length, type = "bandpass", rise = 0.2) { if (!audio) return; const t = audio.currentTime, s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain(); s.buffer = noise; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volume, t + rise); g.gain.setValueAtTime(volume, t + Math.max(rise, length * 0.6)); g.gain.linearRampToValueAtTime(0, t + length); s.connect(f).connect(g).connect(master); s.start(t, Math.random() * 3); s.stop(t + length + 0.05); }
const roar = k => { noiseBurst(620, 0.8, 0.2 * k, 2.6); noiseBurst(1250, 1.1, 0.1 * k, 2.2); }, hiss = s => noiseBurst(4200, 0.5, 0.05, s, "highpass", 0.6), drip = s => noiseBurst(2600, 0.4, 0.035, s, "bandpass", 2);

/* כמה שורות ברצף, עם תופים ומילים על המסך (לבר ולסוף הצעדה) */
async function chorus(song, from = 0, count = 2, volume = 1) {
  for (let i = from; i < from + count; i++) { for (let k = 0; k < 8; k++) { thud(k % 4 === 0 ? 0.8 : 0.45, k * BEAT); if (k % 2) Sing.clap(0.35 * volume, k * BEAT); } Sing.sing(song, i, volume); $("chant").textContent = song.lines[i]; await wait(8 * BEAT * 1000); }
  $("chant").textContent = "";
}
