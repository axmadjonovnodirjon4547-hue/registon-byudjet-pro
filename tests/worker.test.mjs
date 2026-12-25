import assert from 'node:assert/strict';
import worker from '../cloudflare-worker/worker.js';

function makeMockKv() {
  const map = new Map();
  return {
    async get(k) { return map.has(k) ? map.get(k) : null; },
    async put(k, v) { map.set(k, String(v)); },
    async delete(k) { map.delete(k); }
  };
}

// Fetch mocking without real network
const calls = [];
globalThis.fetch = async (url, opts) => {
  calls.push({ url: String(url), opts });
  if (String(url).includes('/getMe')) {
    return Response.json({ ok: true, result: { username: 'registon_test_bot' } });
  }
  if (String(url).includes('generativelanguage.googleapis.com')) {
    return Response.json({ candidates: [{ content: { parts: [{ text: 'AI tahlil: marja 29%' }] } }] });
  }
  return Response.json({ ok: true, result: { message_id: 1 } });
};

const kv = makeMockKv();
const env = {
  TELEGRAM_BOT_TOKEN: '123456:TESTTOKEN_ABC',
  TELEGRAM_CHAT_ID: '-100999',
  APP_ACCESS_KEY: 'REG_KEY_77',
  BOSS_PASSWORD: 'BOSS_PASS_99',
  TELEGRAM_WEBHOOK_SECRET: 'HOOK_SEC',
  GEMINI_API_KEY: 'AIza_TEST',
  BYUDJET_KV: kv
};

// 1. CORS & Access Key check
const rUnauth = await worker.fetch(new Request('https://w.dev/ping', { method: 'POST' }), env);
assert.equal(rUnauth.status, 401, 'Access Key siz 401 qaytishi kerak');

const rPing = await worker.fetch(new Request('https://w.dev/ping', {
  method: 'POST',
  headers: { 'X-Registon-Key': 'REG_KEY_77' }
}), env);
const dPing = await rPing.json();
assert.equal(dPing.ok, true);
assert.equal(dPing.hasKv, true);

// 2. Webhook spoofing protection + contact link + inline approval
const rSpoof = await worker.fetch(new Request('https://w.dev/webhook', { method: 'POST', body: '{}' }), env);
assert.equal(rSpoof.status, 403, 'Secret tokensiz webhook 403 boʻlishi kerak');

await worker.fetch(new Request('https://w.dev/webhook', {
  method: 'POST',
  headers: { 'X-Telegram-Bot-Api-Secret-Token': 'HOOK_SEC' },
  body: JSON.stringify({ message: { chat: { id: 555666 }, contact: { phone_number: '+998909902700' } } })
}), env);
assert.equal(await kv.get('phone:998909902700'), '555666', 'Telefon Telegram chat_id ga bogʻlanishi kerak');

// 3. OTP send & server-side verify
await worker.fetch(new Request('https://w.dev/send-otp', {
  method: 'POST',
  headers: { 'X-Registon-Key': 'REG_KEY_77', 'Content-Type': 'application/json' },
  body: JSON.stringify({ phone: '+998909902700', fullName: 'Nodir <script>', code: '654321' })
}), env);
const otpSendCall = calls[calls.length - 1];
const otpPayload = JSON.parse(otpSendCall.opts.body);
assert.equal(otpPayload.chat_id, '555666', 'OTP bogʻlangan xodimning oʻz Telegramiga borishi kerak');
assert.ok(!otpPayload.text.includes('<script>'), 'HTML escape ishlashi kerak');

const rBadOtp = await worker.fetch(new Request('https://w.dev/verify-otp', {
  method: 'POST',
  headers: { 'X-Registon-Key': 'REG_KEY_77', 'Content-Type': 'application/json' },
  body: JSON.stringify({ phone: '+998909902700', code: '000000' })
}), env);
assert.equal(rBadOtp.status, 401);

const rGoodOtp = await worker.fetch(new Request('https://w.dev/verify-otp', {
  method: 'POST',
  headers: { 'X-Registon-Key': 'REG_KEY_77', 'Content-Type': 'application/json' },
  body: JSON.stringify({ phone: '+998909902700', code: '654321' })
}), env);
assert.equal(rGoodOtp.status, 200);

