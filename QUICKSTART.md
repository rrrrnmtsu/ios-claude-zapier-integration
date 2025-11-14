# 🚀 クイックスタート - 今すぐ始める（10分）

**対象**: あなた（remma）専用
**プラン**: Zapier Free（無料）
**所要時間**: 10分で最初のワークフローが動く

---

## ⚡ 超速セットアップ

### Step 1: Zapierアカウント作成（2分）

```bash
# ブラウザで開く
open https://zapier.com/
```

1. "Sign Up Free" をクリック
2. Googleアカウントでサインアップ
3. メール認証完了

✅ **完了**

---

### Step 2: Webhook URL取得（2分）

Zapier ダッシュボードで:

1. "Create Zap" をクリック
2. Trigger: "Webhooks by Zapier" → "Catch Hook"
3. URLが表示される:
   ```
   https://hooks.zapier.com/hooks/catch/123456/abc123/
   ```
4. **このURLをコピー** → メモ帳に保存

✅ **完了**

---

### Step 3: Notion設定（3分）

#### 3-1. データベース作成
1. Notionで新規ページ作成
2. タイトル: `日次ログ`
3. `/` → "データベース - フルページ"

#### 3-2. プロパティ追加（最小構成）
| プロパティ名 | タイプ |
|-------------|--------|
| 日付 | Date |
| 内容 | Rich Text |
| カテゴリ | Select（商談/会議/タスク/その他） |

✅ **完了**

---

### Step 4: Zapier連携（2分）

Zapierに戻って:

1. "+ Add action" → "Notion"
2. "Sign in to Notion" → 認証
3. Action: "Create Database Item"
4. Database: `日次ログ` を選択
5. マッピング:
   ```
   日付: {{1. Webhooks by Zapier__date}}
   内容: {{1. Webhooks by Zapier__content}}
   カテゴリ: {{1. Webhooks by Zapier__category}}
   ```
6. "Publish" をクリック

✅ **完了**

---

### Step 5: iOSショートカット作成（1分）

**超簡易版**（後で詳細版にアップグレード可能）:

1. iPhoneで「ショートカット」アプリ
2. "+" → 新規作成
3. アクション追加:
   - **クリップボードを取得**
   - **URLの内容を取得**
     - URL: [Step 2でコピーしたWebhook URL]
     - メソッド: POST
     - ヘッダ: Content-Type: application/json
     - 本文: JSON
       ```json
       {
         "date": "現在の日時（YYYY-MM-DD）",
         "content": "クリップボード",
         "category": "その他"
       }
       ```
   - **通知を表示**: "記録完了！"
4. 名前: `日次メモ`
5. 完了

✅ **完了**

---

## 🎯 テスト実行（1分）

### 1. iOS Claudeで入力
```
今日は3件の商談、2件成約。明日はマーケ会議。
```
応答をコピー

### 2. ショートカット実行
ホーム画面の「日次メモ」をタップ

### 3. Notion確認
日次ログに新しいレコードが追加されている ✅

---

## 🎉 成功！

これで基本的な自動化が完成しました。

**削減時間**: 15分/日 → 30秒/日
**月間効果**: ¥75,000相当

---

## 📚 次のステップ

### すぐにできる改善

1. **詳細版ショートカット**に置き換え
   → [WORKFLOW1_DAILY_MEMO.md](docs/WORKFLOW1_DAILY_MEMO.md) 参照

2. **プロンプトテンプレート**を活用
   ```
   今日の日次メモ。カテゴリ: 商談、重要度: 高。
   [内容]
   ```

3. **1週間運用**して効果測定

### 追加ワークフロー

1週間後、効果を確認できたら:

- **ワークフロー2**: 週次レビュー自動生成
- **ワークフロー3**: 意思決定ログ

詳細: [YOUR_WORKFLOWS.md](docs/YOUR_WORKFLOWS.md)

---

## 💡 ヒント

### 毎日の習慣化
- 業務終了時（18:00）に実行
- Siriに「日次メモ」と話しかけて実行
- 1週間継続すれば習慣化

### データの活用
- 週末にNotion で1週間分を振り返り
- 傾向・パターンを分析
- 次週のアクションに反映

---

## ❓ 困ったら

### よくある問題

**Q: Notionに記録されない**
A: Zapier History で実行ログを確認 → エラーメッセージを確認

**Q: ショートカットが動かない**
A: 設定 → ショートカット → "信頼されていないショートカットを許可"

**Q: Webhook URLがわからない**
A: Zapier → 該当Zap → Trigger設定を開く → URL再表示

### サポート

詳細ガイド: [README.md](README.md)
トラブルシューティング: [WORKFLOW1_DAILY_MEMO.md](docs/WORKFLOW1_DAILY_MEMO.md)

---

**さあ、10分で業務効率化を始めましょう！** 🚀

---

**作成日**: 2025-11-12
**最終更新**: 2025-11-12
