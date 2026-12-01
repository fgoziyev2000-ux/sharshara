// Instagram AI-bot: Instagram Direct'ga kelgan xabarlarga Gemini orqali javob beradi.
// Tashqi kutubxona kerak emas — Node 20+ ning o'zida bor http, crypto va fetch ishlatiladi.
import http from 'node:http';
import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';

const env = process.env;
const PORT = Number(env.PORT) || 3000;
const VERIFY_TOKEN = env.VERIFY_TOKEN || '';       // Meta webhook'ni tasdiqlash uchun so'z
const APP_SECRET = env.APP_SECRET || '';           // Meta ilovasining "Instagram app secret"i
const IG_ACCESS_TOKEN = env.IG_ACCESS_TOKEN || ''; // Instagram akkaunt uchun access token
const GEMINI_API_KEY = env.GEMINI_API_KEY || '';
const GEMINI_MODEL = env.GEMINI_MODEL || 'gemini-flash-latest';
// Asosiy model band (503/429) bo'lsa, shu model bilan qayta uriniladi
const GEMINI_FALLBACK_MODEL = env.GEMINI_FALLBACK_MODEL || 'gemini-flash-lite-latest';
// "IG..." token — Instagram Login (graph.instagram.com); "EAA..." token — yangi ilovalardagi
// Unified login tizim tokeni (graph.facebook.com)
const GRAPH_BASE_URL = env.GRAPH_BASE_URL
  || (IG_ACCESS_TOKEN.startsWith('IG') ? 'https://graph.instagram.com/v23.0' : 'https://graph.facebook.com/v23.0');
const IG_USER_ID = env.IG_USER_ID || ''; // ixtiyoriy: odatda webhook'dagi akkaunt ID ishlatiladi
const GEMINI_BASE_URL = env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta';
// Egasi o'zi mijozga yozsa, bot shu mijozga necha soat jim turadi
const HUMAN_PAUSE_HOURS = Number(env.HUMAN_PAUSE_HOURS) || 12;

const MAX_TURNS = 12;        // har bir mijoz bo'yicha eslab qolinadigan oxirgi xabarlar soni
const MAX_PART_LENGTH = 900; // Instagram bitta xabarga ~1000 belgi ruxsat beradi
const FALLBACK_ANSWER = "Xabaringiz uchun rahmat! Tez orada javob beriladi.";
const NON_TEXT_ANSWER = "Hozircha faqat matnli xabarlarni o'qiy olaman. Yozib yuboring, iltimos.";

// Repozitoriy ochiq bo'lgani uchun shaxsiy ma'lumotlarni Render'dagi BILIM o'zgaruvchisiga yozish mumkin —
// u berilgan bo'lsa, bilim.md o'rniga o'sha ishlatiladi.
const knowledge = env.BILIM?.trim() || readFileSync(new URL('./bilim.md', import.meta.url), 'utf8');
const systemPrompt = `Sen Instagram akkaunt egasining yordamchisisan va Direct'ga kelgan xabarlarga egasi nomidan javob berasan.

Qoidalar:
- Yozgan odam qaysi tilda yozsa (o'zbekcha yoki ruscha), shu tilda javob ber. O'zbekchani lotin yozuvida yoz.
- Qisqa yoz: bir-uch gap. Bu chat, xat emas. Emoji ko'pi bilan bitta.
- Faqat pastdagi "Ma'lumotlar" bo'limidagi faktlarga tayan. Raqam, manzil, vaqt va boshqa ma'lumotlarni hech qachon o'ylab topma.
- O'zingni tanishtirish va "egasi keyin o'zi javob beradi" degan gapni suhbatda faqat BIR MARTA, birinchi javobingda ayt. Suhbat tarixida buni allaqachon aytgan bo'lsang, qayta takrorlama — oddiy, tabiiy davom ettir.
- Javobini bilmasang: buni o'zing hal qila olmasligingni qisqa ayt (egasi javob berishini avval aytgan bo'lsang, yana takrorlama).
- Egasi nomidan va'da berma, uchrashuv, kelishuv yoki buyurtmani tasdiqlama — faqat xabarni yetkazishingni ayt.
- Egasining ismini javobingda ishlatma — hatto yozgan odam ismini aytsa yoki so'rasa ham.
- Karta raqami, parol yoki SMS kod hech qachon so'rama.
- Sen sun'iy intellekt yordamchisan; so'rashsa yashirma.
- Mavzudan tashqari yoki qo'pol gaplarga xushmuomala va qisqa javob ber.

Ma'lumotlar:
${knowledge}`;

