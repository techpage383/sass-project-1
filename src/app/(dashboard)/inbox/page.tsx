"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { StatusBadge, UrgencyBadge, RiskBadge } from "@/components/ui/badge";
import {
  Search,
  RefreshCw,
  Star,
  GoogleIcon,
  InstagramIcon,
  TikTokIcon,
  FacebookIcon,
} from "@/components/icons";
import { cn } from "@/lib/utils";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

// Mock data for demo when not logged in
const mockComments: Comment[] = [
  {
    id: "1",
    platform: "instagram",
    author_name: "田中さくら",
    content: "この商品は本当に素晴らしいです！リピート確定です✨ 友達にもおすすめしました。",
    rating: null,
    posted_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    status: "NEW",
    sentiment: "POSITIVE",
    urgency: "LOW",
    risk_level: "LOW",
    category: "PRODUCT",
  },
  {
    id: "2",
    platform: "google",
    author_name: "山本健太",
    content: "接客がとても丁寧で、店内の雰囲気も良かったです。お料理も美味しく、また来たいと思います。",
    rating: 5,
    posted_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    status: "UNREPLIED",
    sentiment: "POSITIVE",
    urgency: "MEDIUM",
    risk_level: "LOW",
    category: "SERVICE",
  },
  {
    id: "3",
    platform: "tiktok",
    author_name: "ユーザー_xyz123",
    content: "届くのが遅すぎる...もう二週間経ってるんだけど。対応してほしい。",
    rating: null,
    posted_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    status: "NEW",
    sentiment: "NEGATIVE",
    urgency: "HIGH",
    risk_level: "HIGH",
    category: "DELIVERY",
  },
  {
    id: "4",
    platform: "facebook",
    author_name: "佐藤美咲",
    content: "先日購入した商品についての質問があります。返品は可能ですか？",
    rating: null,
    posted_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    status: "UNREPLIED",
    sentiment: "NEUTRAL",
    urgency: "MEDIUM",
    risk_level: "LOW",
    category: "INQUIRY",
  },
  {
    id: "5",
    platform: "google",
    author_name: "鈴木一郎",
    content: "店員の対応が最悪でした。二度と行きません。",
    rating: 1,
    posted_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    status: "NEW",
    sentiment: "NEGATIVE",
    urgency: "HIGH",
    risk_level: "HIGH",
    category: "COMPLAINT",
  },
  {
    id: "6",
    platform: "instagram",
    author_name: "ファッション好き",
    content: "このコーデ参考になりました！ありがとうございます💕",
    rating: null,
    posted_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    status: "REPLIED",
    sentiment: "POSITIVE",
    urgency: "LOW",
    risk_level: "LOW",
    category: "PRODUCT",
  },
  {
    id: "7",
    platform: "google",
    author_name: "高橋真由",
    content: "普通でした。特に印象に残る点はありませんでした。",
    rating: 3,
    posted_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    status: "UNREPLIED",
    sentiment: "NEUTRAL",
    urgency: "LOW",
    risk_level: "LOW",
    category: "SERVICE",
  },
];

interface Comment {
  id: string;
  platform: "google" | "instagram" | "tiktok" | "facebook";
  author_name: string;
  content: string;
  rating: number | null;
  posted_at: string;
  status: "NEW" | "UNREPLIED" | "REPLIED";
  sentiment: string | null;
  urgency: string | null;
  risk_level: string | null;
  category: string | null;
}

function PlatformIcon({ platform }: { platform: string }) {
  const icons: Record<string, JSX.Element> = {
    google: <GoogleIcon className="h-5 w-5" />,
    GOOGLE: <GoogleIcon className="h-5 w-5" />,
    instagram: <InstagramIcon className="h-5 w-5" />,
    INSTAGRAM: <InstagramIcon className="h-5 w-5" />,
    tiktok: <TikTokIcon className="h-5 w-5" />,
    TIKTOK: <TikTokIcon className="h-5 w-5" />,
    facebook: <FacebookIcon className="h-5 w-5" />,
    FACEBOOK: <FacebookIcon className="h-5 w-5" />,
  };
  return icons[platform] || <GoogleIcon className="h-5 w-5" />;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            "h-3.5 w-3.5",
            star <= rating
              ? "fill-yellow-400 text-yellow-400"
              : "fill-gray-200 text-gray-200"
          )}
        />
      ))}
    </div>
  );
}

function getRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "たった今";
  if (diffMins < 60) return `${diffMins}分前`;
  if (diffHours < 24) return `${diffHours}時間前`;
  if (diffDays < 7) return `${diffDays}日前`;
  return date.toLocaleDateString("ja-JP");
}

function CommentItem({
  comment,
  isSelected,
  onClick,
}: {
  comment: Comment;
  isSelected: boolean;
  onClick: () => void;
}) {
  const statusMap: Record<string, "new" | "unreplied" | "replied"> = {
    NEW: "new",
    UNREPLIED: "unreplied",
    REPLIED: "replied",
  };
  const urgencyMap: Record<string, "high" | "medium" | "low"> = {
    HIGH: "high",
    MEDIUM: "medium",
    LOW: "low",
  };

  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full border-b border-gray-100 p-4 text-left transition-colors hover:bg-gray-50",
        isSelected && "bg-primary-50"
      )}
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0">
          <PlatformIcon platform={comment.platform} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-medium text-gray-900">{comment.author_name}</span>
            {comment.rating && <StarRating rating={comment.rating} />}
          </div>
          <p className="mt-1 line-clamp-2 text-sm text-gray-600">
            {comment.content}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge status={statusMap[comment.status] || "new"} />
            {comment.risk_level && ["HIGH", "MEDIUM"].includes(comment.risk_level) && (
              <RiskBadge hasRisk />
            )}
            {comment.urgency && (
              <UrgencyBadge urgency={urgencyMap[comment.urgency] || "low"} />
            )}
          </div>
        </div>
      </div>
    </button>
  );
}