// 4. Submit budget -> KV storage -> Boss fetch -> Webhook approve
const fd = new FormData();
fd.append('text', '<b>Test byudjet</b>');
fd.append('kod', 'BUD-2701-8888');
fd.append('meta', JSON.stringify({ savedAt: '24.12.2026', lid: { kod: 'BUD-2701-8888', filial: 'Dangʻara' }, javob: { oy: '2027-01' } }));
const rSub = await worker.fetch(new Request('https://w.dev/submit', {
  method: 'POST',
  headers: { 'X-Registon-Key': 'REG_KEY_77' },
  body: fd
}), env);
assert.equal((await rSub.json()).savedKv, true);

// Webhook approve
await worker.fetch(new Request('https://w.dev/webhook', {
  method: 'POST',
  headers: { 'X-Telegram-Bot-Api-Secret-Token': 'HOOK_SEC' },
  body: JSON.stringify({ callback_query: { id: 'cq1', data: 'approve:BUD-2701-8888', from: { first_name: 'Moliya' }, message: { chat: { id: -100999 }, message_id: 9, text: 'Test' } } })
}), env);

const rSubsDenied = await worker.fetch(new Request('https://w.dev/submissions', {
  method: 'POST',
  headers: { 'X-Registon-Key': 'REG_KEY_77', 'X-Role-Secret': 'WRONG' }
}), env);
assert.equal(rSubsDenied.status, 403);

const rSubsOk = await worker.fetch(new Request('https://w.dev/submissions', {
  method: 'POST',
  headers: { 'X-Registon-Key': 'REG_KEY_77', 'X-Role-Secret': 'BOSS_PASS_99' }
}), env);
const dSubs = await rSubsOk.json();
assert.equal(dSubs.submissions.length, 1);
assert.equal(dSubs.submissions[0].reviewStatus, 'approved', 'Webhook tasdiqlashi KV ga yozilishi kerak');

// 5. AI Analyze endpoint
const rAi = await worker.fetch(new Request('https://w.dev/ai-analyze', {
  method: 'POST',
  headers: { 'X-Registon-Key': 'REG_KEY_77', 'Content-Type': 'application/json' },
  body: JSON.stringify({ prompt: 'Analiz qil' })
}), env);
const dAi = await rAi.json();
assert.equal(dAi.ok, true);
assert.ok(dAi.text.includes('29%'));

// 6. Fail-closed /submissions when BOSS_PASSWORD & ADMIN_PASSWORD unset
const rNoPass = await worker.fetch(new Request('https://w.dev/submissions', {
  method: 'POST',
  headers: { 'X-Registon-Key': 'REG_KEY_77' }
}), { ...env, BOSS_PASSWORD: '', ADMIN_PASSWORD: '' });
assert.equal(rNoPass.status, 403);

// 7. Central config sync (/save-config & /get-config) + /setup-webhook
const rCfgDenied = await worker.fetch(new Request('https://w.dev/save-config', {
  method: 'POST',
  headers: { 'X-Registon-Key': 'REG_KEY_77', 'X-Role-Secret': 'WRONG', 'Content-Type': 'application/json' },
  body: JSON.stringify({ meyorlar: { ishhaqi: 42 } })
}), env);
assert.equal(rCfgDenied.status, 403);

const rCfgSave = await worker.fetch(new Request('https://w.dev/save-config', {
  method: 'POST',
  headers: { 'X-Registon-Key': 'REG_KEY_77', 'X-Role-Secret': 'BOSS_PASS_99', 'Content-Type': 'application/json' },
  body: JSON.stringify({ meyorlar: { ishhaqi: 42, oqituvchiFoizi: 32 }, customItems: [{ id: 'c1', nom: 'Kofe', guruh: 'ofis', ekran: 9 }], customQuestions: [{ id: 'q1', label: 'Yangi savol' }] })
}), env);
assert.equal((await rCfgSave.json()).ok, true);

const rCfgGet = await worker.fetch(new Request('https://w.dev/get-config', {
  method: 'POST',
  headers: { 'X-Registon-Key': 'REG_KEY_77' }
}), env);
const dCfgGet = await rCfgGet.json();
assert.equal(dCfgGet.config.meyorlar.ishhaqi, 42);
assert.equal(dCfgGet.config.customItems.length, 1);

const rHook = await worker.fetch(new Request('https://w.dev/setup-webhook', {
  method: 'POST',
  headers: { 'X-Registon-Key': 'REG_KEY_77', 'X-Role-Secret': 'BOSS_PASS_99', 'X-Pages-Prefix': '/api' }
}), env);
assert.equal((await rHook.json()).webhookUrl, 'https://w.dev/api/webhook');

