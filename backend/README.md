# ReplyAI Backend

FastAPI + MySQL バックエンド

## セットアップ

### 1. Python環境

```bash
cd backend
python -m venv venv

# Windows
.\venv\Scripts\activate

# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
```

### 2. MySQL セットアップ

MySQLをインストールし、データベースを作成:

```sql
CREATE DATABASE replyai CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'replyai'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON replyai.* TO 'replyai'@'localhost';
FLUSH PRIVILEGES;
```

### 3. 環境変数

`.env`ファイルを作成:

```env
# Database
DATABASE_URL=mysql+pymysql://replyai:your_password@localhost:3306/replyai

# JWT
SECRET_KEY=your-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# OpenAI (optional)
OPENAI_API_KEY=sk-your-api-key

# CORS
CORS_ORIGINS=["http://localhost:3000"]
```

### 4. 起動

```bash
uvicorn app.main:app --reload --port 8000
```

## API ドキュメント

開発モードでは以下でアクセス可能:

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## API エンドポイント

### 認証
- `POST /api/v1/auth/register` - ユーザー登録
- `POST /api/v1/auth/login` - ログイン
- `POST /api/v1/auth/refresh` - トークン更新
- `GET /api/v1/auth/me` - 現在のユーザー情報

### コメント
- `GET /api/v1/comments/` - コメント一覧
- `GET /api/v1/comments/{id}` - コメント詳細
- `POST /api/v1/comments/{id}/analyze` - AI分析実行
- `GET /api/v1/comments/stats/summary` - 統計

### 返信
- `GET /api/v1/replies/drafts` - ドラフト一覧
- `POST /api/v1/replies/drafts` - ドラフト作成
- `POST /api/v1/replies/generate` - AI返信生成
- `GET /api/v1/replies/rules` - 自動返信ルール一覧

### チーム
- `GET /api/v1/teams/` - チーム一覧
- `POST /api/v1/teams/` - チーム作成
- `GET /api/v1/teams/{id}/members` - メンバー一覧

### ダッシュボード
- `GET /api/v1/dashboard/stats` - 統計
- `GET /api/v1/dashboard/sentiment-breakdown` - 感情分析
- `GET /api/v1/dashboard/usage` - 利用状況

## ディレクトリ構造

```
backend/
├── app/
│   ├── api/           # APIルーター
│   ├── core/          # セキュリティなど
│   ├── models/        # SQLAlchemyモデル
│   ├── schemas/       # Pydanticスキーマ
│   ├── services/      # ビジネスロジック
│   ├── config.py      # 設定
│   ├── database.py    # DB接続
│   └── main.py        # エントリーポイント
└── requirements.txt
```

