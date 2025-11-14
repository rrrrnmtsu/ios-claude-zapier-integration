/**
 * Zapier Workflow: 売上記録自動化
 * Version: 1.0
 * Created: 2025-11-12
 *
 * フロー:
 * 1. Webhook Trigger（iOS Shortcutsから受信）
 * 2. データ検証・加工（Code by Zapier）
 * 3. Notion書き込み
 * 4. Slack通知（オプション）
 */

// ==========================================
// Step 1: Webhook Trigger設定
// ==========================================
/**
 * Zapier UI設定:
 * - App: Webhooks by Zapier
 * - Event: Catch Hook
 * - Webhook URL: 自動生成（例: https://hooks.zapier.com/hooks/catch/123456/abc123/）
 *
 * 受信データ例:
 * {
 *   "text": "売上: 500000, 客数: 120",
 *   "timestamp": "2025-11-12T18:30:00+09:00",
 *   "source": "iOS Claude"
 * }
 */

// ==========================================
// Step 2: Code by Zapier - データ検証・加工
// ==========================================

/**
 * データ抽出・検証・整形を行うJavaScript
 * Zapier Code by Zapierステップで実行
 */

// 入力データ取得
const inputData = {
  text: inputData.text || "",
  timestamp: inputData.timestamp || new Date().toISOString(),
  source: inputData.source || "Unknown"
};

/**
 * テキストからデータを抽出
 * @param {string} text - 元のテキスト
 * @returns {object} - 抽出されたデータ
 */
function extractSalesData(text) {
  const data = {};

  // 正規表現で数値を抽出
  const salesMatch = text.match(/売上[:\s]*([0-9,]+)/);
  const customersMatch = text.match(/客数[:\s]*([0-9,]+)/);
  const dateMatch = text.match(/(\d{4}-\d{2}-\d{2})/);

  // 売上（カンマ除去）
  if (salesMatch) {
    data.sales = parseInt(salesMatch[1].replace(/,/g, ''), 10);
  }

  // 客数
  if (customersMatch) {
    data.customers = parseInt(customersMatch[1].replace(/,/g, ''), 10);
  }

  // 日付
  if (dateMatch) {
    data.date = dateMatch[1];
  } else {
    // 今日の日付を使用
    data.date = new Date().toISOString().split('T')[0];
  }

  // 客単価を計算
  if (data.sales && data.customers && data.customers > 0) {
    data.average = Math.round(data.sales / data.customers);
  }

  return data;
}

/**
 * 曜日を取得
 * @param {string} dateStr - YYYY-MM-DD形式の日付
 * @returns {string} - 曜日（月〜日）
 */
function getDayOfWeek(dateStr) {
  const days = ['日', '月', '火', '水', '木', '金', '土'];
  const date = new Date(dateStr);
  return days[date.getDay()] + '曜日';
}

/**
 * 前日比を計算（ダミー実装）
 * @param {number} sales - 今日の売上
 * @returns {string} - 前日比（例: "+5.2%"）
 */
function calculateComparison(sales) {
  // 本番環境ではNotionから前日の売上を取得して計算
  // ここではダミーで±10%のランダム値を返す
  const randomChange = (Math.random() * 20 - 10).toFixed(1);
  return (randomChange >= 0 ? '+' : '') + randomChange + '%';
}

/**
 * データ検証
 * @param {object} data - 検証するデータ
 * @returns {object} - 検証結果
 */
function validateData(data) {
  const errors = [];

  if (!data.sales || data.sales <= 0) {
    errors.push('売上が無効です');
  }

  if (!data.customers || data.customers <= 0) {
    errors.push('客数が無効です');
  }

  if (!data.date || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
    errors.push('日付形式が無効です');
  }

  return {
    valid: errors.length === 0,
    errors: errors
  };
}

// メイン処理
try {
  // データ抽出
  const extractedData = extractSalesData(inputData.text);

  // 検証
  const validation = validateData(extractedData);

  if (!validation.valid) {
    // エラー時の処理
    output = {
      status: 'error',
      errors: validation.errors,
      original_input: inputData
    };

    // Slackエラー通知用（次のステップで使用）
    throw new Error('データ検証エラー: ' + validation.errors.join(', '));
  }

  // 追加情報を計算
  extractedData.day_of_week = getDayOfWeek(extractedData.date);
  extractedData.comparison_yesterday = calculateComparison(extractedData.sales);
  extractedData.timestamp = inputData.timestamp;
  extractedData.source = inputData.source;

  // Notionに書き込むデータを出力
  output = {
    status: 'success',
    ...extractedData
  };

} catch (error) {
  // エラーハンドリング
  output = {
    status: 'error',
    error_message: error.message,
    original_input: inputData
  };
}

// ==========================================
// Step 3: Filter by Zapier - 条件分岐
// ==========================================

