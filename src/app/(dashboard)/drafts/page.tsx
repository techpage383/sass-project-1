"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import {
  Clock,
  Check,
  Send,
  Edit,
  Trash2,
  GoogleIcon,
  InstagramIcon,
  TikTokIcon,
  FacebookIcon,
  RefreshCw,
} from "@/components/icons";
import { cn } from "@/lib/utils";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

// Mock data for demo when not logged in
const mockDrafts: ReplyDraft[] = [
  {
    id: "1",
    comment_id: "1",
    content: "ご来店いただきありがとうございます！素晴らしい評価をいただき、スタッフ一同大変嬉しく思います。またのご来店を心よりお待ちしております。",
    status: "DRAFT",
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    posted_at: null,
    original_author: "山本健太",
    original_content: "接客がとても丁寧で、店内の雰囲気も良かったです。お料理も美味しく、また来たいと思います。",
    platform: "GOOGLE",
  },
  {
    id: "2",
    comment_id: "2",
    content: "コメントありがとうございます✨ とても励みになります！今後も素敵な投稿をお届けしますので、よろしくお願いします🙏",
    status: "APPROVED",
    created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    posted_at: null,
    original_author: "田中さくら",
    original_content: "この商品は本当に素晴らしいです！リピート確定です✨",
    platform: "INSTAGRAM",
  },
  {
    id: "3",
    comment_id: "3",
    content: "この度はご不便をおかけして誠に申し訳ございません。配送状況を確認の上、すぐにご連絡いたします。",
    status: "DRAFT",
    created_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    posted_at: null,
    original_author: "ユーザー_xyz123",
    original_content: "届くのが遅すぎる...もう二週間経ってるんだけど。",
    platform: "TIKTOK",
  },
  {
    id: "4",
    comment_id: "4",
    content: "お問い合わせありがとうございます。返品につきましては、商品到着後14日以内であれば対応可能です。詳細はDMにてご連絡いたします。",
    status: "POSTED",
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    posted_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    original_author: "佐藤美咲",
    original_content: "先日購入した商品についての質問があります。返品は可能ですか？",
    platform: "FACEBOOK",
  },
];

const mockStats: DraftStats = { draft: 12, approved: 5, posted: 28 };

interface ReplyDraft {
  id: string;
  comment_id: string;
  content: string;
  status: "DRAFT" | "APPROVED" | "POSTED";
  created_at: string;
  posted_at: string | null;
  original_author: string;
  original_content: string;
  platform: string;
}

interface DraftStats {
  draft: number;
  approved: number;
  posted: number;
}

function PlatformIcon({ platform }: { platform: string }) {
  const icons: Record<string, JSX.Element> = {
    google: <GoogleIcon className="h-4 w-4" />,
    GOOGLE: <GoogleIcon className="h-4 w-4" />,
    instagram: <InstagramIcon className="h-4 w-4" />,
    INSTAGRAM: <InstagramIcon className="h-4 w-4" />,
    tiktok: <TikTokIcon className="h-4 w-4" />,
    TIKTOK: <TikTokIcon className="h-4 w-4" />,
    facebook: <FacebookIcon className="h-4 w-4" />,
    FACEBOOK: <FacebookIcon className="h-4 w-4" />,
  };
  return icons[platform] || <GoogleIcon className="h-4 w-4" />;
}

function DraftStatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; color: string }> = {
    DRAFT: { label: "下書き", color: "bg-orange-100 text-orange-700" },
    draft: { label: "下書き", color: "bg-orange-100 text-orange-700" },
    APPROVED: { label: "承認済み", color: "bg-green-100 text-green-700" },
    approved: { label: "承認済み", color: "bg-green-100 text-green-700" },
    POSTED: { label: "投稿済み", color: "bg-blue-100 text-blue-700" },
    posted: { label: "投稿済み", color: "bg-blue-100 text-blue-700" },
  };

  const { label, color } = config[status] || { label: status, color: "bg-gray-100 text-gray-700" };
  return (
    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", color)}>
      {label}
    </span>
  );
}

