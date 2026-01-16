"""
Seed script to generate test data for demo purposes
Run: python seed_data.py
"""
import sqlite3
import uuid
from datetime import datetime, timedelta, timezone
import random

# Sample data
PLATFORMS = ['GOOGLE', 'INSTAGRAM', 'TIKTOK', 'FACEBOOK']
SENTIMENTS = ['POSITIVE', 'NEUTRAL', 'NEGATIVE']
URGENCIES = ['HIGH', 'MEDIUM', 'LOW']
RISK_LEVELS = ['HIGH', 'MEDIUM', 'LOW', 'NONE']
CATEGORIES = ['SERVICE', 'PRODUCT', 'DELIVERY', 'PRICE', 'INQUIRY', 'COMPLAINT', 'OTHER']
STATUSES = ['NEW', 'UNREPLIED', 'REPLIED']

# Japanese sample comments
POSITIVE_COMMENTS = [
    "素晴らしいサービスでした！また利用したいです。",
    "スタッフの対応がとても親切でした。ありがとうございます！",
    "商品の品質が素晴らしく、大満足です。",
    "配送が早くて助かりました。梱包も丁寧でした。",
    "いつも美味しい料理をありがとうございます！",
    "店内の雰囲気も良く、リラックスできました。",
    "コスパ最高です！友達にもおすすめしました。",
    "期待以上の品質で感動しました。",
    "丁寧な説明で安心して購入できました。",
    "何度もリピートしています。最高です！",
]

NEUTRAL_COMMENTS = [
    "普通に良かったです。",
    "特に問題はありませんでした。",
    "まあまあかな。期待通りでした。",
    "可もなく不可もなく。",
    "値段相応だと思います。",
    "初めて利用しましたが、普通でした。",
    "他と比べて特別ではないですが、悪くはないです。",
]

NEGATIVE_COMMENTS = [
    "待ち時間が長すぎます。改善してほしい。",
    "商品が説明と違っていました。返品したいです。",
    "スタッフの態度が悪かったです。",
    "配送が遅れて困りました。連絡もなかったです。",
    "値段の割に品質が良くないです。",
    "二度と利用しません。最悪でした。",
    "問い合わせの返信が遅すぎます。",
    "注文と違う商品が届きました。",
]

AUTHOR_NAMES = [
    "山田太郎", "佐藤花子", "鈴木一郎", "田中美咲", "高橋健太",
    "伊藤さくら", "渡辺翔", "中村優子", "小林大輔", "加藤愛",
    "吉田拓也", "山本恵", "松本隆", "井上麻衣", "木村誠",
]

REPLY_TEMPLATES = {
    'POSITIVE': [
        "ありがとうございます！お褒めの言葉を励みに、今後もサービス向上に努めてまいります。",
        "素敵なレビューをいただき、スタッフ一同大変嬉しく思います。またのご来店をお待ちしております！",
        "温かいお言葉をありがとうございます。これからもご期待に添えるよう精進いたします。",
    ],
    'NEUTRAL': [
        "ご利用いただきありがとうございます。より良いサービスを目指して改善に取り組んでまいります。",
        "貴重なご意見をありがとうございます。今後の参考にさせていただきます。",
    ],
    'NEGATIVE': [
        "この度はご不快な思いをおかけし、誠に申し訳ございません。詳細を確認の上、改善に努めてまいります。",
        "ご期待に添えず申し訳ございませんでした。貴重なご意見として真摯に受け止め、サービス向上に取り組みます。",
    ],
}


def now_utc():
    return datetime.now(timezone.utc)


def get_team_id(cursor):
    """Get the first team ID from database"""
    cursor.execute("SELECT id FROM teams LIMIT 1")
    result = cursor.fetchone()
    if result:
        return result[0]
    return None


def create_social_accounts(cursor, team_id):
    """Create sample social accounts"""
    accounts = []
    
    platforms_data = [
        ('GOOGLE', 'Sample Business', 'google_123', 4.6, 156),
        ('INSTAGRAM', '@sample_insta', 'insta_456', None, None),
        ('TIKTOK', '@sample_tiktok', 'tiktok_789', None, None),
    ]
    
    for platform, name, acc_id, rating, review_count in platforms_data:
        account_id = str(uuid.uuid4())
        cursor.execute("""
            INSERT INTO social_accounts 
            (id, team_id, platform, account_name, account_id, followers, rating, review_count, status, connected_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'CONNECTED', ?, ?)
        """, (
            account_id, team_id, platform, name, acc_id,
            random.randint(1000, 50000),
            rating, review_count,
            now_utc().isoformat(),
            now_utc().isoformat()
        ))
        accounts.append((account_id, platform))
    
    return accounts