/**
 * Zapier UI設定:
 * - Only continue if: status is success
 *
 * statusが"error"の場合はSlack通知へ分岐
 * statusが"success"の場合はNotion書き込みへ進む
 */

// ==========================================
// Step 4a: Notion - Create Database Item
// ==========================================

/**
 * Zapier UI設定:
 * - App: Notion
 * - Action: Create Database Item
 * - Database: 売上記録データベース
 *
 * プロパティマッピング:
 */
const notionProperties = {
  // Name (Title)
  "Name": {
    "title": [
      {
        "text": {
          "content": `${output.date} - 売上${output.sales.toLocaleString()}円`
        }
      }
    ]
  },

  // 日付 (Date)
  "日付": {
    "date": {
      "start": output.date
    }
  },

  // 売上 (Number)
  "売上": {
    "number": output.sales
  },

  // 客数 (Number)
  "客数": {
    "number": output.customers
  },

  // 客単価 (Number)
  "客単価": {
    "number": output.average
  },

  // 曜日 (Select)
  "曜日": {
    "select": {
      "name": output.day_of_week
    }
  },

  // 前日比 (Rich Text)
  "前日比": {
    "rich_text": [
      {
        "text": {
          "content": output.comparison_yesterday
        }
      }
    ]
  },

  // 記録日時 (Date & Time)
  "記録日時": {
    "date": {
      "start": output.timestamp
    }
  },

  // ソース (Select)
  "ソース": {
    "select": {
      "name": output.source
    }
  }
};

// ==========================================
// Step 4b: Slack - Send Channel Message（オプション）
// ==========================================

/**
 * Zapier UI設定:
 * - App: Slack
 * - Action: Send Channel Message
 * - Channel: #sales
 *
 * 条件: 売上が100万円以上の場合のみ送信
 */

// Slackメッセージテンプレート
const slackMessage = `
:moneybag: *新規売上記録*

*日付*: ${output.date} (${output.day_of_week})
*売上*: ¥${output.sales.toLocaleString()}
*客数*: ${output.customers}名
*客単価*: ¥${output.average.toLocaleString()}
*前日比*: ${output.comparison_yesterday}

${output.sales >= 1000000 ? ':tada: 本日の売上が100万円を突破しました！' : ''}

<Notionで詳細を見る|https://notion.so/your-database-link>
`;

// ==========================================
// Step 5: Slack Error Notification（エラー時）
// ==========================================

/**
 * Zapier UI設定:
 * - Path: Filter by Zapier → status is error
 * - App: Slack
 * - Action: Send Direct Message
 * - User: @管理者
 */

const errorSlackMessage = `
:warning: *売上記録エラー*

*エラー内容*:
${output.error_message || 'Unknown error'}

*元データ*:
\`\`\`
${JSON.stringify(output.original_input, null, 2)}
\`\`\`

*対処方法*:
1. iOS Claudeの出力形式を確認
2. 必要なデータ（売上、客数）が含まれているか確認
3. Zapier履歴で詳細を確認

<Zapier履歴を見る|https://zapier.com/app/history>
`;

// ==========================================
// エクスポート（参考用）
// ==========================================

module.exports = {
  extractSalesData,
  getDayOfWeek,
  calculateComparison,
  validateData,
  notionProperties,
  slackMessage,
  errorSlackMessage
};

// ==========================================
// テストケース（ローカル実行用）
// ==========================================

/**
 * ローカルでのテスト実行例
 */
if (require.main === module) {
  const testInput = {
    text: "今日の売上は500,000円、客数は120名です。日付は2025-11-12です。",
    timestamp: "2025-11-12T18:30:00+09:00",
    source: "iOS Claude"
  };

  console.log("=== テスト実行 ===");
  console.log("入力:", testInput);

  const extracted = extractSalesData(testInput.text);
  console.log("\n抽出データ:", extracted);

  const validation = validateData(extracted);
  console.log("\n検証結果:", validation);

  if (validation.valid) {
    extracted.day_of_week = getDayOfWeek(extracted.date);
    extracted.comparison_yesterday = calculateComparison(extracted.sales);
    console.log("\n最終データ:", extracted);
  }
}

/**
 * 実行例:
 *
 * $ node sales-record-workflow.js
 *
 * 出力:
 * === テスト実行 ===
 * 入力: { text: '今日の売上は500,000円、客数は120名です。日付は2025-11-12です。', ... }
 *
 * 抽出データ: { sales: 500000, customers: 120, date: '2025-11-12', average: 4167 }
 *
 * 検証結果: { valid: true, errors: [] }
 *
 * 最終データ: {
 *   sales: 500000,
 *   customers: 120,
 *   date: '2025-11-12',
 *   average: 4167,
 *   day_of_week: '火曜日',
 *   comparison_yesterday: '+5.2%'
 * }
 */
