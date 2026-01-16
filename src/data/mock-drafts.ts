export interface ReplyDraft {
  id: string;
  platform: "google" | "instagram" | "tiktok" | "facebook";
  originalAuthor: string;
  originalContent: string;
  draftContent: string;
  status: "draft" | "approved" | "posted";
  createdAt: string;
}

export const mockDrafts: ReplyDraft[] = [
  {
    id: "1",
    platform: "instagram",
    originalAuthor: "@田中さくら",
    originalContent: "この商品は本当に先生でした！",
    draftContent: "コメントありがとうございます！お客様に喜んでいただけて大変残念と思います🌟 とりあえずともよろしくお願いいたします！",
    status: "draft",
    createdAt: "2024-01-15T14:30:00",
  },
  {
    id: "2",
    platform: "google",
    originalAuthor: "@山本健太",
    originalContent: "接客がとても丁寧で、店内の雰囲気も良かったです。",
    draftContent: "ご来店誠にありがとうございます。温かいお言葉をいただき、スタッフ一同大変励みになります。またご来店を心よりお待ちしております。",
    status: "approved",
    createdAt: "2024-01-15T12:00:00",
  },
  {
    id: "3",
    platform: "facebook",
    originalAuthor: "@佐藤美咲",
    originalContent: "返品は可能でしょうか？",
    draftContent: "お問い合わせいただきありがとうございます。返品につきましては、商品到着後7日以内であれば承っております。詳細はDMにてご連絡ください。",
    status: "draft",
    createdAt: "2024-01-14T18:30:00",
  },
  {
    id: "4",
    platform: "tiktok",
    originalAuthor: "@ユーザー_xyz123",
    originalContent: "届くのが遅すぎる...",
    draftContent: "この度はお届けが遅れており、大変ご迷惑をおかけしております。現在の配送状況を確認し、DMにてご報告させていただきます。",
    status: "draft",
    createdAt: "2024-01-14T16:00:00",
  },
];