// 8. Boss vs Admin role boundaries (/setup-webhook & /save-config reject ADMIN_PASSWORD; /review-submission accepts ADMIN_PASSWORD)
const envWithAdmin = { ...env, ADMIN_PASSWORD: 'ADMIN_PASS_55' };
const rAdminHookDenied = await worker.fetch(new Request('https://w.dev/setup-webhook', {
  method: 'POST',
  headers: { 'X-Registon-Key': 'REG_KEY_77', 'X-Role-Secret': 'ADMIN_PASS_55' }
}), envWithAdmin);
assert.equal(rAdminHookDenied.status, 403, 'Admin webhookni oʻzgartira olmasligi kerak');

const rAdminAuthOk = await worker.fetch(new Request('https://w.dev/verify-role-auth', {
  method: 'POST',
  headers: { 'X-Registon-Key': 'REG_KEY_77', 'X-Role-Secret': 'ADMIN_PASS_55', 'Content-Type': 'application/json' },
  body: JSON.stringify({ role: 'admin' })
}), envWithAdmin);
assert.equal(rAdminAuthOk.status, 200);

const rAdminReview = await worker.fetch(new Request('https://w.dev/review-submission', {
  method: 'POST',
  headers: { 'X-Registon-Key': 'REG_KEY_77', 'X-Role-Secret': 'ADMIN_PASS_55', 'Content-Type': 'application/json' },
  body: JSON.stringify({ kod: 'BUD-2701-8888', status: 'revised', note: 'Arendani tekshiring', reviewer: 'Moliya Admin' })
}), envWithAdmin);
const dRev = await rAdminReview.json();
assert.equal(dRev.ok, true);
assert.equal(dRev.submission.reviewStatus, 'revised');
assert.equal(dRev.submission.reviewNote, 'Arendani tekshiring');

const rLb = await worker.fetch(new Request('https://w.dev/leaderboard', {
  method: 'POST',
  headers: { 'X-Registon-Key': 'REG_KEY_77' }
}), envWithAdmin);
const dLb = await rLb.json();
assert.equal(dLb.ok, true);
assert.equal(dLb.leaderboard.length, 1);
assert.ok(!('tel' in dLb.leaderboard[0]), 'Leaderboard telefon raqamni ochiq chiqarmasligi kerak');

// 7. Foydalanuvchi izoh yuborishi, Admin/Boss o'qishi va javob yozishi
const rCmtSend = await worker.fetch(new Request('https://w.dev/send-comment', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Registon-Key': 'REG_KEY_77' },
  body: JSON.stringify({ author: 'Ali', phone: '901112233', filial: 'Yaypan', role: 'user', text: 'PDF tugmasi qotib qoldi' })
}), envWithAdmin);
assert.equal(rCmtSend.status, 200);
const dCmt = await rCmtSend.json();
assert.equal(dCmt.ok, true);
const cmtId = dCmt.comment.id;

const rCmtNoAuth = await worker.fetch(new Request('https://w.dev/comments', {
  method: 'POST',
  headers: { 'X-Registon-Key': 'REG_KEY_77' }
}), envWithAdmin);
assert.equal(rCmtNoAuth.status, 403);

const rCmtReply = await worker.fetch(new Request('https://w.dev/reply-comment', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Registon-Key': 'REG_KEY_77', 'X-Role-Secret': 'ADMIN_PASS_55' },
  body: JSON.stringify({ id: cmtId, reply: 'Yangilandi, qayta urinib koʻring', reviewer: 'Aziza Admin' })
}), envWithAdmin);
assert.equal(rCmtReply.status, 200);
const dCmtRep = await rCmtReply.json();
assert.equal(dCmtRep.ok, true);
assert.equal(dCmtRep.comment.status, 'answered');

const rMyCmt = await worker.fetch(new Request('https://w.dev/my-comments', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Registon-Key': 'REG_KEY_77' },
  body: JSON.stringify({ authorKey: '901112233' })
}), envWithAdmin);
const dMyCmt = await rMyCmt.json();
assert.equal(dMyCmt.ok, true);
assert.equal(dMyCmt.comments.length, 1);
assert.equal(dMyCmt.comments[0].reply, 'Yangilandi, qayta urinib koʻring');

