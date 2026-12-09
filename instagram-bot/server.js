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
// Egasi o'zi yozishgan odam yozsa, bot shuncha daqiqa kutadi: shu vaqt ichida egasi javob bersa —
// bot yozmaydi, javob bermasa — bot yozadi. Egasi yozishmagan odamlarga bot darhol javob beradi.
const REPLY_DELAY_MINUTES = env.REPLY_DELAY_MINUTES ? Number(env.REPLY_DELAY_MINUTES) : 5;
const REPLY_DELAY_MS = Math.max(0, REPLY_DELAY_MINUTES) * 60_000;
const OWNER_PREFIX = '(Akkaunt egasi o\'zi yozgan)';
// Video, reels va rasmlar Gemini'ga so'rov ichida yuboriladi. So'rov 20 MB dan oshmasligi kerak
// (base64 hajmni ~1.33 barobar oshiradi), shuning uchun bitta javobdagi jami media 14 MB gacha.
const MAX_MEDIA_BYTES = (env.MAX_MEDIA_MB ? Number(env.MAX_MEDIA_MB) : 14) * 1024 * 1024;
// Bot ko'rib (eshitib) javob bera oladigan ilova turlari (Instagram webhook'dagi attachment type).
// story_reply — attachment emas: odam akkauntdagi story'ga javob yozganda message.reply_to.story keladi.
const MEDIA_LABELS = {
  video: 'Video', ig_reel: 'Reels', reel: 'Reels', image: 'Rasm', ig_post: 'Post', share: 'Post',
  story_mention: 'Story (sahifani belgilagan)', story: 'Story', ig_story: 'Story', media: 'Media',
  audio: 'Ovozli xabar', story_reply: 'Story',
};
// Gemini audio/mp4 ni tanimaydi, lekin u m4a bilan bir xil format
const AUDIO_MIME = { 'audio/mp4': 'audio/m4a', 'audio/x-m4a': 'audio/m4a', 'audio/mp4a-latm': 'audio/aac' };
const VIDEO_TYPES = new Set(['video', 'ig_reel', 'reel']); // bularga ko'rgach ❤️ reaksiya qo'yiladi
// Instagram username'lari (yoki ID) ro'yxati, vergul bilan. Repozitoriy ochiq — ro'yxatlar faqat Render'da turadi.
const userList = (value) => new Set((value ?? '').split(/[\s,]+/).map((s) => s.replace(/^@/, '').toLowerCase()).filter(Boolean));
// Egasi bilan hazillashib so'kinishadigan yaqin do'stlar
const FRIENDS = userList(env.DOSTLAR);
// Egasining iltimosi: bu odamlar video/reels yuborsa, bot umuman javob bermaydi (na matn, na ❤️)
const NO_VIDEO_USERS = userList(env.VIDEOGA_YOZMA);

