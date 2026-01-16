from typing import List, Optional
import json
from openai import OpenAI

from app.config import settings
from app.schemas.comment import CommentAnalysis


class AIService:
    """Service for AI-powered comment analysis and reply generation"""
    
    def __init__(self):
        self.client = None
        if settings.OPENAI_API_KEY:
            self.client = OpenAI(api_key=settings.OPENAI_API_KEY)
    
    def analyze_comment(self, content: str, platform: str, rating: Optional[int] = None) -> CommentAnalysis:
        """
        Analyze a comment using AI to determine sentiment, urgency, risk, and category.
        Falls back to rule-based analysis if OpenAI is not configured.
        """
        if self.client:
            return self._analyze_with_openai(content, platform, rating)
        else:
            return self._analyze_with_rules(content, rating)
    
    def _analyze_with_openai(self, content: str, platform: str, rating: Optional[int] = None) -> CommentAnalysis:
        """Use OpenAI to analyze the comment"""
        prompt = f"""
        Analyze the following customer comment/review and provide a JSON response with these fields:
        - sentiment: "positive", "neutral", or "negative"
        - urgency: "high", "medium", or "low"
        - risk_level: "high", "medium", "low", or "none" (high = potential viral complaint)
        - category: one of "service", "product", "delivery", "price", "inquiry", "complaint", "other"
        
        Platform: {platform}
        {f'Rating: {rating}/5 stars' if rating else ''}
        
        Comment: "{content}"
        
        Respond ONLY with valid JSON, no other text.
        """
        
        try:
            response = self.client.chat.completions.create(
                model=settings.OPENAI_MODEL,
                messages=[
                    {"role": "system", "content": "You are a customer feedback analyst. Respond only with JSON."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3,
                max_tokens=150
            )
            
            result = json.loads(response.choices[0].message.content)
            return CommentAnalysis(**result)
        except Exception as e:
            print(f"OpenAI analysis error: {e}")
            return self._analyze_with_rules(content, rating)
    
    def _analyze_with_rules(self, content: str, rating: Optional[int] = None) -> CommentAnalysis:
        """Rule-based fallback analysis"""
        content_lower = content.lower()
        
        # Sentiment analysis
        negative_words = ["悪い", "最悪", "ひどい", "遅い", "まずい", "失望", "がっかり", "二度と", "返品", "怒"]
        positive_words = ["良い", "最高", "素晴らしい", "美味しい", "親切", "感謝", "また", "おすすめ", "満足", "嬉しい"]
        
        neg_count = sum(1 for word in negative_words if word in content_lower)
        pos_count = sum(1 for word in positive_words if word in content_lower)
        
        if rating:
            if rating >= 4:
                sentiment = "positive"
            elif rating <= 2:
                sentiment = "negative"
            else:
                sentiment = "neutral"
        elif neg_count > pos_count:
            sentiment = "negative"
        elif pos_count > neg_count:
            sentiment = "positive"
        else:
            sentiment = "neutral"
        
        # Risk level
        risk_words = ["訴える", "炎上", "拡散", "二度と", "最悪", "詐欺", "返金"]
        has_risk = any(word in content_lower for word in risk_words)
        risk_level = "high" if has_risk else ("medium" if sentiment == "negative" else "none")
        
        # Urgency
        if sentiment == "negative" or has_risk:
            urgency = "high"
        elif "?" in content or "質問" in content_lower:
            urgency = "medium"
        else:
            urgency = "low"
        
        # Category
        if any(word in content_lower for word in ["配送", "届", "遅"]):
            category = "delivery"
        elif any(word in content_lower for word in ["接客", "店員", "対応"]):
            category = "service"
        elif any(word in content_lower for word in ["商品", "製品", "品質"]):
            category = "product"
        elif any(word in content_lower for word in ["価格", "高い", "安い", "値段"]):
            category = "price"
        elif "?" in content or "質問" in content_lower:
            category = "inquiry"
        elif sentiment == "negative":
            category = "complaint"
        else:
            category = "other"
        
        return CommentAnalysis(
            sentiment=sentiment,
            urgency=urgency,
            risk_level=risk_level,
            category=category
        )
    
    def generate_replies(
        self,
        comment: str,
        platform: str,
        num_options: int = 3,
        use_emoji: bool = True,
        sentiment: Optional[str] = None
    ) -> List[str]:
        """
        Generate reply options for a comment.
        Falls back to template-based replies if OpenAI is not configured.
        """
        if self.client:
            return self._generate_with_openai(comment, platform, num_options, use_emoji, sentiment)
        else:
            return self._generate_with_templates(platform, num_options, use_emoji, sentiment)
    
    def _generate_with_openai(
        self,
        comment: str,
        platform: str,
        num_options: int,
        use_emoji: bool,
        sentiment: Optional[str]
    ) -> List[str]:
        """Use OpenAI to generate reply options"""
        tone_guide = {
            "google": "フォーマルで丁寧なビジネストーン",
            "instagram": "柔らかく親しみやすいトーン",
            "tiktok": "カジュアルで短めのトーン",
            "facebook": "丁寧で誠実なトーン"
        }
        
        emoji_instruction = "絵文字を適度に使用してください。" if use_emoji else "絵文字は使用しないでください。"
        
        prompt = f"""
        以下の顧客コメントに対する返信を{num_options}パターン生成してください。
        
        プラットフォーム: {platform}
        トーン: {tone_guide.get(platform, "丁寧なトーン")}
        {emoji_instruction}
        
        顧客コメント: "{comment}"
        
        各返信は改行で区切って、番号なしで出力してください。
        """
        
        try:
            response = self.client.chat.completions.create(
                model=settings.OPENAI_MODEL,
                messages=[
                    {"role": "system", "content": "あなたは顧客対応のプロフェッショナルです。適切で心のこもった返信を生成してください。"},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7,
                max_tokens=500
            )
            
            replies = response.choices[0].message.content.strip().split("\n\n")
            return [r.strip() for r in replies if r.strip()][:num_options]
        except Exception as e:
            print(f"OpenAI generation error: {e}")
            return self._generate_with_templates(platform, num_options, use_emoji, sentiment)
    
    def _generate_with_templates(
        self,
        platform: str,
        num_options: int,
        use_emoji: bool,
        sentiment: Optional[str]
    ) -> List[str]:
        """Template-based fallback reply generation"""
        templates = {
            "google": {
                "positive": [
                    "ご来店いただきありがとうございます。素晴らしい評価をいただき、スタッフ一同大変嬉しく思います。またのご来店を心よりお待ちしております。",
                    "温かいお言葉をいただき、誠にありがとうございます。お客様にご満足いただけたこと、大変光栄です。今後もご期待に添えるよう努めてまいります。",
                    "貴重なレビューをありがとうございます。お褒めの言葉を励みに、これからもサービス向上に努めてまいります。"
                ],
                "negative": [
                    "この度はご不快な思いをおかけし、誠に申し訳ございません。貴重なご意見として、改善に努めてまいります。",
                    "ご期待に添えず、大変申し訳ございませんでした。いただいたご意見を真摯に受け止め、サービス向上に取り組んでまいります。"
                ]
            },
            "instagram": {
                "positive": [
                    "コメントありがとうございます✨ とても励みになります！",
                    "嬉しいお言葉ありがとうございます💕 今後もよろしくお願いします！",
                    "ありがとうございます🙏 これからも素敵な投稿をお届けしますね！"
                ],
                "negative": [
                    "ご意見ありがとうございます。DMにてご連絡いただけますか？",
                    "ご不便をおかけして申し訳ありません。詳しくお聞かせください。"
                ]
            },
            "tiktok": {
                "positive": [
                    "ありがとう！嬉しい😊",
                    "コメントありがとう✨",
                    "Thanks！また見てね👋"
                ],
                "negative": [
                    "ごめんなさい🙏 DMで詳しく聞かせて！",
                    "ご意見ありがとう。改善します！"
                ]
            },
            "facebook": {
                "positive": [
                    "コメントいただきありがとうございます。今後ともよろしくお願いいたします。",
                    "温かいお言葉をありがとうございます。大変励みになります。",
                    "ご評価いただきありがとうございます。引き続きよろしくお願いいたします。"
                ],
                "negative": [
                    "ご不便をおかけして申し訳ございません。詳細をメッセージでお知らせいただけますでしょうか。",
                    "貴重なご意見をありがとうございます。改善に向けて取り組んでまいります。"
                ]
            }
        }
        
        key = sentiment if sentiment in ["positive", "negative"] else "positive"
        platform_templates = templates.get(platform, templates["google"])
        options = platform_templates.get(key, platform_templates["positive"])
        
        if not use_emoji:
            import re
            options = [re.sub(r'[^\w\s。、！？]', '', opt) for opt in options]
        
        return options[:num_options]


# Singleton instance
ai_service = AIService()