// 8. Telegram @username saqlash (/webhook /start) va @username bilan OTP yuborish
const rHookUser = await worker.fetch(new Request('https://w.dev/webhook', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Telegram-Bot-Api-Secret-Token': 'HOOK_SEC' },
  body: JSON.stringify({ message: { chat: { id: 987654321 }, from: { username: 'Ali_Registon' }, text: '/start' } })
}), envWithAdmin);
assert.equal(rHookUser.status, 200);
assert.equal(await envWithAdmin.BYUDJET_KV.get('tguser:ali_registon'), '987654321');

const rOtpUserOk = await worker.fetch(new Request('https://w.dev/send-otp', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Registon-Key': 'REG_KEY_77' },
  body: JSON.stringify({ phone: '+998901112233', fullName: 'Ali', code: '654321', tgChatId: '@Ali_Registon' })
}), envWithAdmin);
assert.equal(rOtpUserOk.status, 200);
assert.equal((await rOtpUserOk.json()).via, 'Foydalanuvchi Telegrami ($0)');

const rOtpMissing = await worker.fetch(new Request('https://w.dev/send-otp', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Registon-Key': 'REG_KEY_77' },
  body: JSON.stringify({ phone: '+998901112233', fullName: 'Vali', code: '111222', tgChatId: '@kimdir_yangi' })
}), envWithAdmin);
assert.equal(rOtpMissing.status, 400);

// 9. /start reg_998907778899 deep-link bog'lash va /check-tg-link
const rDeepHook = await worker.fetch(new Request('https://w.dev/webhook', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Telegram-Bot-Api-Secret-Token': 'HOOK_SEC' },
  body: JSON.stringify({ message: { chat: { id: 555666777 }, from: { username: 'deep_user' }, text: '/start reg_998907778899' } })
}), envWithAdmin);
assert.equal(rDeepHook.status, 200);
assert.equal(await envWithAdmin.BYUDJET_KV.get('phone:998907778899'), '555666777');

const rChkLink = await worker.fetch(new Request('https://w.dev/check-tg-link', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Registon-Key': 'REG_KEY_77' },
  body: JSON.stringify({ phone: '+998907778899', tgChatId: '' })
}), envWithAdmin);
const dChk = await rChkLink.json();
assert.equal(dChk.ok, true);
assert.equal(dChk.linked, true);

// 10. Faqat Boss uchun Dang'ara EduTizim faktlari (Admin/Xodimga 403!)
const rDngNoAuth = await worker.fetch(new Request('https://w.dev/save-dangara-snapshot', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Registon-Key': 'REG_KEY_77', 'X-Role-Secret': 'ADMIN_PASS_55' },
  body: JSON.stringify({ oquvchilar: 520, tolov: 520000, chegirmaSoni: 35, chegirmaFoiz: 20 })
}), envWithAdmin);
assert.equal(rDngNoAuth.status, 403, 'Admin Dangara faktini yoza olmasligi kerak');

const rDngSave = await worker.fetch(new Request('https://w.dev/save-dangara-snapshot', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Registon-Key': 'REG_KEY_77', 'X-Role-Secret': 'BOSS_PASS_99' },
  body: JSON.stringify({ oquvchilar: 520, tolov: 520000, chegirmaSoni: 35, chegirmaFoiz: 20, chegirmaSumma: 3640000 })
}), envWithAdmin);
assert.equal(rDngSave.status, 200);
const dDngSave = await rDngSave.json();
assert.equal(dDngSave.ok, true);
assert.equal(dDngSave.snapshot.branchName, "Dang'ara filiali");

const rDngGetAdmin = await worker.fetch(new Request('https://w.dev/get-dangara-snapshot', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Registon-Key': 'REG_KEY_77', 'X-Role-Secret': 'ADMIN_PASS_55' }
}), envWithAdmin);
assert.equal(rDngGetAdmin.status, 403, 'Admin Dangara snapshotni oʻqiy olmasligi kerak');

const rDngGetBoss = await worker.fetch(new Request('https://w.dev/get-dangara-snapshot', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Registon-Key': 'REG_KEY_77', 'X-Role-Secret': 'BOSS_PASS_99' }
}), envWithAdmin);
assert.equal(rDngGetBoss.status, 200);
const dDngGetBoss = await rDngGetBoss.json();
assert.equal(dDngGetBoss.snapshot.oquvchilar, 520);
assert.equal(dDngGetBoss.snapshot.chegirmaSoni, 35);

console.log('✅ ALL WORKER SECURITY & INTEGRATION TESTS PASSED (41 assertions)!');
