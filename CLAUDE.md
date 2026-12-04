# 株式会社清新 ホームページ（seishin2015.com）

歯科ディーラー 株式会社清新の会社サイト。制作会社の WordPress から自社管理に移した（2026-12）。
GitHub（seishokai/seishin.hp）→ Cloudflare Workers（静的アセット、名前 `seishin-hp`）で公開。

## 決まりごと
- `public/` の中身がそのまま公開される。ビルドなし・npm なし。素の HTML / CSS / JS だけ
- 共通の見た目は `public/css/style.css`、メニュー・医療関係者の確認は `public/js/site.js`
- ヘッダー・フッター・メニューは各ページに同じものが入っている。メニューを変えるときは**全ページ**直す
- 会社情報（住所・TEL・FAX・許可番号）を変えるときは `grep` で全ページを探して揃える
- 「歯科医療従事者ですか？」の確認は消さない（医療機器・医薬品の情報のため）
- お知らせを足すとき：`public/news/index.html` と `public/index.html` のお知らせ欄の両方に、新しい順で
- 旧サイトのアドレスは `public/_redirects` で新しいページへ転送している
- 制作会社のデザイン・写真・プログラムは使わない（著作権）。文章は清新のもの

## 公開
- 反映：`npx wrangler deploy`（Cloudflare のアカウント）
- 仮のアドレス：https://seishin-hp.<account>.workers.dev
- **本番切り替えのとき**：`public/_headers` の noindex を消す／Cloudflare に seishin2015.com を追加し、
  **メール（MX など）の設定を先に写してから**ネームサーバーを変える
- 旧サイトの保守契約は 2027年8月末まで（解約申請は満了日の1ヶ月前まで）
