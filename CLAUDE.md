# 株式会社清新 ホームページ（seishin2015.com）

歯科ディーラー 株式会社清新の会社サイト。制作会社の WordPress から自社管理に移した（2026-12）。
GitHub（seishokai/seishin.hp）の main → Cloudflare Pages（プロジェクト `seishin-hp`）が自動で公開する。

## いまの形
- 旧サイト（WordPress）の表示を**そのまま写した静的サイト**（2026-12-04 にユーザー様指示「全くおんなじにして」）
- `public/` の中身がそのまま公開される。ビルドなし・npm なし
- ページ：`index.html` `about/` `business/` `実績/` `suppliers/` `news/` `contact/` `access/` `topics/テスト/`（お知らせ1件目）
- 見た目・動き：`public/wp/wp-content/themes/system_original_standard/`（旧テーマの CSS・JS・画像）。パスは旧サイトと同じにしてある
- 写真：`public/wp/wp-content/uploads/`（2026-12-05 に全部 AI 生成の画像へ差し替え。ファイル名は旧サイトのまま）
- 色：2026-12-05 に緑→青へ変更（style.css・ロゴ SVG・見出し飾り・ファビコン）
- ヘッダー・フッター・メニューは**各ページに同じものが入っている**。変えるときは全ページ直す（grep で探す）
- 「歯科医療従事者ですか？」の確認は消さない（医療機器・医薬品の情報のため）

## 注意
- デザイン・テーマ・写真の一部は制作会社のもの（著作権）。制作会社の保守契約は 2027年8月末まで
  （解約申請は満了日の1ヶ月前まで）。問題が出たら自社のデザインに差し替える
- お問い合わせフォーム（2026-12-05 から使える）：
  - 画面は旧サイトの Contact Form 7 の見た目のまま。送信は `contact/index.html` 末尾のスクリプト → `/api/contact`
  - 受け口は `functions/api/contact.js`（Pages Functions）。中身は **D1 `seishin-hp` の表 `contacts` に必ず保存**（表は自己修復で作る）
  - 見えない欄（`_wpcf7_ak_hp_textarea`）に入力があればロボットとして捨てる。同じ IP から10分に5件まで
  - **メール通知**は `mailer/`（Worker `seishin-mailer`、Cloudflare のメール送信）を Pages から service binding `MAILER` で呼ぶ。
    Pages の環境変数 `CONTACT_TO`（受信アドレス）と `MAIL_FROM`（既定 noreply@seishokai.dental）。
    この Worker は Claude の環境からは作れない（権限なし）→ 下の「メール通知のつなぎ方」
  - 届いた問い合わせを見る：D1 の `SELECT * FROM contacts ORDER BY id DESC`（`mailed=0` はメール未送信）
- 文字のフォント（use.typekit.net）は制作会社の Adobe Fonts。切れたら代わりの文字で出る
- 旧サイトのアドレスの揺れは `public/_redirects` で吸収

## 本番切り替え（2026-12-05 準備済み・ネームサーバー変更待ち）
- Cloudflare に `seishin2015.com` のゾーンを追加済み（状態 pending）。ネームサーバー：**adam.ns.cloudflare.com / mckinley.ns.cloudflare.com**
- DNS：`@` と `www` → Pages（seishin-hp.pages.dev、プロキシ）。**メールは Xserver のまま**：`mail` A 103.3.1.120・MX 0 mail.seishin2015.com・
  SPF・DKIM（default._domainkey）・`*`／`ftp` A 103.3.1.120（autodiscover など）
  - 旧 MX は `seishin2015.com` 自身だった。ホームページが Pages に移るので `mail.` に変えた
  - **メールソフトのサーバー名が `seishin2015.com` だと切り替え後に送受信できない** → 先に `mail.seishin2015.com`（または sv12279.xserver.jp）に変える
- Pages の `seishin-hp` にカスタムドメイン `seishin2015.com`・`www.seishin2015.com` を追加済み
- 検索除け（noindex）は `public/_headers` で ***.pages.dev だけ**。本番ドメインは検索に出る
- `www` → 素のドメインへの転送ルールは権限が無く未設定（www でも同じページが出る）
- **残り**：ドメインの管理画面（制作会社／Xserver）でネームサーバーを上の2つに変える → ゾーンが active になれば切り替わり完了
- 制作会社の保守契約が終わると Xserver のメールも止まる → それまでにメールの引っ越し先を決める

## メール通知のつなぎ方（1回だけ・Cloudflare のダッシュボード）
1. Workers & Pages → 作成 → GitHub の `seishokai/seishin.hp` を選び、**ルートディレクトリを `mailer`** にして Worker `seishin-mailer` を作る
2. Pages の `seishin-hp` → 設定 → バインディング → サービスバインディング `MAILER` → `seishin-mailer`
3. 同じ画面の環境変数に `CONTACT_TO`＝清新の受信アドレス を入れる → 再デプロイ
4. フォームから1件送って、メールが届くか確かめる