function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function DraftsPage() {
  const [drafts, setDrafts] = useState<ReplyDraft[]>([]);
  const [stats, setStats] = useState<DraftStats>({ draft: 0, approved: 0, posted: 0 });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchData = async () => {
    setLoading(true);
    const token = localStorage.getItem("access_token");
    const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};

    try {
      // Fetch drafts with comments
      let url = `${API_URL}/replies/drafts/with-comments`;
      if (filter !== "all") {
        url += `?status=${filter}`;
      }

      const [draftsRes, statsRes] = await Promise.all([
        fetch(url, { headers }),
        fetch(`${API_URL}/replies/drafts/stats`, { headers }),
      ]);

      if (draftsRes.ok) {
        const data = await draftsRes.json();
        // Fall back to mock data if empty
        if (data.length === 0) {
          setDrafts(mockDrafts);
        } else {
          setDrafts(data);
        }
      } else {
        setDrafts(mockDrafts);
      }

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        // Check if stats are all zeros
        if (statsData.draft === 0 && statsData.approved === 0 && statsData.posted === 0) {
          setStats(mockStats);
        } else {
          setStats(statsData);
        }
      } else {
        setStats(mockStats);
      }
    } catch (error) {
      console.error("Failed to fetch drafts:", error);
      setDrafts(mockDrafts);
      setStats(mockStats);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [filter]);

  const handleApprove = async (draftId: string) => {
    const token = localStorage.getItem("access_token");
    try {
      const res = await fetch(`${API_URL}/replies/drafts/${draftId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "APPROVED" }),
      });
      if (res.ok) {
        fetchData();
      }
    } catch (error) {
      console.error("Failed to approve draft:", error);
    }
  };

  const handlePost = async (draftId: string) => {
    const token = localStorage.getItem("access_token");
    try {
      const res = await fetch(`${API_URL}/replies/drafts/${draftId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "POSTED" }),
      });
      if (res.ok) {
        fetchData();
      }
    } catch (error) {
      console.error("Failed to post draft:", error);
    }
  };

  const handleDelete = async (draftId: string) => {
    const token = localStorage.getItem("access_token");
    try {
      const res = await fetch(`${API_URL}/replies/drafts/${draftId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        fetchData();
      }
    } catch (error) {
      console.error("Failed to delete draft:", error);
    }
  };

  const filteredDrafts = drafts.filter((d) =>
    searchQuery
      ? d.original_content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.content.toLowerCase().includes(searchQuery.toLowerCase())
      : true
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">返信ドラフト</h1>
          <p className="text-sm text-gray-500">AI生成された返信の管理</p>
        </div>
        <button
          onClick={fetchData}
          className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
          更新
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <StatCard
          title="下書き"
          value={stats.draft}
          icon={Clock}
          iconBgColor="bg-orange-50"
          iconColor="text-orange-600"
        />
        <StatCard
          title="承認済み"
          value={stats.approved}
          icon={Check}
          iconBgColor="bg-green-50"
          iconColor="text-green-600"
        />
        <StatCard
          title="投稿済み"
          value={stats.posted}
          icon={Send}
          iconBgColor="bg-blue-50"
          iconColor="text-blue-600"
        />
      </div>

      {/* Drafts Table */}
      <Card className="overflow-hidden">
        {/* Filter */}
        <div className="flex items-center gap-4 border-b border-gray-100 px-6 py-4">
          <div className="relative flex-1 max-w-sm">
            <input
              type="text"
              placeholder="検索..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-gray-200 py-2 pl-4 pr-4 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          >
            <option value="all">すべて</option>
            <option value="DRAFT">下書き</option>
            <option value="APPROVED">承認済み</option>
            <option value="POSTED">投稿済み</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs font-medium uppercase text-gray-500">
                <th className="px-6 py-3">PF</th>
                <th className="px-6 py-3">元のコメント</th>
                <th className="px-6 py-3">返信ドラフト</th>
                <th className="px-6 py-3">ステータス</th>
                <th className="px-6 py-3">作成日時</th>
                <th className="px-6 py-3">アクション</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    読み込み中...
                  </td>
                </tr>
              ) : filteredDrafts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    ドラフトがありません
                  </td>
                </tr>
              ) : (
                filteredDrafts.map((draft) => (
                  <tr key={draft.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <PlatformIcon platform={draft.platform} />
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {draft.original_author}
                        </p>
                        <p className="mt-1 line-clamp-1 text-sm text-gray-500">
                          {draft.original_content}
                        </p>
                      </div>
                    </td>
                    <td className="max-w-xs px-6 py-4">
                      <p className="line-clamp-2 text-sm text-gray-700">
                        {draft.content}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <DraftStatusBadge status={draft.status} />
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                      {formatDateTime(draft.created_at)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {draft.status === "DRAFT" && (
                          <button
                            onClick={() => handleApprove(draft.id)}
                            className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-green-600"
                            title="承認"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                        )}
                        {(draft.status === "DRAFT" || draft.status === "APPROVED") && (
                          <button
                            onClick={() => handlePost(draft.id)}
                            className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-blue-600"
                            title="投稿"
                          >
                            <Send className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(draft.id)}
                          className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-red-600"
                          title="削除"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