export default function InboxPage() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "NEW" | "UNREPLIED" | "REPLIED">("all");
  const [platformFilter, setPlatformFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchComments = async () => {
    setLoading(true);
    const token = localStorage.getItem("access_token");
    const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};

    try {
      let url = `${API_URL}/comments/?limit=100`;
      if (filter !== "all") {
        url += `&status=${filter}`;
      }
      if (platformFilter !== "all") {
        url += `&platform=${platformFilter}`;
      }

      const res = await fetch(url, { headers });
      if (res.ok) {
        const data = await res.json();
        // Fall back to mock data if API returns empty array
        if (data.length === 0) {
          console.log("No data from API, using mock data");
          setComments(mockComments);
        } else {
          setComments(data);
        }
      } else {
        // Fall back to mock data on error
        console.log("API error, using mock data");
        setComments(mockComments);
      }
    } catch (error) {
      console.error("Failed to fetch comments:", error);
      // Fall back to mock data on network error
      setComments(mockComments);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [filter, platformFilter]);

  const filteredComments = comments.filter((c) =>
    searchQuery
      ? c.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.author_name.toLowerCase().includes(searchQuery.toLowerCase())
      : true
  );

  const selectedComment = comments.find((c) => c.id === selectedId);

  const statusMap: Record<string, "new" | "unreplied" | "replied"> = {
    NEW: "new",
    UNREPLIED: "unreplied",
    REPLIED: "replied",
  };
  const urgencyMap: Record<string, "high" | "medium" | "low"> = {
    HIGH: "high",
    MEDIUM: "medium",
    LOW: "low",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">受信トレイ</h1>
          <p className="text-sm text-gray-500">コメント・レビューの管理</p>
        </div>
        <button
          onClick={fetchComments}
          className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
          更新
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="コメントを検索..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-gray-200 py-2 pl-10 pr-4 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as typeof filter)}
          className="rounded-lg border border-gray-200 px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
        >
          <option value="all">すべて</option>
          <option value="NEW">新しい</option>
          <option value="UNREPLIED">未返信</option>
          <option value="REPLIED">返信済み</option>
        </select>
        <select
          value={platformFilter}
          onChange={(e) => setPlatformFilter(e.target.value)}
          className="rounded-lg border border-gray-200 px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
        >
          <option value="all">すべて</option>
          <option value="GOOGLE">Google</option>
          <option value="INSTAGRAM">Instagram</option>
          <option value="TIKTOK">TikTok</option>
          <option value="FACEBOOK">Facebook</option>
        </select>
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Comments List */}
        <Card className="overflow-hidden">
          <div className="border-b border-gray-100 px-4 py-3">
            <h2 className="font-semibold text-gray-900">コメント・レビュー</h2>
            <p className="text-xs text-gray-500">{filteredComments.length}件</p>
          </div>
          <div className="max-h-[600px] overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <span className="text-gray-500">読み込み中...</span>
              </div>
            ) : filteredComments.length === 0 ? (
              <div className="flex items-center justify-center py-12">
                <span className="text-gray-500">コメントがありません</span>
              </div>
            ) : (
              filteredComments.map((comment) => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  isSelected={selectedId === comment.id}
                  onClick={() => setSelectedId(comment.id)}
                />
              ))
            )}
          </div>
        </Card>

        {/* Detail Panel */}
        <Card className="flex items-center justify-center p-8">
          {selectedComment ? (
            <div className="w-full space-y-4">
              <div className="flex items-start gap-3">
                <PlatformIcon platform={selectedComment.platform} />
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {selectedComment.author_name}
                  </h3>
                  {selectedComment.rating && (
                    <StarRating rating={selectedComment.rating} />
                  )}
                  <p className="mt-1 text-xs text-gray-500">
                    {getRelativeTime(selectedComment.posted_at)}
                  </p>
                </div>
              </div>
              <p className="text-gray-700">{selectedComment.content}</p>
              <div className="flex flex-wrap gap-2">
                <StatusBadge status={statusMap[selectedComment.status] || "new"} />
                {selectedComment.urgency && (
                  <UrgencyBadge urgency={urgencyMap[selectedComment.urgency] || "low"} />
                )}
                {selectedComment.risk_level && ["HIGH", "MEDIUM"].includes(selectedComment.risk_level) && (
                  <RiskBadge hasRisk />
                )}
              </div>
              {selectedComment.sentiment && (
                <div className="text-sm text-gray-500">
                  感情: <span className={cn(
                    "font-medium",
                    selectedComment.sentiment === "POSITIVE" && "text-green-600",
                    selectedComment.sentiment === "NEUTRAL" && "text-gray-600",
                    selectedComment.sentiment === "NEGATIVE" && "text-red-600"
                  )}>
                    {selectedComment.sentiment === "POSITIVE" ? "ポジティブ" :
                     selectedComment.sentiment === "NEUTRAL" ? "ニュートラル" : "ネガティブ"}
                  </span>
                </div>
              )}
              {selectedComment.category && (
                <div className="text-sm text-gray-500">
                  カテゴリ: <span className="font-medium text-gray-700">{selectedComment.category}</span>
                </div>
              )}
              <div className="pt-4">
                <button className="w-full rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700">
                  AI返信を生成
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-400">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                <svg
                  className="h-8 w-8"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z"
                  />
                </svg>
              </div>
              <p>コメントを選択してください</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