def create_comments(cursor, team_id, accounts, count=50):
    """Create sample comments"""
    comments = []
    
    for i in range(count):
        account_id, platform = random.choice(accounts)
        
        # Weighted sentiment distribution (more positive)
        sentiment_weight = random.random()
        if sentiment_weight < 0.6:
            sentiment = 'POSITIVE'
            content = random.choice(POSITIVE_COMMENTS)
            rating = random.randint(4, 5) if platform == 'GOOGLE' else None
            risk_level = 'NONE'
            urgency = 'LOW'
        elif sentiment_weight < 0.85:
            sentiment = 'NEUTRAL'
            content = random.choice(NEUTRAL_COMMENTS)
            rating = 3 if platform == 'GOOGLE' else None
            risk_level = 'LOW'
            urgency = 'MEDIUM'
        else:
            sentiment = 'NEGATIVE'
            content = random.choice(NEGATIVE_COMMENTS)
            rating = random.randint(1, 2) if platform == 'GOOGLE' else None
            risk_level = random.choice(['MEDIUM', 'HIGH'])
            urgency = 'HIGH'
        
        comment_id = str(uuid.uuid4())
        posted_at = now_utc() - timedelta(days=random.randint(0, 30), hours=random.randint(0, 23))
        status = random.choice(STATUSES)
        
        cursor.execute("""
            INSERT INTO comments 
            (id, team_id, social_account_id, external_id, author_name, content, rating, 
             platform, posted_at, sentiment, urgency, risk_level, category, status, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            comment_id, team_id, account_id, f"ext_{i}",
            random.choice(AUTHOR_NAMES),
            content, rating, platform,
            posted_at.isoformat(),
            sentiment, urgency, risk_level,
            random.choice(CATEGORIES),
            status,
            now_utc().isoformat(),
            now_utc().isoformat()
        ))
        comments.append((comment_id, sentiment, platform))
    
    return comments


def create_reply_drafts(cursor, team_id, comments):
    """Create sample reply drafts"""
    drafts_created = 0
    
    for comment_id, sentiment, platform in comments:
        # Only create drafts for some comments
        if random.random() < 0.4:  # 40% of comments have drafts
            templates = REPLY_TEMPLATES.get(sentiment, REPLY_TEMPLATES['POSITIVE'])
            content = random.choice(templates)
            status = random.choice(['DRAFT', 'APPROVED', 'POSTED'])
            
            cursor.execute("""
                INSERT INTO reply_drafts 
                (id, team_id, comment_id, content, status, created_at, updated_at, posted_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                str(uuid.uuid4()), team_id, comment_id, content, status,
                now_utc().isoformat(),
                now_utc().isoformat(),
                now_utc().isoformat() if status == 'POSTED' else None
            ))
            drafts_created += 1
    
    return drafts_created


def create_auto_reply_rules(cursor, team_id):
    """Create sample auto reply rules"""
    rules = [
        ('Google Positive Auto-Reply', 'GOOGLE', 4, 'POSITIVE', True,
         'ありがとうございます！素晴らしい評価をいただき、スタッフ一同大変嬉しく思います。'),
        ('Instagram Thanks', 'INSTAGRAM', None, 'POSITIVE', True,
         'コメントありがとうございます！今後ともよろしくお願いします。'),
    ]
    
    for name, platform, min_rating, sentiment, safe_only, template in rules:
        cursor.execute("""
            INSERT INTO auto_reply_rules 
            (id, team_id, name, platform, is_active, min_rating, sentiment, safe_only, template, reply_count, created_at, updated_at)
            VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?)
        """, (
            str(uuid.uuid4()), team_id, name, platform,
            min_rating, sentiment, 1 if safe_only else 0, template,
            random.randint(10, 100),
            now_utc().isoformat(),
            now_utc().isoformat()
        ))


def main():
    conn = sqlite3.connect('replyai.db')
    cursor = conn.cursor()
    
    # Get existing team
    team_id = get_team_id(cursor)
    if not team_id:
        print("No team found. Please register a user first.")
        return
    
    print(f"Using team ID: {team_id}")
    
    # Clear existing test data
    cursor.execute("DELETE FROM reply_drafts")
    cursor.execute("DELETE FROM comments")
    cursor.execute("DELETE FROM social_accounts")
    cursor.execute("DELETE FROM auto_reply_rules")
    
    # Create new test data
    print("Creating social accounts...")
    accounts = create_social_accounts(cursor, team_id)
    print(f"  Created {len(accounts)} accounts")
    
    print("Creating comments...")
    comments = create_comments(cursor, team_id, accounts, count=50)
    print(f"  Created {len(comments)} comments")
    
    print("Creating reply drafts...")
    drafts_count = create_reply_drafts(cursor, team_id, comments)
    print(f"  Created {drafts_count} drafts")
    
    print("Creating auto reply rules...")
    create_auto_reply_rules(cursor, team_id)
    print("  Created 2 rules")
    
    conn.commit()
    conn.close()
    
    print("\nTest data created successfully!")
    print("You can now test the application with sample data.")


if __name__ == "__main__":
    main()
