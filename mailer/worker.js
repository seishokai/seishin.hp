// ホームページのお問い合わせを、清新の受信アドレスへメールで送る。
// 外からは呼べない（workers_dev:false・ルートなし）。Pages の Functions から service binding でだけ呼ばれる。
export default {
  async fetch(req, env) {
    if (req.method !== 'POST') return new Response('method', { status: 405 });
    const m = await req.json();
    await env.EMAIL.send({
      to: m.to,
      from: { email: m.from, name: '株式会社清新 ホームページ' },
      replyTo: m.replyTo || undefined,
      subject: m.subject,
      text: m.text,
    });
    return new Response('ok');
  },
};
