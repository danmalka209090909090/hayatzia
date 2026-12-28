/* השירים והקולות של הקהל. משותף לצעדה ולמשחק */
"use strict";
const BEAT = 0.56;                                       // קצב התוף בשניות
/* שירים מקוריים של המשחק */
const PLACE = CITY[team], SONGS = [
  { name: "מהרחוב עד השער", lines: ["מהרחוב ועד השער", `כל ${PLACE} יורדת`, "מי שבא איתנו הלילה", "לא חוזר בשקט!"], tune: [0, 0, 3, 5, 5, 3, 0, 0] },
  { name: "אף אחד לא לבד", lines: ["יד על הלב, יד באוויר", `${PLACE}, זה השיר`, "תוף אחד וקול אחד", "אף אחד לא לבד!"], tune: [0, 3, 5, 7, 5, 3, 2, 0] },
  { name: "אבא לקח אותי", lines: ["אבא לקח אותי ביד", "ליציע, בגיל שש", "מאז עברו הרבה שנים", "ואני עוד פה, רועש!"], tune: [7, 7, 5, 3, 5, 5, 3, 0] },
  { name: "מי הולך?", lines: ["מי הולך?  אנחנו!", "לאן הולכים?  הביתה!", "מי שר?  כולם!", "עד מתי?  תמיד!"], tune: [0, 5, 7, 7, 0, 5, 7, 7] },
  { name: "גשם או שמש", lines: ["גשם או שמש, בית או חוץ", "יש לנו שיר בכל מקום", "גם אם הטבלה הפוכה", "אנחנו באים מחר והיום!"], tune: [5, 5, 3, 0, 3, 5, 3, 0] },
  { name: "לה לה לה", lines: [`לה לה לה, ${PLACE}!`, "לה לה לה, קדימה!", "לה לה לה, עוד פעם!", `לה לה לה, ${ORG}!`], tune: [0, 2, 3, 0, 5, 3, 2, 0] },
  { name: "הסבתא מהקומה השלישית", lines: ["סבתא מהקומה השלישית", "צועקת: תרדו לישון!", "אמרנו לה: בואי למטה", "יש לך מקום ראשון!"], tune: [3, 3, 5, 3, 0, 0, 2, 0] }
];
function voices(notes, volume) {                         // מקהלה של גברים, כל אחד קצת אחרת
  if (!audio || muted) return; notes.forEach(([n, at, len]) => { for (let v = 0; v < 6; v++) { const t = audio.currentTime + at + Math.random() * 0.05, o = audio.createOscillator(), a = audio.createBiquadFilter(), g = audio.createGain(); o.type = "sawtooth"; const f = 130.8 * 2 ** (n / 12) * (v % 3 === 2 ? 0.5 : 1) * (0.984 + Math.random() * 0.032); o.frequency.setValueAtTime(f * 0.96, t); o.frequency.linearRampToValueAtTime(f, t + 0.08); a.type = "bandpass"; a.Q.value = 1.5; a.frequency.value = v % 2 ? 620 : 1050; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volume * 0.05, t + 0.06); g.gain.setValueAtTime(volume * 0.05, t + len * 0.7); g.gain.linearRampToValueAtTime(0, t + len); o.connect(a).connect(g).connect(master); o.start(t); o.stop(t + len + 0.03); } });
}
function noiseBurst(freq, q, volume, length, type = "bandpass", rise = 0.2) { if (!audio) return; const t = audio.currentTime, s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain(); s.buffer = noise; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volume, t + rise); g.gain.setValueAtTime(volume, t + Math.max(rise, length * 0.6)); g.gain.linearRampToValueAtTime(0, t + length); s.connect(f).connect(g).connect(master); s.start(t, Math.random() * 3); s.stop(t + length + 0.05); }
const roar = k => { noiseBurst(620, 0.8, 0.2 * k, 2.6); noiseBurst(1250, 1.1, 0.1 * k, 2.2); }, hiss = s => noiseBurst(4200, 0.5, 0.05, s, "highpass", 0.6), drip = s => noiseBurst(2600, 0.4, 0.035, s, "bandpass", 2);
