# kadai3

React + TypeScript の開発環境です。Vite でローカル開発・ビルドし、Firebase Hosting にデプロイできます。

## MVP3: Chakra UI・Supabase

画面はChakra UI v2で構成し、登録フォームはReact Hook Formで入力検証します。Supabase接続には、ルートの`.env.local`に次の値を設定してください（`.env.example`を参照）。

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-publishable-or-anon-key
```

フロントエンドにはSupabaseのpublishable/anon keyだけを設定し、`service_role`キーや秘密鍵は絶対に設定しないでください。Supabaseには`public.records`テーブルと`id`、`title`、`time`列が必要です。`id`は自動生成されるUUID、`time`は0以上の数値として保存されます。RLSポリシーは既存プロジェクトの認証・公開方針に合わせて設定してください。現在の画面にはユーザー認証機能は含まれていません。

`npm test`または`make test`で、画面テストとSupabaseデータの`Record`クラスへの変換テストを実行できます。テストではSupabase通信をリポジトリ層のモックに置き換えます。

## MVP4: 学習記録の編集

各記録の「編集」ボタンから既存の学習内容・時間を変更できます。「保存」でSupabaseを更新し、「キャンセル」では変更を破棄します。編集フォームは新規登録フォームと共通です。
