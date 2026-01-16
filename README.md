# ReplyAI - SNS口コミ・コメント管理SaaS

SNSコメント・口コミに対してAIが分析・返信文生成を行うB2B向けWeb SaaSツール。

## 機能

- **ダッシュボード**: KPI表示、感情分析、評価トレンド
- **受信トレイ**: コメント・レビュー一覧管理
- **AI分析**: 感情トレンド、リスクアラート、キーワード分析
- **返信ドラフト**: AI生成返信の管理・承認
- **自動返信ルール**: 条件付き自動返信設定
- **アカウント接続**: Google/Instagram/TikTok/Facebook連携
- **チーム管理**: メンバー招待、権限設定
- **課金管理**: プラン選択、利用状況確認

## 技術スタック

### フロントエンド
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui
- Recharts

### バックエンド
- FastAPI (Python)
- MySQL
- SQLAlchemy
- JWT認証

### AI
- OpenAI API (GPT-3.5/4)
- ルールベースフォールバック

## セットアップ

### 1. フロントエンド

```bash
# 依存関係のインストール
npm install

# 開発サーバーの起動
npm run dev
```

http://localhost:3000 でアクセス可能

### 2. バックエンド

```bash
cd backend

# Python仮想環境
python -m venv venv
.\venv\Scripts\activate  # Windows
source venv/bin/activate  # macOS/Linux

# 依存関係のインストール
pip install -r requirements.txt

# MySQLデータベースを作成
# mysql -u root -p
# CREATE DATABASE replyai CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# 環境変数を設定 (.env ファイルを作成)
# DATABASE_URL=mysql+pymysql://root:password@localhost:3306/replyai
# SECRET_KEY=your-secret-key
# OPENAI_API_KEY=sk-your-api-key (オプション)

# 起動
uvicorn app.main:app --reload --port 8000
```

http://localhost:8000/docs でAPI ドキュメント

## ディレクトリ構成

```
replyai/
├── src/                    # フロントエンド (Next.js)
│   ├── app/
│   │   ├── (auth)/         # 認証ページ
│   │   ├── (dashboard)/    # ダッシュボードページ
│   │   └── api/            # API Routes
│   ├── components/
│   │   ├── charts/         # グラフコンポーネント
│   │   └── ui/             # UIコンポーネント
│   ├── data/               # モックデータ
│   └── lib/                # ユーティリティ
│
├── backend/                # バックエンド (FastAPI)
│   └── app/
│       ├── api/            # APIルーター
│       ├── core/           # セキュリティ
│       ├── models/         # SQLAlchemyモデル
│       ├── schemas/        # Pydanticスキーマ
│       └── services/       # AIサービス
│
└── prisma/                 # Prismaスキーマ (参考用)
```

## API エンドポイント

### 認証
- `POST /api/v1/auth/register` - ユーザー登録
- `POST /api/v1/auth/login` - ログイン
- `GET /api/v1/auth/me` - 現在のユーザー

### コメント
- `GET /api/v1/comments/` - コメント一覧
- `POST /api/v1/comments/{id}/analyze` - AI分析

### 返信
- `POST /api/v1/replies/generate` - AI返信生成
- `GET /api/v1/replies/rules` - 自動返信ルール

### ダッシュボード
- `GET /api/v1/dashboard/stats` - 統計
- `GET /api/v1/dashboard/sentiment-breakdown` - 感情分析

## 対応プラットフォーム

1. Google ビジネスプロフィール (優先)
2. Instagram
3. TikTok
4. Facebook

## 環境変数

### フロントエンド (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key
```

### バックエンド (backend/.env)
```
DATABASE_URL=mysql+pymysql://root:password@localhost:3306/replyai
SECRET_KEY=your-jwt-secret-key
OPENAI_API_KEY=sk-your-api-key
```

## 料金プラン

- **スターター**: ¥2,980/月 (3アカウントまで)
- 追加アカウント: ¥2,000/アカウント

## ライセンス

Proprietary - All rights reserved.
