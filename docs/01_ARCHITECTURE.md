# iOS Claude × Zapier連携 - アーキテクチャ設計書

**作成日**: 2025-11-12
**バージョン**: 1.0
**ステータス**: 実装準備完了

---

## 目次

1. [システム概要](#システム概要)
2. [アーキテクチャパターン](#アーキテクチャパターン)
3. [データフロー](#データフロー)
4. [技術スタック](#技術スタック)
5. [セキュリティ設計](#セキュリティ設計)
6. [スケーラビリティ](#スケーラビリティ)

---

## システム概要

### 目的
iOS版Claudeアプリを起点に、Zapierを経由して各種ビジネスツール（Notion、Airtable、Slack等）へのデータ連携を自動化し、業務効率を最大化する。

### 主要機能
1. **音声入力による自動データ記録**
2. **会議議事録の自動生成・配信**
3. **顧客対応記録のCRM連携**
4. **日次レポートの自動生成**
5. **異常値検知とアラート**

### ターゲットユーザー
- 経営者・マネージャー（戦略的意思決定者）
- 営業・マーケティング担当者
- カスタマーサポート担当者
- バックオフィス業務担当者

---

## アーキテクチャパターン

### パターン1: iOS Shortcuts + Zapier Webhooks（基本）

```
┌─────────────────────────────────────────────────────────────┐
│                     iOS Claudeアプリ                          │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  1. ユーザー音声入力                                    │   │
│  │     "今日の売上は50万円、客数120名"                      │   │
│  └──────────────────────────────────────────────────────┘   │
│                           ↓                                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  2. Claude AI処理                                        │   │
│  │     - 自然言語理解                                       │   │
│  │     - データ構造化                                       │   │
│  │     - JSON形式生成                                       │   │
│  └──────────────────────────────────────────────────────┘   │
│                           ↓                                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  3. 手動コピー                                           │   │
│  │     - 応答テキストを選択                                 │   │
│  │     - クリップボードにコピー                             │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                   iOS Shortcutsアプリ                         │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  4. データ抽出・変換                                     │   │
│  │     - クリップボードから取得                             │   │
│  │     - テキストパース                                     │   │
│  │     - JSON構造化                                         │   │
│  │     {                                                    │   │
│  │       "date": "2025-11-12",                             │   │
│  │       "sales": 500000,                                  │   │
│  │       "customers": 120,                                 │   │
│  │       "source": "iOS Claude"                            │   │
│  │     }                                                    │   │
│  └──────────────────────────────────────────────────────┘   │
│                           ↓                                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  5. Webhook送信                                          │   │
│  │     POST https://hooks.zapier.com/...                   │   │
│  │     Headers: Content-Type: application/json             │   │
│  │     Body: [JSON data]                                   │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                           ↓ HTTPS
┌─────────────────────────────────────────────────────────────┐
│                      Zapier Platform                         │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  6. Webhook Trigger                                      │   │
│  │     - データ受信・検証                                   │   │
│  │     - スキーマバリデーション                             │   │
│  └──────────────────────────────────────────────────────┘   │
│                           ↓                                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  7. データ加工（Optional）                               │   │
│  │     - Filter by Zapier（条件分岐）                       │   │
│  │     - Formatter by Zapier（データ整形）                  │   │
│  │     - Code by Zapier（カスタムロジック）                 │   │
│  └──────────────────────────────────────────────────────┘   │
│                           ↓                                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  8. Multi-Action Dispatch                                │   │
│  │     ├─ Notion: ページ作成/更新                           │   │
│  │     ├─ Airtable: レコード追加                            │   │
│  │     ├─ Slack: メッセージ送信                             │   │
│  │     ├─ Gmail: メール送信                                 │   │
│  │     └─ Googleスプレッドシート: 行追加                     │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                           ↓ API Calls
┌─────────────────────────────────────────────────────────────┐
│                     外部サービス統合                          │
│  ┌──────────────┬──────────────┬──────────────┐           │
│  │   Notion     │   Airtable   │     Slack    │           │
│  │              │              │              │           │
│  │  データベース  │     CRM      │   通知配信    │           │
│  └──────────────┴──────────────┴──────────────┘           │
└─────────────────────────────────────────────────────────────┘
```

### パターン2: Claude API + Zapier統合（高度）

```
┌─────────────────────────────────────────────────────────────┐
│                   外部トリガーソース                          │
│  ┌────────────┬──────────────┬───────────────┐            │
│  │  Schedule  │   Webhook    │     Email     │            │
│  │  (定期実行) │  (外部システム)│   (メール受信)  │            │
│  └────────────┴──────────────┴───────────────┘            │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                      Zapier Workflow                         │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  1. Trigger受信                                          │   │
│  │     - データ収集                                         │   │
│  │     - コンテキスト構築                                   │   │
│  └──────────────────────────────────────────────────────┘   │
│                           ↓                                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  2. Code by Zapier - Claude API呼び出し                 │   │
│  │                                                          │   │
│  │  ```javascript                                           │   │
│  │  const response = await fetch(                           │   │
│  │    'https://api.anthropic.com/v1/messages', {            │   │
│  │    method: 'POST',                                       │   │
│  │    headers: {                                            │   │
│  │      'x-api-key': process.env.ANTHROPIC_API_KEY,        │   │
│  │      'anthropic-version': '2023-06-01',                 │   │
│  │      'content-type': 'application/json'                 │   │
│  │    },                                                    │   │
│  │    body: JSON.stringify({                               │   │
│  │      model: 'claude-3-5-sonnet-20241022',               │   │
│  │      max_tokens: 2000,                                  │   │
│  │      messages: [{                                        │   │
│  │        role: 'user',                                     │   │
│  │        content: inputData.prompt                        │   │
│  │      }]                                                  │   │
│  │    })                                                    │   │
│  │  });                                                     │   │
│  │  ```                                                     │   │
│  └──────────────────────────────────────────────────────┘   │
│                           ↓                                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  3. 応答処理・データ抽出                                 │   │
│  │     - JSON解析                                           │   │
│  │     - 構造化データ生成                                   │   │
│  │     - エラーハンドリング                                 │   │
│  └──────────────────────────────────────────────────────┘   │
│                           ↓                                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  4. 条件分岐・ルーティング                               │   │
│  │     IF 優先度 == "高" → Slack緊急通知                    │   │
│  │     ELSE → 通常処理                                      │   │
│  └──────────────────────────────────────────────────────┘   │
│                           ↓                                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  5. Multi-Service Integration                            │   │
│  │     - Notion/Airtable書き込み                            │   │
│  │     - レポート生成                                       │   │
│  │     - 通知配信                                           │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### パターン3: n8n高度統合（無料・カスタマイズ）

```
┌─────────────────────────────────────────────────────────────┐
│                       n8n Workflow                           │
│                                                              │
│  [Webhook Node] → [HTTP Request: Claude API]                │
│       ↓                                                      │
│  [IF Node: 条件分岐]                                         │
│       ├─ 売上 > 100万円 → [Slack Node: 高額通知]             │
│       └─ 売上 <= 100万円 → [Function Node: データ加工]       │
│                              ↓                               │
│                         [Switch Node: ルーティング]          │
│                              ├─ [Notion Node]               │
│                              ├─ [Airtable Node]             │
│                              ├─ [Gmail Node]                │
│                              └─ [Slack Node]                │
│                                                              │
│  並列実行・エラーハンドリング・リトライロジック実装可能       │
└─────────────────────────────────────────────────────────────┘
```

---

## データフロー

### 1. 売上データ記録フロー

#### Input（iOS Claude）
```json
{
  "user_input": "今日の売上は50万円、客数は120名、客単価は4,167円",
  "timestamp": "2025-11-12T18:30:00+09:00",
  "source": "voice_input"
}
```

#### Processing（Zapier/n8n）
```javascript
// ステップ1: データ抽出
const extracted = {
  date: "2025-11-12",
  sales: 500000,
  customers: 120,
  average_per_customer: 4167
};

// ステップ2: バリデーション
if (extracted.sales > 0 && extracted.customers > 0) {
  // 正常処理
} else {
  // エラー通知
}

// ステップ3: 補完計算
extracted.day_of_week = getDayOfWeek(extracted.date); // "火曜日"
extracted.comparison_yesterday = calculateComparison(); // "+5.2%"
```

#### Output（Notion/Airtable）
```json
{
  "notion_page": {
    "database_id": "xxxxx",
    "properties": {
      "日付": { "date": { "start": "2025-11-12" } },
      "売上": { "number": 500000 },
      "客数": { "number": 120 },
      "客単価": { "number": 4167 },
      "曜日": { "select": { "name": "火曜日" } },
      "前日比": { "rich_text": [{ "text": { "content": "+5.2%" } }] }
    }
  }
}
```

### 2. 議事録生成フロー

#### Input（iOS Claude）
```
会議の文字起こしテキスト（5,000文字）
参加者: 山田、佐藤、鈴木
議題: Q4マーケティング戦略
```

#### Processing（Claude API）
```javascript
const prompt = `
以下の会議録音を議事録に整形してください：

${transcript}

フォーマット:
# 会議議事録
**日時**: ${date}
**参加者**: ${attendees}
**議題**: ${subject}

## 討議内容
[サマリー]

## 決定事項
[箇条書き]

## アクションアイテム
- [ ] タスク - 担当者 - 期限
`;

const claudeResponse = await callClaudeAPI(prompt);
```

#### Output（Googleドキュメント + Gmail）
```
Googleドキュメント作成:
  - タイトル: "議事録 - Q4マーケティング戦略 - 2025-11-12"
  - 本文: [整形された議事録]
  - 共有設定: 参加者全員

Gmail送信:
  - To: 山田、佐藤、鈴木
  - Subject: "議事録完成: Q4マーケティング戦略"
  - Body: "議事録が完成しました。[リンク]"
```

### 3. 顧客対応記録フロー

#### Input
```json
{
  "customer_name": "株式会社ABC",
  "inquiry": "商品の返品について",
  "response": "返品手続きを案内し、返金処理を実施",
  "timestamp": "2025-11-12T14:00:00+09:00"
}
```

#### Processing（Claude API - 感情分析）
```javascript
const analysisPrompt = `
以下の顧客対応を分析してください：

顧客名: ${data.customer_name}
問い合わせ: ${data.inquiry}
対応内容: ${data.response}

JSON形式で出力:
{
  "sentiment": "満足/普通/不満/怒り",
  "priority": "低/中/高/緊急",
  "next_action": "フォローアップ内容"
}
`;

const analysis = await callClaudeAPI(analysisPrompt);
```

#### Output（CRM + Slack）
```
Notion CRMデータベース:
  - 顧客名: 株式会社ABC
  - 問い合わせ日: 2025-11-12
  - 感情: 普通
  - 優先度: 中
  - ステータス: 対応完了

Slack通知（条件付き - 優先度"高"以上のみ）:
  - Channel: #customer-support
  - Message: "新規対応記録 - 優先度: 中"
```

---

## 技術スタック

### クライアント側
| コンポーネント | 技術 | バージョン | 備考 |
|---------------|------|-----------|------|
| **音声入力・AI処理** | iOS Claude App | Latest | Anthropic公式アプリ |
| **自動化スクリプト** | iOS Shortcuts | iOS 17+ | Apple標準機能 |
| **データフォーマット** | JSON | - | 標準仕様 |

### 統合プラットフォーム
| プラットフォーム | プラン | 料金 | 推奨用途 |
|----------------|--------|------|----------|
| **Zapier** | Free | $0/月 | 初期検証 |
| **Zapier** | Starter | $19.99/月 | 小規模運用 |
| **Zapier** | Professional | $49/月 | 本格運用 |
| **n8n** | Self-hosted | $0/月 | 技術者向け |
| **Make.com** | Free/Paid | $9〜/月 | Zapier代替 |

### AI・API
| サービス | 用途 | 料金モデル | 推定コスト |
|---------|------|-----------|-----------|
| **Anthropic Claude API** | テキスト処理・分析 | トークン従量課金 | $10〜50/月 |
| **Claude 3.5 Sonnet** | 主力モデル | $3/MTok (入力), $15/MTok (出力) | - |

### データ保存・連携
| サービス | 用途 | 料金 | API対応 |
|---------|------|------|---------|
| **Notion** | ナレッジベース・CRM | $10/月/人 | ✅ Full API |
| **Airtable** | データベース | $20/月/人 | ✅ Full API |
| **Google Workspace** | ドキュメント・スプレッドシート | $680/月/人 | ✅ Full API |
| **Slack** | コミュニケーション | $850/月/人 | ✅ Full API |

---

## セキュリティ設計

### 1. 認証・認可

#### API キー管理
```bash
# 環境変数での管理（推奨）
export ANTHROPIC_API_KEY="sk-ant-api03-xxxxx"
export ZAPIER_WEBHOOK_SECRET="secret_xxxxx"
export NOTION_API_KEY="secret_xxxxx"

# .env.exampleファイル
cat > .env.example <<'EOF'
# Claude API
ANTHROPIC_API_KEY=your_claude_api_key_here

# Zapier
ZAPIER_WEBHOOK_URL=https://hooks.zapier.com/hooks/catch/YOUR_ID/YOUR_HOOK/
ZAPIER_WEBHOOK_SECRET=your_webhook_secret_here

# Notion
NOTION_API_KEY=your_notion_integration_key
NOTION_DATABASE_ID=your_database_id

# Slack
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
EOF

# .gitignore
echo ".env" >> .gitignore
```

#### Webhook署名検証
```javascript
// Zapier Code by Zapier
const crypto = require('crypto');

function verifyWebhookSignature(payload, signature, secret) {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(payload))
    .digest('hex');

  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

// リクエスト検証
if (!verifyWebhookSignature(inputData, headers['X-Zapier-Signature'], process.env.WEBHOOK_SECRET)) {
  throw new Error('Invalid webhook signature');
}
```

### 2. データ暗号化

#### 転送時の暗号化
- すべてのAPI通信はHTTPS/TLS 1.3で暗号化
- Webhook URLは外部に漏洩しないよう管理

#### 保存時の暗号化
```javascript
// 機密情報の暗号化（必要に応じて）
const CryptoJS = require('crypto-js');

function encryptSensitiveData(data, key) {
  return CryptoJS.AES.encrypt(JSON.stringify(data), key).toString();
}

function decryptSensitiveData(encryptedData, key) {
  const bytes = CryptoJS.AES.decrypt(encryptedData, key);
  return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
}
```

### 3. アクセス制御

#### Notionデータベース権限
```
設定:
  - 閲覧: チーム全員
  - 編集: マネージャー以上
  - 削除: 管理者のみ
  - API統合: 専用統合アカウント（最小権限）
```

#### Zapierアクセス制御
```
必須設定:
  - 2要素認証（2FA）有効化
  - IPアドレス制限（Teamプラン以上）
  - ワークフロー実行ログの定期監査
  - 権限の最小化（必要なアクションのみ許可）
```

### 4. データプライバシー

#### GDPR/個人情報保護法対応
```markdown
データ処理方針:
1. 収集するデータ: 顧客名、連絡先、対応履歴
2. 利用目的: 業務効率化、顧客対応品質向上
3. 保存期間: 3年間（法定保存期間）
4. 第三者提供: Claude API、Zapier、Notion（明示的同意）
5. データ主体の権利: アクセス権、訂正権、削除権を保証
```

#### データ削除リクエスト対応
```javascript
// 自動削除フロー
async function deleteCustomerData(customerName) {
  // Notion検索
  const results = await notion.databases.query({
    database_id: process.env.NOTION_DATABASE_ID,
    filter: {
      property: '顧客名',
      title: { equals: customerName }
    }
  });

  // 該当レコード削除
  for (const page of results.results) {
    await notion.pages.update({
      page_id: page.id,
      archived: true // 論理削除
    });
  }

  // 完了通知
  await sendEmail({
    to: requestEmail,
    subject: 'データ削除完了',
    body: `${customerName}様のデータを削除しました。`
  });
}
```

---

## スケーラビリティ

### 成長段階別の構成

#### Stage 1: 個人利用（月100タスク以下）
```
構成:
  - Zapier Free
  - iOS Shortcuts
  - Notion Free

コスト: ¥0/月
処理能力: 月100ワークフロー実行
```

#### Stage 2: 小規模チーム（月750タスク）
```
構成:
  - Zapier Starter
  - Claude API（従量課金）
  - Notion Team

コスト: ¥5,000〜10,000/月
処理能力: 月750ワークフロー実行
削減効果: 月¥50,000〜100,000
ROI: 500〜2,000%
```

#### Stage 3: 中規模組織（月2,000タスク）
```
構成:
  - Zapier Professional
  - Claude API
  - Notion Enterprise
  - n8n並行運用（コスト削減）

コスト: ¥20,000〜30,000/月
処理能力: 月2,000ワークフロー実行
削減効果: 月¥300,000〜500,000
ROI: 1,000〜2,500%
```

#### Stage 4: 大規模組織（月50,000タスク以上）
```
構成:
  - n8nセルフホスト（メイン）
  - Zapier Team（バックアップ）
  - Claude API Enterprise
  - カスタム統合開発

コスト: ¥100,000〜200,000/月
処理能力: 無制限
削減効果: 月¥2,000,000〜
ROI: 1,000〜2,000%
```

### パフォーマンス最適化

#### 1. バッチ処理
```javascript
// 個別処理（非効率）
for (const record of records) {
  await sendToNotion(record); // 各1タスク消費
}
// 合計: 100レコード = 100タスク

// バッチ処理（効率化）
const batches = chunk(records, 10); // 10件ずつまとめる
for (const batch of batches) {
  await sendBatchToNotion(batch); // 1タスクで10件処理
}
// 合計: 100レコード = 10タスク（90%削減）
```

#### 2. キャッシング
```javascript
// Zapier Storage活用
const cache = await StoreClient.getValues(['cached_data']);
if (cache.cached_data && isValidCache(cache.cached_data)) {
  return cache.cached_data; // キャッシュ利用
} else {
  const freshData = await fetchData();
  await StoreClient.setValues({ cached_data: freshData });
  return freshData;
}
```

#### 3. 並列処理
```javascript
// n8nでの並列実行
// Split In Batches Nodeで分割
// 各バッチを並列処理（10倍高速化）
```

---

## モニタリング・ログ

### 実行ログ
```javascript
// Zapier実行ログ
const logEntry = {
  timestamp: new Date().toISOString(),
  workflow_id: 'sales-record-automation',
  status: 'success', // success/error/warning
  execution_time_ms: 1250,
  input_data: inputData,
  output_data: outputData,
  error: null
};

// Slack通知（エラー時のみ）
if (logEntry.status === 'error') {
  await sendSlackAlert(`ワークフローエラー: ${logEntry.error}`);
}
```

### メトリクス収集
```
KPI:
  - ワークフロー成功率: 目標99%以上
  - 平均実行時間: 目標3秒以内
  - 月間削減時間: 目標100時間以上
  - コストパフォーマンス: 目標ROI 500%以上
```

---

## 今後の拡張性

### Phase 4: AI強化（6ヶ月後）
- Claude APIでの高度な分析（感情分析、予測分析）
- 音声入力の精度向上
- マルチモーダル入力（画像、ドキュメント）

### Phase 5: マルチAI統合（1年後）
- GPT-4、Gemini等の併用
- AI間の相互検証
- コスト最適化

### Phase 6: 完全自動化（1.5年後）
- 意思決定の自動化
- 異常検知・自動対応
- プロアクティブな提案機能

---

**ドキュメント管理**
- 最終更新: 2025-11-12
- 次回レビュー予定: 2025-12-12
- バージョン管理: Git

**変更履歴**
- v1.0 (2025-11-12): 初版作成