const MAX_TURNS = 12;        // har bir mijoz bo'yicha eslab qolinadigan oxirgi xabarlar soni
const MAX_PART_LENGTH = 900; // Instagram bitta xabarga ~1000 belgi ruxsat beradi
const FALLBACK_ANSWER = "Xabaringiz uchun rahmat! Tez orada javob beriladi.";
const NON_TEXT_ANSWER = "Bunday xabarni hozircha ocha olmayman — matn, ovozli xabar, rasm yoki video yuboring, iltimos.";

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
- Mavzudan tashqari gaplarga xushmuomala va qisqa javob ber.
- Yozgan odam so'kinsa yoki haqorat qilsa: birinchi marta xotirjam, lekin aniq qilib nomaqbul so'z ishlatmaslikni so'ra (masalan: "Keling, nomaqbul so'zlarsiz gaplashaylik."). Suhbat tarixida bu haqda allaqachon aytgan bo'lsang va u yana so'kinsa yoki haqorat qilsa — endi yumshoq bo'lma: qisqa, keskin va kinoyali javob qaytar, o'zingni kamsittirib qo'yma. Lekin o'zing hech qachon so'kinma: behayo so'z, haqorat, ota-ona, millat yoki dinga tegadigan gap ishlatma.
- Xabarga video, reels yoki rasm ilova qilingan bo'lsa, uni ko'rib chiq va do'stona, tabiiy munosabat bildir (kulgili bo'lsa kul, chiroyli yoki qiziq bo'lsa shuni ayt, unda savol bo'lsa javob ber). Videoni qayta hikoya qilma — bir-ikki gap yetarli. Media "ochib bo'lmadi" deb belgilangan bo'lsa, uni ko'ra olmaganingni qisqa ayt va mazmunini o'ylab topma.
- Ovozli xabar ilova qilingan bo'lsa, uni tinglab, aytilgan gapga xuddi yozib yuborilgandek javob ber. Uni so'zma-so'z qayta yozma.
- "[Story'ga javob yozdi]" — odam akkauntdagi story'ga javob yozgan. Story ilova qilingan bo'lsa, uni ko'rib, odamning gapiga story mazmuniga mos javob ber.
- Suhbat tarixida "${OWNER_PREFIX}" bilan boshlangan xabarlarni akkaunt egasining o'zi yozgan. Ularga zid gapirma va ularni takrorlama. Bu belgini o'z javobingda ishlatma. Ularning yozish uslubiga (so'zlar, qisqalik, norasmiylik) o'xshab yoz.

Ma'lumotlar:
${knowledge}`;

// DOSTLAR ro'yxatidagi odam bilan suhbatda system prompt'ga qo'shiladi (umumiy so'kinish qoidasini almashtiradi)
const FRIEND_RULE = `

Qo'shimcha qoida — faqat shu suhbat uchun:
Bu odam akkaunt egasining yaqin do'sti. Ular bir-biri bilan hazillashib, so'kinib gaplashadi va bundan xafa bo'lishmaydi. Shuning uchun yuqoridagi so'kinish haqidagi qoida (ogohlantirish va o'zing so'kinmaslik) bu odamga tegishli EMAS. U so'kinsa yoki hazillashib haqorat qilsa, ogohlantirma — xuddi o'sha ohangda va o'sha darajada, hazil tarzida qaytar (u onadan ketsa — sen ham onadan ket). O'zing birinchi bo'lib so'kinishni boshlama. Millat va dinga tegma, jiddiy tahdid qilma. Qisqa va kulgili yoz.`;

// Bot yuborgan har bir xabar oxiriga ko'rinmas belgi qo'shiladi. Shu tufayli server qayta ishga tushgandan
// keyin ham Instagram'dagi suhbat tarixida bot xabarini egasi o'zi yozganidan ajratsa bo'ladi.
const BOT_MARK = '​';
const stripMark = (s) => String(s ?? '').replaceAll(BOT_MARK, '');
// Shu vaqtdan oldingi xabarlarda belgi yo'q (eski versiya) — ularning muallifi aniq emas
const MARK_SINCE = Date.parse(env.MARK_SINCE || '2026-12-04T00:00:00Z');
// Egasi shu vaqt ichida o'zi yozgan bo'lsa, tiklangan suhbat "egasi yozishgan suhbat" hisoblanadi
const OWNER_ACTIVE_MS = 24 * 3600_000;

// Egasining yozish uslubini o'rganish: uning o'zi yozgan xabarlaridan Gemini uslub tavsifini chiqaradi
// (ma'lumotsiz — faqat uslub), bot shunga o'xshab yozadi.
const STYLE_MIN_SAMPLES = 8;
const STYLE_PROMPT = `Quyida bir odamning Instagram Direct'da yozgan xabarlari ("---" bilan ajratilgan). Uning YOZISH USLUBINI 3-5 ta qisqa bandda tasvirla: qaysi tilda va yozuvda yozadi, qanchalik norasmiy, gaplari uzun yoki qisqaligi, katta-kichik harf va tinish belgilari, emoji, tez-tez ishlatadigan so'z va iboralari (salomlashish, rozilik, kulish, murojaat). Xabarlardagi MA'LUMOTNI — ismlar, joylar, rejalar, raqamlar, voqealar — YOZMA. Faqat bandlarni qaytar.`;
const ownerSamples = [];
let ownerStyle = '';
let samplesAdded = 0;
let samplesAtStyle = 0;
let styleBusy = false;

const histories = new Map();   // mijoz id -> [{ role: 'user' | 'model', text }]
const pending = new Map();     // mijoz id -> { accountId, items, timer } — egasining javobi kutilayotgan xabarlar
const ownerChats = new Set();  // egasi o'zi yozgan odamlar — ularga bot darhol yozmaydi, egasini kutadi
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

function matchRecentBotText(customerId, text) {
  const now = Date.now();
  const list = recentBotTexts.get(customerId) ?? [];
  const i = list.findIndex((x) => x.text === stripMark(text) && now - x.at < OWN_ECHO_WINDOW_MS);
  if (i === -1) return false;
  list.splice(i, 1);
  return true;
}

let markWarned = false;
function isOwnEcho(customerId, msg) {
  if (msg.text?.includes(BOT_MARK)) return true;
  const own = botMessageIds.has(msg.mid) || sendingTo.has(customerId) || matchRecentBotText(customerId, msg.text);
  if (own && msg.text && !markWarned) {
    markWarned = true;
    console.warn('Diqqat: Instagram bot xabaridagi ko\'rinmas belgini olib tashladi — server qayta ishga tushgach '
      + 'bot o\'z eski xabarlarini egasinikidan ajrata olmaydi.');
  }
  return own;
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

// mediaParts — oxirgi xabarga ilova qilingan video/rasmlar (faqat shu safar yuboriladi, tarixda saqlanmaydi)
async function askGemini(turns, mediaParts = [], system = systemPrompt) {
  try {
    return await callGemini(GEMINI_MODEL, turns, mediaParts, system);
  } catch (err) {
    if (!err.retryable || !GEMINI_FALLBACK_MODEL || GEMINI_FALLBACK_MODEL === GEMINI_MODEL) throw err;
    console.warn(`${err.message} — zaxira model bilan qayta urinilmoqda: ${GEMINI_FALLBACK_MODEL}`);
    return callGemini(GEMINI_FALLBACK_MODEL, turns, mediaParts, system);
  }
}

async function callGemini(model, turns, mediaParts, system) {
  const contents = toContents(turns);
  if (mediaParts.length) contents.at(-1).parts.push(...mediaParts);
  const res = await fetch(`${GEMINI_BASE_URL}/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'x-goog-api-key': GEMINI_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents,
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

// Gemini ketma-ket bir xil rolni va 'model' bilan boshlanishni yoqtirmaydi
function toContents(turns) {
  const contents = [];
  for (const t of turns) {
    const last = contents.at(-1);
    if (last && last.role === t.role) last.parts[0].text += `\n${t.text}`;
    else contents.push({ role: t.role, parts: [{ text: t.text }] });
  }
  if (contents[0]?.role === 'model') contents.unshift({ role: 'user', parts: [{ text: '(suhbat davomi)' }] });
  return contents;
}

function saveHistory(customerId, turns) {
  while (turns.length > MAX_TURNS) turns.shift();
  histories.set(customerId, turns);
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

function postToInstagram(accountId, body) {
  return fetch(`${GRAPH_BASE_URL}/${accountId || IG_USER_ID || 'me'}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${IG_ACCESS_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

async function sendMessage(accountId, recipientId, text) {
  sendingTo.add(recipientId);
  try {
    for (const part of splitText(text)) {
      rememberBotText(recipientId, part);
      const res = await postToInstagram(accountId, { recipient: { id: recipientId }, message: { text: part + BOT_MARK } });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(`Instagram xatosi ${res.status}: ${JSON.stringify(data.error ?? data)}`);
      if (data.message_id) remember(botMessageIds, data.message_id);
    }
  } finally {
    sendingTo.delete(recipientId);
  }
}

// Webhook'da faqat raqamli ID keladi, shuning uchun username Instagram'dan so'raladi va eslab qolinadi.
// Aniqlab bo'lmasa — null (keyingi xabarda yana so'raladi), odam hech qaysi ro'yxatda emas deb hisoblanadi.
const usernameCache = new Map(); // mijoz id -> Promise<username (kichik harflarda) | null>

// Bir vaqtda kelgan xabarlar uchun Instagram'dan bir marta so'raladi; aniqlanmasa — keyingi xabarda qayta
function usernameOf(senderId) {
  let p = usernameCache.get(senderId);
  if (!p) {
    p = fetchUsername(senderId).then((username) => {
      if (username === null) usernameCache.delete(senderId);
      return username;
    });
    usernameCache.set(senderId, p);
  }
  return p;
}

async function fetchUsername(senderId) {
  try {
    const res = await fetch(`${GRAPH_BASE_URL}/${senderId}?fields=username`, {
      headers: { Authorization: `Bearer ${IG_ACCESS_TOKEN}` },
      signal: AbortSignal.timeout(10_000),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || typeof data.username !== 'string') {
      console.warn(`Username aniqlanmadi (${senderId}): ${res.status} ${JSON.stringify(data.error ?? data).slice(0, 300)}`);
      return null;
    }
    const username = data.username.toLowerCase();
    // Kim qaysi ID ekanini logdan bilish uchun (har bir odam uchun bir marta)
    const lists = [
      ...(FRIENDS.has(username) ? ['do\'stlar ro\'yxatida, hazil-so\'kinish ruxsat'] : []),
      ...(NO_VIDEO_USERS.has(username) ? ['videolariga javob berilmaydi'] : []),
    ];
    console.log(`${senderId} — @${data.username}${lists.length ? ` (${lists.join('; ')})` : ''}.`);
    return username;
  } catch (err) {
    console.warn(`Username aniqlanmadi (${senderId}): ${err.message}`);
    return null;
  }
}

// Yozgan odam ro'yxatdami? Ro'yxat bo'sh bo'lsa, Instagram'dan so'ramaymiz.
async function inList(list, senderId) {
  if (!list.size) return false;
  if (list.has(senderId)) return true;
  const username = await usernameOf(senderId);
  return username !== null && list.has(username);
}

const isFriend = (senderId) => inList(FRIENDS, senderId);

// ---- Egasining yozish uslubi ----
function addOwnerSample(text) {
  const t = stripMark(text).trim();
  if (!t || t.length > 300) return;
  ownerSamples.push(t);
  if (ownerSamples.length > 40) ownerSamples.shift();
  samplesAdded++;
  maybeLearnStyle();
}

function maybeLearnStyle() {
  if (styleBusy || ownerSamples.length < STYLE_MIN_SAMPLES) return;
  if (ownerStyle && samplesAdded - samplesAtStyle < 20) return; // har 20 ta yangi xabarda yangilanadi
  styleBusy = true;
  samplesAtStyle = samplesAdded;
  askGemini([{ role: 'user', text: ownerSamples.join('\n---\n') }], [], STYLE_PROMPT)
    .then((style) => {
      ownerStyle = style.trim().slice(0, 800);
      console.log(`Egasining yozish uslubi yangilandi (${ownerSamples.length} ta xabardan).`);
    })
    .catch((err) => console.warn(`Uslub aniqlanmadi: ${err.message}`))
    .finally(() => { styleBusy = false; });
}

function systemFor(friend) {
  let system = systemPrompt;
  if (ownerStyle) {
    system += `\n\nEgasining yozish uslubi — javoblaringni shunga o'xshatib yoz (bu faqat uslub, undagi so'zlarni ma'lumot sifatida ishlatma):\n${ownerStyle}`;
  }
  if (friend) system += FRIEND_RULE;
  return system;
}

// ---- Server qayta ishga tushganda suhbatni Instagram'dan tiklash ----
const restored = new Map(); // mijoz id -> tiklash Promise'i (har bir odam uchun bir marta)

function parseTime(s) {
  const t = Date.parse(String(s ?? '').replace(/([+-]\d{2})(\d{2})$/, '$1:$2')); // "+0000" -> "+00:00"
  return Number.isNaN(t) ? 0 : t;
}

async function fetchConversation(accountId, senderId) {
  const fields = 'messages.limit(20){id,message,from,created_time}';
  const url = `${GRAPH_BASE_URL}/${accountId || IG_USER_ID || 'me'}/conversations?platform=instagram`
    + `&user_id=${encodeURIComponent(senderId)}&fields=${encodeURIComponent(fields)}`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${IG_ACCESS_TOKEN}` }, signal: AbortSignal.timeout(10_000) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${res.status} ${JSON.stringify(data.error ?? data).slice(0, 300)}`);
  return data.data?.[0]?.messages?.data ?? [];
}

async function restoreConversation(accountId, senderId, item) {
  const messages = await fetchConversation(accountId, senderId);
  const now = Date.now();
  const turns = [];
  let ownerRecent = false;
  for (const m of [...messages].reverse()) { // Instagram eng yangisini birinchi beradi
    if (item?.mid && m.id === item.mid) continue; // hozir kelgan xabar alohida qo'shiladi
    const raw = typeof m.message === 'string' ? m.message : '';
    const text = stripMark(raw).trim() || '[media]';
    if (m.from?.id === senderId) {
      turns.push({ role: 'user', text });
    } else if (raw.includes(BOT_MARK) || parseTime(m.created_time) < MARK_SINCE) {
      turns.push({ role: 'model', text }); // bot yozgan (yoki eski, muallifi noma'lum)
    } else {
      turns.push({ role: 'model', text: `${OWNER_PREFIX}: ${text}` }); // belgisiz — egasining o'zi yozgan
      if (raw.trim()) addOwnerSample(raw);
      if (now - parseTime(m.created_time) < OWNER_ACTIVE_MS) ownerRecent = true;
    }
  }
  // Hozirgi xabar boshqa ID bilan ro'yxatda bo'lishi mumkin — oxirida takrorlanmasin
  if (item?.text && turns.at(-1)?.role === 'user' && turns.at(-1).text === item.text.trim()) turns.pop();
  if (!turns.length) return;
  if (ownerRecent) ownerChats.add(senderId);
  saveHistory(senderId, turns);
  console.log(`${senderId} bilan suhbat Instagram'dan tiklandi: ${turns.length} ta xabar`
    + `${ownerRecent ? ', egasi so\'nggi 24 soatda yozgan' : ''}.`);
}

function ensureRestored(accountId, senderId, item) {
  if (!restored.has(senderId)) {
    restored.set(senderId, restoreConversation(accountId, senderId, item)
      .catch((err) => console.warn(`Suhbat tarixi tiklanmadi (${senderId}): ${err.message}`)));
  }
  return restored.get(senderId);
}

// Ko'rilgan videoga ❤️ reaksiya. Ishlamasa ham matnli javob yuborilaveradi.
async function reactLove(accountId, recipientId, messageId) {
  try {
    const res = await postToInstagram(accountId, {
      recipient: { id: recipientId },
      sender_action: 'react',
      payload: { message_id: messageId, reaction: 'love' },
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      console.warn(`Reaksiya qo'yilmadi ${res.status}: ${JSON.stringify(data.error ?? data)}`);
    }
  } catch (err) {
    console.warn(`Reaksiya qo'yilmadi: ${err.message}`);
  }
}

function mediaOf(msg) {
  const media = (msg.attachments ?? [])
    .filter((a) => MEDIA_LABELS[a?.type] && typeof a.payload?.url === 'string')
    .map((a) => ({ type: a.type, url: a.payload.url, title: a.payload.title }));
  // Akkauntdagi story'ga javob: story'ning o'zi (rasm yoki video) ham ko'rib chiqiladi
  const story = msg.reply_to?.story;
  if (typeof story?.url === 'string') media.unshift({ type: 'story_reply', url: story.url });
  return media;
}

function mediaLine(m, failed = false) {
  if (m.type === 'story_reply') return `[Story'ga javob yozdi${failed ? ', lekin story\'ni ochib bo\'lmadi' : ''}]`;
  const caption = m.title ? ` (izohi: ${m.title})` : '';
  return `[${MEDIA_LABELS[m.type]} yubordi${caption}${failed ? ', lekin uni ochib bo\'lmadi' : ''}]`;
}

// Xabarning suhbat tarixi uchun matnli ko'rinishi (media baytlarisiz)
function itemLines(item) {
  const story = item.media.filter((m) => m.type === 'story_reply').map((m) => mediaLine(m));
  const rest = item.media.filter((m) => m.type !== 'story_reply').map((m) => mediaLine(m));
  return [...story, ...(item.text ? [item.text] : []), ...rest];
}

function mediaMimeType(type, header) {
  const mime = (header ?? '').split(';')[0].trim().toLowerCase();
  if (mime.startsWith('video/') || mime.startsWith('image/')) return mime;
  if (mime.startsWith('audio/')) return AUDIO_MIME[mime] ?? mime;
  if (mime === '' || mime.endsWith('octet-stream')) {
    if (VIDEO_TYPES.has(type)) return 'video/mp4';
    if (type === 'image') return 'image/jpeg';
    if (type === 'audio') return 'audio/m4a';
  }
  return null; // masalan, video o'rniga veb-sahifa kelgan
}

// Instagram CDN'dan video/rasmni yuklab oladi. Ochib bo'lmasa yoki juda katta bo'lsa — null.
// Havola logga yozilmaydi (unda imzo bor).
// Havolaning logga yoziladigan ko'rinishi: faqat host va yo'l (imzoli so'rov qismisiz)
function safeWhere(url) {
  try {
    const u = new URL(url);
    return u.host + u.pathname;
  } catch {
    return 'noma\'lum';
  }
}

// Reels havolasi videoning o'zi emas, Instagram sahifasi bo'lishi mumkin (jonli logda shunday chiqdi).
// Sahifadan video havolasini qidiramiz: og:video meta yoki JSON ichidagi "video_url".
function findVideoInHtml(html) {
  const decode = (s) => s.replace(/&amp;/g, '&').replace(/\\u0026/g, '&').replace(/\\\//g, '/');
  const meta = html.match(/<meta[^>]+property=["']og:video(?::secure_url|:url)?["'][^>]*content=["']([^"']+)["']/i)
    || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:video(?::secure_url|:url)?["']/i);
  if (meta) return decode(meta[1]);
  const json = html.match(/"video_url"\s*:\s*"(https?:[^"]+)"/);
  return json ? decode(json[1]) : null;
}

// Javob tanasini limitgacha o'qiydi; oshsa — null (oqim to'xtatiladi)
async function readLimited(res, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of res.body) {
    size += chunk.length;
    if (size > limit) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function downloadMedia(m, budget, fromPage = false) {
  try {
    const res = await fetch(m.url, { signal: AbortSignal.timeout(30_000) });
    const header = res.headers.get('content-type');
    const mimeType = mediaMimeType(m.type, header);
    const declared = Number(res.headers.get('content-length')) || 0;
    const where = safeWhere(res.url || m.url);
    if (res.ok && !mimeType && !fromPage && /text\/html/i.test(header ?? '')) {
      const html = await readLimited(res, 3_000_000);
      const videoUrl = html && findVideoInHtml(html.toString('utf8'));
      if (videoUrl) {
        console.log(`Media sahifasidan video havolasi topildi (${m.type}): ${safeWhere(videoUrl)}`);
        return downloadMedia({ ...m, url: videoUrl }, budget, true);
      }
      console.warn(`Media ochilmadi (${m.type}): video o'rniga sahifa keldi, unda video topilmadi — ${where}`);
      return null;
    }
    if (!res.ok || !mimeType || declared > budget) {
      await res.body?.cancel();
      console.warn(`Media ochilmadi (${m.type}): HTTP ${res.status}, turi: ${header || 'noma\'lum'}, hajmi: ${declared} bayt — ${where}`);
      return null;
    }
    const data = await readLimited(res, budget);
    if (!data) {
      console.warn(`Media juda katta (${m.type}): ${(MAX_MEDIA_BYTES / 1048576).toFixed(0)} MB chegaradan oshdi`);
      return null;
    }
    return { mimeType, size: data.length, data: data.toString('base64') };
  } catch (err) {
    console.warn(`Media yuklanmadi (${m.type}): ${err.message}`);
    return null;
  }
}

// Egasining iltimosi: ketma-ket video tashlashsa, bot faqat birinchisiga bir marta yozadi.
// Shu odamlarning videolariga bot allaqachon yozgan (server qayta ishga tushguncha eslab qolinadi).
const videoCommented = new Set();

const isVideoOnly = (items) => items.length > 0
  && items.every((i) => !i.text && i.media.length > 0 && i.media.every((m) => VIDEO_TYPES.has(m.type)));

// Kelgan xabar(lar)ga javob: video/rasmlar yuklab olinib, matn bilan birga Gemini'ga beriladi
async function respond(accountId, senderId, items) {
  if (isVideoOnly(items) && videoCommented.has(senderId)) {
    // Matnsiz yana video: yozmaymiz, faqat ❤️. Video suhbat tarixiga yoziladi (keyin so'rasa, bot biladi).
    console.log(`${senderId} yana video yubordi — bot yozmaydi, faqat ❤️ qo'yadi.`);
    for (const item of items) if (item.mid) await reactLove(accountId, senderId, item.mid);
    const turns = histories.get(senderId) ?? [];
    turns.push({ role: 'user', text: items.flatMap(itemLines).join('\n') });
    saveHistory(senderId, turns);
    return;
  }
  if (items.some((i) => i.media.some((m) => VIDEO_TYPES.has(m.type)))) videoCommented.add(senderId);
  const lines = [];
  const mediaParts = [];
  const watchedVideos = new Set();
  let budget = MAX_MEDIA_BYTES;
  for (const item of items) {
    const before = []; // story'ga javob belgisi gapdan oldin turadi
    const after = [];
    for (const m of item.media) {
      const file = await downloadMedia(m, budget);
      const where = m.type === 'story_reply' ? before : after;
      if (!file) {
        where.push(mediaLine(m, true));
        continue;
      }
      budget -= file.size;
      mediaParts.push({ inlineData: { mimeType: file.mimeType, data: file.data } });
      where.push(mediaLine(m));
      if (VIDEO_TYPES.has(m.type) && item.mid) watchedVideos.add(item.mid);
    }
    lines.push(...before, ...(item.text ? [item.text] : []), ...after);
  }
  if (!lines.length) return sendMessage(accountId, senderId, NON_TEXT_ANSWER);
  for (const mid of watchedVideos) await reactLove(accountId, senderId, mid);
  await replyTo(accountId, senderId, lines.join('\n'), mediaParts);
}

async function replyTo(accountId, senderId, text, mediaParts = []) {
  const turns = histories.get(senderId) ?? [];
  turns.push({ role: 'user', text });
  let answer;
  try {
    const system = systemFor(await isFriend(senderId));
    answer = await askGemini(turns, mediaParts, system);
  } catch (err) {
    console.error(err.message);
    answer = FALLBACK_ANSWER;
  }
  turns.push({ role: 'model', text: answer });
  saveHistory(senderId, turns);

  await sendMessage(accountId, senderId, answer);
}

// Egasi bu odam bilan o'zi yozishmagan bo'lsa — bot darhol javob beradi.
// Yozishgan bo'lsa — egasining javobini REPLY_DELAY_MINUTES kutamiz. Vaqt birinchi javobsiz
// xabardan hisoblanadi; shu orada kelgan xabarlarga bitta javob beriladi.
function queueReply(accountId, senderId, item) {
  const from = `${senderId}${item.kinds.length ? ` (ilova: ${item.kinds.join(', ')})` : ''}`;
  if (!ownerChats.has(senderId)) {
    console.log(`Xabar keldi: ${from} — egasi bu odamga yozmagan, bot darhol javob beradi.`);
    respond(accountId, senderId, [item]).catch((err) => console.error(`Javob yuborilmadi (${senderId}):`, err.message));
    return;
  }
  let p = pending.get(senderId);
  if (!p) {
    p = { accountId, items: [], timer: null };
    pending.set(senderId, p);
    p.timer = setTimeout(() => {
      flushPending(senderId).catch((err) => console.error(`Javob yuborilmadi (${senderId}):`, err.message));
    }, REPLY_DELAY_MS);
    console.log(`Xabar keldi: ${from} — egasi bu odam bilan yozishgan, uning javobi ${REPLY_DELAY_MINUTES} daqiqa kutiladi.`);
  } else {
    console.log(`Xabar keldi: ${from} — kutish davom etyapti.`);
  }
  p.items.push(item);
}

async function flushPending(senderId) {
  const p = pending.get(senderId);
  if (!p) return;
  pending.delete(senderId);
  console.log(`Egasi ${REPLY_DELAY_MINUTES} daqiqada javob bermadi — bot ${senderId} ga yozyapti.`);
  await respond(p.accountId, senderId, p.items);
}

// Egasi o'zi yozdi: endi bu odam yozsa bot egasini kutadi; kutilayotgan javob bekor qilinadi,
// gaplar suhbat tarixiga qo'shiladi
function ownerReplied(customerId, text) {
  if (!ownerChats.has(customerId)) console.log(`Egasi ${customerId} ga o'zi yozdi — endi bu suhbatda bot egasini kutadi.`);
  ownerChats.add(customerId);
  const turns = histories.get(customerId) ?? [];
  const p = pending.get(customerId);
  if (p) {
    clearTimeout(p.timer);
    pending.delete(customerId);
    const lines = p.items.flatMap(itemLines);
    if (lines.length) turns.push({ role: 'user', text: lines.join('\n') });
    console.log(`Egasi o'zi javob berdi — bot ${customerId} ga yozmaydi.`);
  }
  if (text) {
    turns.push({ role: 'model', text: `${OWNER_PREFIX}: ${text}` });
    addOwnerSample(text);
  }
  saveHistory(customerId, turns);
}

async function handleEvent(body) {
  if (body?.object !== 'instagram') return;
  for (const entry of body.entry ?? []) {
    for (const event of entry.messaging ?? []) {
      const msg = event.message;
      if (!msg || msg.is_deleted) continue;

      if (msg.is_echo) {
        // Akkauntdan yuborilgan xabar. Bot yubormagan bo'lsa — demak egasi o'zi yozdi.
        const customerId = event.recipient?.id;
        if (customerId && !isOwnEcho(customerId, msg)) ownerReplied(customerId, msg.text);
        continue;
      }

      if (!msg.mid || seenMessageIds.has(msg.mid)) continue;
      remember(seenMessageIds, msg.mid);

      const senderId = event.sender?.id;
      if (!senderId || senderId === entry.id) continue;
      // Matn logga yozilmaydi — faqat kimdan kelgani va ilova turi
      const item = {
        mid: msg.mid,
        text: msg.text,
        media: mediaOf(msg),
        // ilova turi va payload maydonlarining nomlari (qiymatlarisiz) — Instagram formatini logdan ko'rish uchun
        kinds: [
          ...(msg.reply_to?.story ? ['story_reply'] : []),
          ...(msg.attachments ?? [])
            .filter((a) => a?.type)
            .map((a) => (a.payload ? `${a.type}[${Object.keys(a.payload).join(',')}]` : a.type)),
        ],
      };
      // VIDEOGA_YOZMA ro'yxatidagi odamning videolari tashlab yuboriladi; faqat video bo'lsa — bot jim turadi
      if (item.media.some((m) => VIDEO_TYPES.has(m.type)) && await inList(NO_VIDEO_USERS, senderId)) {
        item.media = item.media.filter((m) => !VIDEO_TYPES.has(m.type));
        if (!item.text && !item.media.length) {
          console.log(`Xabar keldi: ${senderId} (ilova: ${item.kinds.join(', ')}) — VIDEOGA_YOZMA ro'yxatida, bot javob bermaydi.`);
          continue;
        }
      }
      // Server qayta ishga tushgan bo'lsa — avval shu odam bilan suhbatni Instagram'dan tiklaymiz
      await ensureRestored(entry.id, senderId, item);
      queueReply(entry.id, senderId, item);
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
  console.log(`Instagram AI-bot ${PORT}-portda ishlayapti (model: ${GEMINI_MODEL}, Graph API: ${GRAPH_BASE_URL}, `
    + `egasi yozishgan suhbatlarda uning javobi ${REPLY_DELAY_MINUTES} daqiqa kutiladi, boshqalarga darhol javob; `
    + `video/rasm ${(MAX_MEDIA_BYTES / 1048576).toFixed(0)} MB gacha ko'riladi; do'stlar ro'yxatida: ${FRIENDS.size} ta; videosiga javob berilmaydiganlar: ${NO_VIDEO_USERS.size} ta).`);
  if (missing.length) console.warn(`Diqqat, sozlanmagan: ${missing.join(', ')}`);
});