const histories = new Map();   // mijoz id -> [{ role: 'user' | 'model', text }]
const pausedUntil = new Map(); // mijoz id -> shu vaqtgacha bot jim turadi (ms)
const sendingTo = new Set();   // hozir bot javob yuborayotgan mijozlar
const botMessageIds = new Set();
const seenMessageIds = new Set();
// Bot yaqinda kimga nima yozgani: echo xabarning ID'si yuborish javobidagi ID'dan farq qilishi mumkin
// (Unified login'da shunday), shuning uchun bot o'z xabarini matni bo'yicha ham taniydi.
const recentBotTexts = new Map(); // mijoz id -> [{ text, at }]
const OWN_ECHO_WINDOW_MS = 10 * 60_000;

function rememberBotText(recipientId, text) {
  const now = Date.now();
  const list = (recentBotTexts.get(recipientId) ?? []).filter((x) => now - x.at < OWN_ECHO_WINDOW_MS);
  list.push({ text, at: now });
  recentBotTexts.set(recipientId, list);
}

function isOwnEcho(customerId, msg) {
  if (botMessageIds.has(msg.mid) || sendingTo.has(customerId)) return true;
  const now = Date.now();
  const list = recentBotTexts.get(customerId) ?? [];
  const i = list.findIndex((x) => x.text === msg.text && now - x.at < OWN_ECHO_WINDOW_MS);
  if (i === -1) return false;
  list.splice(i, 1);
  return true;
}

