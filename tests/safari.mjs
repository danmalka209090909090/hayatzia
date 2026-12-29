/* פותח ספארי אמיתי במק דרך safaridriver, ומצלם ממנו */
import fs from "node:fs"; const D = "http://127.0.0.1:4455", call = async (m, p, b) => (await (await fetch(D + p, { method: m, body: b && JSON.stringify(b) })).json()).value;
const s = await call("POST", "/session", { capabilities: { alwaysMatch: { browserName: "safari" } } }); console.log(JSON.stringify(s).slice(0, 400)); const id = "/session/" + s.sessionId; await call("POST", id + "/window/rect", { width: 1360, height: 860 }); await call("POST", id + "/url", { url: "http://localhost:8899/" });
/* הצילום מגיע כבקשה מקובץ: shot.txt מחזיק את השם */
for (;;) { await new Promise(r => setTimeout(r, 300)); if (fs.existsSync("shot.txt")) { const f = fs.readFileSync("shot.txt", "utf8").trim(); fs.writeFileSync(f, Buffer.from(await call("GET", id + "/screenshot"), "base64")); fs.unlinkSync("shot.txt"); } }
