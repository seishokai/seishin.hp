// お問い合わせフォームの受け口（Cloudflare Pages Functions）
//  1. 中身を D1（DB: seishin-hp / 表 contacts）に必ず保存する
//  2. メール送信用の Worker（MAILER: seishin-mailer）がつながっていれば、清新の受信アドレス（CONTACT_TO）へ知らせる
//     つながっていなくても保存はできているので、送った人には「送信しました」と返す
// 受信アドレス・送信元は Pages の環境変数 CONTACT_TO / MAIL_FROM で変えられる

const MAX = { name: 60, furigana: 60, tel: 30, email: 120, topic: 40, message: 4000 };
const TOPICS = ['新規開業について', '改装について', '技工所新規開業について', '通常お取引きについて', 'その他'];

function clip(v, n) { return String(v == null ? '' : v).replace(/\r\n?/g, '\n').trim().slice(0, n); }
function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
}

export async function onRequestPost({ request, env }) {
  let f;
  try { f = await request.formData(); } catch { return json({ ok: false, error: '送信内容を読み取れませんでした。' }, 400); }

  // ロボット対策（人には見えない欄に何か入っていたら、受け取ったふりをして捨てる）
  if (clip(f.get('_wpcf7_ak_hp_textarea'), 10)) return json({ ok: true });

  const d = {
    name: clip(f.get('your-name'), MAX.name),
    furigana: clip(f.get('your-furigana'), MAX.furigana),
    tel: clip(f.get('your-tel'), MAX.tel),
    email: clip(f.get('your-email'), MAX.email),
    topic: clip(f.get('your-radio'), MAX.topic),
    message: clip(f.get('your-message'), MAX.message),
  };
  const miss = [];
  if (!d.name) miss.push('お名前');
  if (!d.email) miss.push('メールアドレス');
  if (!d.message) miss.push('メッセージ本文');
  if (miss.length) return json({ ok: false, error: miss.join('・') + 'をご入力ください。' }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return json({ ok: false, error: 'メールアドレスの形をご確認ください。' }, 400);
  if (!TOPICS.includes(d.topic)) d.topic = 'その他';

  const ip = request.headers.get('cf-connecting-ip') || '';
  const now = new Date().toISOString();
  if (!env.DB) return json({ ok: false, error: 'ただいま送信できません。' }, 503);

  // 表が無ければ作る（自己修復）
  await env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS contacts (id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT NOT NULL, name TEXT, furigana TEXT, tel TEXT, email TEXT, topic TEXT, message TEXT, ip TEXT, ua TEXT, mailed INTEGER DEFAULT 0)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS contacts_ip_time ON contacts(ip, created_at)'),
  ]);

  // 同じところから10分に5件まで
  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const cnt = await env.DB.prepare('SELECT COUNT(*) AS n FROM contacts WHERE ip = ? AND created_at > ?').bind(ip, since).first();
  if (cnt && cnt.n >= 5) return json({ ok: false, error: '短い時間に何度も送信されています。少し時間をおいてお試しください。' }, 429);

  const res = await env.DB.prepare(
    'INSERT INTO contacts (created_at, name, furigana, tel, email, topic, message, ip, ua) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).bind(now, d.name, d.furigana, d.tel, d.email, d.topic, d.message, ip, clip(request.headers.get('user-agent'), 300)).run();
  const id = res.meta && res.meta.last_row_id;

  // メールで知らせる（つながっていれば）
  if (env.MAILER && env.CONTACT_TO) {
    const jst = new Date(Date.now() + 9 * 3600 * 1000).toISOString().replace('T', ' ').slice(0, 16);
    const text = [
      'ホームページのお問い合わせフォームから送信がありました。',
      '',
      `受付日時：${jst}（受付番号 ${id}）`,
      `お名前：${d.name}${d.furigana ? `（${d.furigana}）` : ''}`,
      `電話番号：${d.tel || '—'}`,
      `メールアドレス：${d.email}`,
      `お問い合わせ内容：${d.topic}`,
      '',
      '― メッセージ本文 ―',
      d.message,
      '',
      'このメールに返信すると、お問い合わせの方へ届きます。',
    ].join('\n');
    try {
      const r = await env.MAILER.fetch('https://mailer/send', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          to: env.CONTACT_TO,
          from: env.MAIL_FROM || 'noreply@seishokai.dental',
          replyTo: d.email,
          subject: `【ホームページ】お問い合わせ（${d.topic}）${d.name}様`,
          text,
        }),
      });
      if (r.ok && id) await env.DB.prepare('UPDATE contacts SET mailed = 1 WHERE id = ?').bind(id).run();
    } catch (e) { /* 保存はできているので、送った人にはエラーにしない */ }
  }
  return json({ ok: true });
}

export function onRequest() {
  return json({ ok: false, error: 'method' }, 405);
}