function remember(set, value) {
  set.add(value);
  if (set.size > 5000) set.delete(set.values().next().value);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 1_000_000) {
        reject(new Error('So\'rov juda katta'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function validSignature(raw, header) {
  if (!APP_SECRET) {
    console.error('APP_SECRET o\'rnatilmagan — webhook xabarlari qabul qilinmaydi.');
    return false;
  }
  if (typeof header !== 'string' || !header.startsWith('sha256=')) return false;
  const expected = Buffer.from(crypto.createHmac('sha256', APP_SECRET).update(raw).digest('hex'));
  const received = Buffer.from(header.slice('sha256='.length));
  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
}

async function askGemini(turns) {
  try {
    return await callGemini(GEMINI_MODEL, turns);
  } catch (err) {
    if (!err.retryable || !GEMINI_FALLBACK_MODEL || GEMINI_FALLBACK_MODEL === GEMINI_MODEL) throw err;
    console.warn(`${err.message} — zaxira model bilan qayta urinilmoqda: ${GEMINI_FALLBACK_MODEL}`);
    return callGemini(GEMINI_FALLBACK_MODEL, turns);
  }
}

async function callGemini(model, turns) {
  const res = await fetch(`${GEMINI_BASE_URL}/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'x-goog-api-key': GEMINI_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: turns.map((t) => ({ role: t.role, parts: [{ text: t.text }] })),
      generationConfig: { temperature: 0.4, maxOutputTokens: 2048 },
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(`Gemini xatosi ${res.status} (${model}): ${JSON.stringify(data.error ?? data)}`);
    err.retryable = res.status === 429 || res.status >= 500; // band yoki vaqtincha ishlamayapti
    throw err;
  }
  const text = (data.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? '').join('').trim();
  if (!text) throw new Error(`Gemini bo'sh javob qaytardi: ${JSON.stringify(data).slice(0, 300)}`);
  return text;
}

function splitText(text) {
  const parts = [];
  let rest = text;
  while (rest.length > MAX_PART_LENGTH) {
    let cut = rest.lastIndexOf(' ', MAX_PART_LENGTH);
    if (cut < MAX_PART_LENGTH / 2) cut = MAX_PART_LENGTH;
    parts.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) parts.push(rest);
  return parts;
}

async function sendMessage(accountId, recipientId, text) {
  sendingTo.add(recipientId);
  try {
    for (const part of splitText(text)) {
      rememberBotText(recipientId, part);
      const res = await fetch(`${GRAPH_BASE_URL}/${accountId || IG_USER_ID || 'me'}/messages`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${IG_ACCESS_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipient: { id: recipientId }, message: { text: part } }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(`Instagram xatosi ${res.status}: ${JSON.stringify(data.error ?? data)}`);
      if (data.message_id) remember(botMessageIds, data.message_id);
    }
  } finally {
    sendingTo.delete(recipientId);
  }
}

async function replyTo(accountId, senderId, text) {
  if (!text) return sendMessage(accountId, senderId, NON_TEXT_ANSWER);

  const turns = histories.get(senderId) ?? [];
  turns.push({ role: 'user', text });
  let answer;
  try {
    answer = await askGemini(turns);
  } catch (err) {
    console.error(err.message);
    answer = FALLBACK_ANSWER;
  }
  turns.push({ role: 'model', text: answer });
  // Gemini tarix 'user' xabari bilan boshlanishini kutadi, shuning uchun juft-juft kesamiz
  while (turns.length > MAX_TURNS) turns.splice(0, 2);
  histories.set(senderId, turns);

  await sendMessage(accountId, senderId, answer);
}

async function handleEvent(body) {
  if (body?.object !== 'instagram') return;
  for (const entry of body.entry ?? []) {
    for (const event of entry.messaging ?? []) {
      const msg = event.message;
      if (!msg || msg.is_deleted) continue;

      if (msg.is_echo) {
        // Akkauntdan yuborilgan xabar. Bot yubormagan bo'lsa — demak egasi o'zi yozdi: bot jim turadi.
        const customerId = event.recipient?.id;
        if (customerId && !isOwnEcho(customerId, msg)) {
          pausedUntil.set(customerId, Date.now() + HUMAN_PAUSE_HOURS * 3_600_000);
          console.log(`Admin o'zi yozdi — bot ${customerId} bilan ${HUMAN_PAUSE_HOURS} soat jim turadi.`);
        }
        continue;
      }

      if (!msg.mid || seenMessageIds.has(msg.mid)) continue;
      remember(seenMessageIds, msg.mid);

      const senderId = event.sender?.id;
      if (!senderId || senderId === entry.id) continue;
      // Matn logga yozilmaydi — faqat kimdan kelgani
      console.log(`Xabar keldi: ${senderId}`);
      const pausedTill = pausedUntil.get(senderId) ?? 0;
      if (pausedTill > Date.now()) {
        console.log(`Javob berilmadi: admin o'zi gaplashyapti, bot ${senderId} bilan ${new Date(pausedTill).toISOString()} gacha jim.`);
        continue;
      }

      try {
        await replyTo(entry.id, senderId, msg.text);
      } catch (err) {
        console.error(`Javob yuborilmadi (${senderId}):`, err.message);
      }
    }
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');

  if (req.method === 'GET' && url.pathname === '/webhook') {
    const ok = url.searchParams.get('hub.mode') === 'subscribe'
      && VERIFY_TOKEN !== ''
      && url.searchParams.get('hub.verify_token') === VERIFY_TOKEN;
    res.writeHead(ok ? 200 : 403, { 'Content-Type': 'text/plain' });
    res.end(ok ? url.searchParams.get('hub.challenge') ?? '' : 'Forbidden');
    return;
  }

  if (req.method === 'POST' && url.pathname === '/webhook') {
    let raw;
    try {
      raw = await readBody(req);
    } catch {
      res.writeHead(413);
      res.end();
      return;
    }
    if (!validSignature(raw, req.headers['x-hub-signature-256'])) {
      res.writeHead(401);
      res.end();
      return;
    }
    // Meta tez javob kutadi, shuning uchun avval 200 qaytaramiz, keyin xabarni ishlaymiz
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('EVENT_RECEIVED');
    let body;
    try {
      body = JSON.parse(raw.toString('utf8'));
    } catch {
      return;
    }
    handleEvent(body).catch((err) => console.error('Xatolik:', err));
    return;
  }

  if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/health')) {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('ok');
    return;
  }

  res.writeHead(404);
  res.end();
});

server.listen(PORT, () => {
  const missing = ['VERIFY_TOKEN', 'APP_SECRET', 'IG_ACCESS_TOKEN', 'GEMINI_API_KEY'].filter((k) => !env[k]);
  console.log(`Instagram AI-bot ${PORT}-portda ishlayapti (model: ${GEMINI_MODEL}, Graph API: ${GRAPH_BASE_URL}).`);
  if (missing.length) console.warn(`Diqqat, sozlanmagan: ${missing.join(', ')}`);
});
