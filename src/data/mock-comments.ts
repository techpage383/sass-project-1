export interface Comment {
  id: string;
  platform: "google" | "instagram" | "tiktok" | "facebook";
  authorName: string;
  authorAvatar?: string;
  content: string;
  rating?: number;
  postedAt: string;
  status: "new" | "unreplied" | "replied";
  urgency: "high" | "medium" | "low";
  hasRisk: boolean;
  sentiment: "positive" | "neutral" | "negative";
}

export const mockComments: Comment[] = [
  {
    id: "1",
    platform: "instagram",
    authorName: "田中さくら",
    content: "この商品は本当に先生でした！リピート確定です✨ 友達にもおすすめしました。",
    postedAt: "2024-01-15T10:30:00",
    status: "new",
    urgency: "low",
    hasRisk: false,
    sentiment: "positive",
  },
  {
    id: "2",
    platform: "google",
    authorName: "山本健太",
    content: "接客がとても丁寧で、店内の雰囲気も良かったです。お料理も美味しく、また来たいと思います。",
    rating: 5,
    postedAt: "2024-01-15T09:00:00",
    status: "unreplied",
    urgency: "medium",
    hasRisk: false,
    sentiment: "positive",
  },
  {
    id: "3",
    platform: "tiktok",
    authorName: "ユーザー_xyz123",
    content: "届くのが遅すぎる...もう二週間経ってるんだけど。",
    postedAt: "2024-01-14T18:00:00",
    status: "new",
    urgency: "high",
    hasRisk: true,
    sentiment: "negative",
  },
  {
    id: "4",
    platform: "facebook",
    authorName: "佐藤美咲",
    content: "先日購入した商品についての質問があります。返品は可能ですか？",
    postedAt: "2024-01-14T15:30:00",
    status: "unreplied",
    urgency: "medium",
    hasRisk: false,
    sentiment: "neutral",
  },
  {
    id: "5",
    platform: "google",
    authorName: "鈴木一郎",
    content: "店員の対応は素晴らしかったです。今後は行きません。",
    rating: 1,
    postedAt: "2024-01-14T12:00:00",
    status: "new",
    urgency: "high",
    hasRisk: true,
    sentiment: "negative",
  },
  {
    id: "6",
    platform: "instagram",
    authorName: "ファッション好き",
    content: "このコーデ参考になりました！ありがとうございます💕",
    postedAt: "2024-01-13T20:00:00",
    status: "replied",
    urgency: "low",
    hasRisk: false,
    sentiment: "positive",
  },
  {
    id: "7",
    platform: "google",
    authorName: "高橋真由",
    content: "普通でした。特に印象に残る点はありませんでした。",
    rating: 3,
    postedAt: "2024-01-13T14:00:00",
    status: "unreplied",
    urgency: "low",
    hasRisk: false,
    sentiment: "neutral",
  },
];

