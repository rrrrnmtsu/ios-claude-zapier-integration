# Phase 1: iOS Shortcuts + Zapier Webhooks セットアップガイド

**対象**: 初心者〜中級者
**所要時間**: 1〜2時間
**前提知識**: なし（画像付き手順で誰でも実装可能）

---

## 目次

1. [概要](#概要)
2. [必要なアカウント](#必要なアカウント)
3. [Zapier設定](#zapier設定)
4. [iOS Shortcuts作成](#ios-shortcuts作成)
5. [Notion連携設定](#notion連携設定)
6. [動作確認](#動作確認)
7. [トラブルシューティング](#トラブルシューティング)

---

## 概要

### 実現する機能
iOS Claudeで音声入力した売上データを、iOS Shortcutsを経由してZapierに送信し、自動的にNotionデータベースに記録します。

### アーキテクチャ
```
iOS Claude（音声入力）
    ↓ コピー
iOS Shortcuts（データ変換）
    ↓ Webhook
Zapier（データ処理）
    ↓ API
Notion（データ保存）
```

### 実装後の効果
- **削減時間**: 15分/日 → 1分/日（93%削減）
- **月間効果**: 7.5時間削減 ≒ ¥18,500相当
- **年間効果**: 90時間削減 ≒ ¥222,000相当

---

## 必要なアカウント

### 1. Zapier
- **URL**: https://zapier.com/
- **プラン**: Free（月100タスク）または Starter（$19.99/月、750タスク）
- **登録方法**:
  1. 上記URLにアクセス
  2. "Sign Up Free"をクリック
  3. メールアドレスまたはGoogleアカウントで登録
  4. メール認証完了

### 2. Notion
- **URL**: https://www.notion.so/
- **プラン**: Free（個人利用）
- **登録方法**:
  1. 上記URLにアクセス
  2. "Get Notion free"をクリック
  3. メールアドレスまたはGoogleアカウントで登録

### 3. iOS Claude App
- **App Store**: "Claude" で検索してインストール
- **要件**: iOS 15以上
- **アカウント**: Anthropic Claude アカウント（無料）

### 4. iOS Shortcuts（標準アプリ）
- iPhoneに標準インストール済み
- 見つからない場合: App Storeで"Shortcuts"と検索

---

## Zapier設定

### ステップ1: Zapアカウント作成とログイン

1. https://zapier.com/ にログイン
2. ダッシュボード画面が表示されます

### ステップ2: 新規Zap作成

1. 左上の "Create Zap" ボタンをクリック
2. Zap名を入力: `売上記録自動化`

### ステップ3: Trigger設定（Webhooks by Zapier）

#### 3-1. Triggerアプリ選択
```
1. "Trigger" セクションで検索ボックスに "Webhooks" と入力
2. "Webhooks by Zapier" を選択
3. "Catch Hook" イベントを選択
4. "Continue" をクリック
```

#### 3-2. Webhook URL取得
```
1. 画面に表示されるURLをコピー
   例: https://hooks.zapier.com/hooks/catch/123456/abc123/

2. このURLを安全な場所に保存（後でiOS Shortcutsで使用）

   ⚠️ 重要: このURLは秘密情報です。外部に漏らさないでください
```

#### 3-3. テストデータ送信（後で実施）
```
この段階ではスキップ可能。
iOS Shortcutsからの最初の送信がテストになります。
```

### ステップ4: Action設定（Notionデータベース追加）

#### 4-1. Actionアプリ選択
```
1. "+ Add action" ボタンをクリック
2. 検索ボックスに "Notion" と入力
3. "Notion" アプリを選択
4. "Create Database Item" アクションを選択
5. "Continue" をクリック
```

#### 4-2. Notion認証
```
1. "Sign in to Notion" をクリック
2. Notionログイン画面でアカウント認証
3. Zapierへのアクセス許可を承認
4. "Continue" をクリック
```

#### 4-3. データベース選択
```
後でNotion側でデータベースを作成してから設定します（次セクション）
```

---

## Notion連携設定

### ステップ1: Notionデータベース作成

#### 1-1. 新規ページ作成
```
1. Notionを開く
2. サイドバーの "+ New page" をクリック
3. ページタイトル: `売上記録データベース`
```

#### 1-2. データベース追加
```
1. ページ内で "/" を入力
2. "Database - Full page" を選択
3. データベース名: `売上記録`
```

#### 1-3. プロパティ設定

以下のプロパティ（列）を追加します：

| プロパティ名 | タイプ | 説明 |
|-------------|--------|------|
| **名前（Name）** | Title | 自動生成（日付+売上） |
| **日付** | Date | 売上発生日 |
| **売上** | Number | 売上金額（円） |
| **客数** | Number | 来店客数 |
| **客単価** | Number | 売上 ÷ 客数 |
| **曜日** | Select | 月〜日 |
| **記録日時** | Date & Time | データ記録タイムスタンプ |
| **ソース** | Select | "iOS Claude", "手動入力" 等 |

**プロパティ追加方法**:
```
1. データベースの右端の "+" をクリック
2. プロパティ名を入力
3. タイプを選択
4. "Save" をクリック
```

### ステップ2: ZapierからNotion接続

#### 2-1. データベースID取得
```
1. Notionデータベースページを開く
2. URLをコピー
   例: https://www.notion.so/xxxxx?v=yyyyy

3. "xxxxx" 部分がデータベースID
```

#### 2-2. Zapierで

データベース選択
```
1. Zapierに戻る
2. "Database" ドロップダウンから作成したデータベースを選択
   または、データベースIDを直接入力
```

#### 2-3. プロパティマッピング

Webhook受信データをNotionプロパティに紐付けます：

```javascript
// Webhookから受信するデータ構造
{
  "date": "2025-11-12",
  "sales": 500000,
  "customers": 120,
  "average": 4167,
  "source": "iOS Claude"
}
```

Zapierマッピング設定:
```
Name (Title):
  [日付] - 売上[売上]円

日付 (Date):
  {{ 1. Webhooks by Zapier__date }}

売上 (Number):
  {{ 1. Webhooks by Zapier__sales }}

客数 (Number):
  {{ 1. Webhooks by Zapier__customers }}

客単価 (Number):
  {{ 1. Webhooks by Zapier__average }}

記録日時 (Date & Time):
  {{ 1. Webhooks by Zapier__timestamp }}

ソース (Select):
  {{ 1. Webhooks by Zapier__source }}
```

### ステップ3: Zap保存と有効化

```
1. 右上の "Publish" をクリック
2. Zap名確認: `売上記録自動化`
3. "Publish" を再度クリック
4. ステータスが "On" になっていることを確認
```

---

## iOS Shortcuts作成

### ステップ1: Shortcutsアプリを開く

```
1. iPhoneホーム画面から "ショートカット" アプリを開く
2. 右上の "+" をタップ
3. "新規ショートカット" 画面が表示
```

### ステップ2: アクション追加

#### アクション1: クリップボードを取得
```
1. 下部の "アクションを追加" をタップ
2. 検索ボックスで "クリップボード" と入力
3. "クリップボードを取得" を選択
```

#### アクション2: 辞書を作成
```
1. 再度 "+" をタップ
2. 検索ボックスで "辞書" と入力
3. "辞書" を選択
4. 以下の構造でキー・値を設定:

キー: "text"
値: [クリップボード]（前のアクション結果）

キー: "timestamp"
値: [現在の日時]
  - "変数を追加" → "現在の日時" を選択

キー: "source"
値: "iOS Claude"（手動入力）
```

**辞書構造イメージ**:
```json
{
  "text": "今日の売上は50万円、客数は120名",
  "timestamp": "2025-11-12T18:30:00+09:00",
  "source": "iOS Claude"
}
```

#### アクション3: URLの内容を取得
```
1. 再度 "+" をタップ
2. 検索ボックスで "URLの内容" と入力
3. "URLの内容を取得" を選択
4. 詳細設定:

URL:
  [Zapier Webhook URLをペースト]
  例: https://hooks.zapier.com/hooks/catch/123456/abc123/

メソッド: POST

ヘッダを追加:
  キー: Content-Type
  値: application/json

リクエスト本文: JSON

本文:
  [辞書]（前のアクション結果を選択）
```

#### アクション4: 通知を表示
```
1. 再度 "+" をタップ
2. 検索ボックスで "通知" と入力
3. "通知を表示" を選択
4. テキスト入力:

"Zapierに売上データを送信しました ✅"
```

### ステップ3: ショートカット名設定

```
1. 画面上部の "新規ショートカット" をタップ
2. 名前を入力: `売上を記録`
3. アイコンを選択（お好みで）
4. 右上の "完了" をタップ
```

### ステップ4: ホーム画面に追加（オプション）

```
1. 作成したショートカットを長押し
2. "詳細" をタップ
3. "ホーム画面に追加" をタップ
4. アイコン名を確認して "追加" をタップ

これでホーム画面から1タップで実行可能になります
```

---

## 動作確認

### テストフロー全体

#### ステップ1: iOS Claudeでデータ生成

```
1. iOS Claudeアプリを開く
2. 以下のプロンプトを音声またはテキストで入力:

「今日の売上データを記録します。
売上: 50万円
客数: 120名
客単価: 4,167円
日付: 2025-11-12

以下のJSON形式で出力してください:
{
  "date": "2025-11-12",
  "sales": 500000,
  "customers": 120,
  "average": 4167,
  "source": "iOS Claude"
}」

3. Claudeの応答をコピー（長押し → "コピー"）
```

#### ステップ2: ショートカット実行

```
1. ホーム画面の "売上を記録" アイコンをタップ
   または、ショートカットアプリから実行

2. 実行中...（数秒）

3. 通知表示: "Zapierに売上データを送信しました ✅"
```

#### ステップ3: Zapier確認

```
1. Zapier ダッシュボードを開く
2. 左メニュー "Zap History" をクリック
3. 最新の実行履歴を確認:

ステータス: Success ✅
実行時間: 1-3秒
受信データ: [JSON表示]
```

#### ステップ4: Notion確認

```
1. Notionの `売上記録データベース` を開く
2. 新しいレコードが追加されていることを確認:

日付: 2025-11-12
売上: 500,000円
客数: 120名
客単価: 4,167円
ソース: iOS Claude
```

### 期待される結果

✅ **成功時**:
- iOS通知: "Zapierに売上データを送信しました"
- Zapier History: Success表示
- Notion: 新規レコード追加

❌ **失敗時**:
- 次セクションのトラブルシューティングを参照

---

## トラブルシューティング

### 問題1: Webhookが反応しない

**症状**:
- iOS Shortcutsで通知は表示されるが、Zapierに履歴がない

**原因と対策**:
```
1. Webhook URLが間違っている
   → Zapier TriggerページでURLを再確認
   → iOS Shortcutsの "URLの内容を取得" でURL再入力

2. Zapがオフになっている
   → Zapierダッシュボードで該当Zapのステータス確認
   → "On" になっていない場合はトグルをクリック

3. ネットワークエラー
   → Wi-Fiまたはモバイルデータ接続を確認
   → 別のネットワークで再試行
```

### 問題2: Notionに書き込まれない

**症状**:
- Zapier Historyでは成功だが、Notionに反映されない

**原因と対策**:
```
1. Notion統合権限不足
   → Notion設定 → "接続" → Zapier統合を確認
   → データベースへのアクセス権限を付与

2. プロパティマッピングエラー
   → Zapierでプロパティ型を確認
   → Numberプロパティに文字列を送っていないか確認

3. データベースIDが間違っている
   → NotionデータベースURLを再確認
   → Zapierで正しいデータベースを再選択
```

### 問題3: JSON形式エラー

**症状**:
- Zapier Historyに "Invalid JSON" エラー

**原因と対策**:
```
1. ClaudeがJSON形式で出力していない
   → プロンプトを修正:
     「必ずJSON形式のみ出力してください。説明文は不要です」

2. 余分な文字が含まれている
   → Claudeの応答から ```json ``` 部分を除外してコピー
   → または、iOS Shortcutsで正規表現抽出を追加

3. 辞書構造が正しくない
   → iOS Shortcutsの "辞書" アクションを再確認
   → キー名がすべて小文字であることを確認
```

### 問題4: データが正しく抽出されない

**症状**:
- Notionに記録されるが、値が0または空

**原因と対策**:
```
1. Claudeの出力形式が不統一
   → プロンプトを改善:
     「売上: 500000 (カンマなし)
      客数: 120
      のように数値のみ出力」

2. Zapierでのデータ抽出失敗
   → Zapier "Code by Zapier" アクションを追加
   → 正規表現でデータ抽出するJavaScriptを実装（後述）
```

### 問題5: iOS Shortcutsが実行されない

**症状**:
- ショートカットをタップしても何も起こらない

**原因と対策**:
```
1. ショートカットの権限不足
   → 設定 → ショートカット → "信頼されていないショートカットを許可" をオン
   → プライバシー設定でネットワークアクセスを許可

2. アクションエラー
   → ショートカット編集画面で各アクションをタップ
   → エラーメッセージを確認
   → 該当アクションを削除して再追加

3. バックグラウンド実行制限
   → ショートカットアプリをフォアグラウンドで実行
   → 必要に応じてiPhone再起動
```

---

## 高度な設定（オプション）

### データ抽出の自動化

iOS Shortcutsで正規表現を使ってClaude応答から自動的にデータ抽出:

```
アクション追加:
1. "テキストから一致したテキストを取得"
2. パターン: "売上: (\d+)"
3. 変数に保存: [売上]

同様に客数、客単価を抽出し、辞書に含める
```

### Slack通知の追加

Zapierで売上が特定額を超えた場合に通知:

```
Zapierに新しいActionを追加:
1. "Filter by Zapier"
   - 条件: sales > 1000000

2. "Slack" - "Send Channel Message"
   - Channel: #sales
   - Message: "🎉 本日の売上が100万円を突破しました！"
```

### 週次レポート生成

Zapierで毎週月曜日に前週の売上サマリーを生成:

```
新規Zapを作成:
1. Trigger: "Schedule by Zapier" - 毎週月曜9:00

2. Action: "Notion" - "Search Objects"
   - Filter: 日付が先週の範囲

3. Action: "Code by Zapier" - データ集計

4. Action: "Slack" - レポート送信
```

---

## 次のステップ

### 追加ユースケースの実装

1. **議事録作成自動化** → `03_USECASE_MINUTES.md` 参照
2. **顧客対応記録自動化** → `04_USECASE_CRM.md` 参照
3. **タスク管理自動化** → `05_USECASE_TASKS.md` 参照

### Phase 2への移行

月間タスク数が750を超えた、またはより高度な分析が必要になった場合:

→ `06_PHASE2_CLAUDE_API.md` を参照してClaude API統合を実装

---

## サポート

### 公式ドキュメント
- Zapier Help: https://help.zapier.com/
- Notion API: https://developers.notion.com/
- iOS Shortcuts: https://support.apple.com/guide/shortcuts/

### コミュニティ
- Zapier Community: https://community.zapier.com/
- Notion Community: https://www.notion.so/help/category/community

### 本プロジェクトのサポート
- GitHub Issues: [リポジトリURL]
- 実装サンプル: `examples/` ディレクトリ参照

---

**ドキュメント管理**
- 作成日: 2025-11-12
- 最終更新: 2025-11-12
- バージョン: 1.0
- 次回レビュー: 2025-12-12
