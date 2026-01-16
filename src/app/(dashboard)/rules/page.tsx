"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { Badge } from "@/components/ui/badge";
import {
  Zap,
  Plus,
  Edit,
  Trash2,
  Play,
  Star,
  Shield,
  Smile,
  RefreshCw,
} from "@/components/icons";
import { cn } from "@/lib/utils";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

// Mock data for demo when not logged in
const mockRules: AutoReplyRule[] = [
  {
    id: "1",
    name: "高評価Googleレビュー自動返信",
    platform: "GOOGLE",
    is_active: true,
    min_rating: 4,
    sentiment: "POSITIVE",
    safe_only: true,
    template: "ご来店いただきありがとうございます！素晴らしい評価をいただき、スタッフ一同大変嬉しく思います。またのご来店を心よりお待ちしております。",
    reply_count: 156,
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "2",
    name: "Instagram感謝コメント",
    platform: "INSTAGRAM",
    is_active: true,
    min_rating: null,
    sentiment: "POSITIVE",
    safe_only: true,
    template: "コメントありがとうございます✨ とても励みになります！今後も素敵な投稿をお届けしますので、よろしくお願いします🙏",
    reply_count: 89,
    created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "3",
    name: "TikTok好意的コメント",
    platform: "TIKTOK",
    is_active: false,
    min_rating: null,
    sentiment: "POSITIVE",
    safe_only: true,
    template: "見てくれてありがとう！🎉 次の動画もお楽しみに〜",
    reply_count: 45,
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

interface AutoReplyRule {
  id: string;
  name: string;
  platform: string;
  is_active: boolean;
  min_rating: number | null;
  sentiment: string | null;
  safe_only: boolean;
  template: string;
  reply_count: number;
  created_at: string;
}

function PlatformBadge({ platform }: { platform: string }) {
  const config: Record<string, { label: string; color: string }> = {
    GOOGLE: { label: "Google Business", color: "bg-blue-100 text-blue-700" },
    google: { label: "Google Business", color: "bg-blue-100 text-blue-700" },
    INSTAGRAM: { label: "Instagram", color: "bg-pink-100 text-pink-700" },
    instagram: { label: "Instagram", color: "bg-pink-100 text-pink-700" },
    TIKTOK: { label: "TikTok", color: "bg-gray-100 text-gray-700" },
    tiktok: { label: "TikTok", color: "bg-gray-100 text-gray-700" },
    FACEBOOK: { label: "Facebook", color: "bg-blue-100 text-blue-700" },
    facebook: { label: "Facebook", color: "bg-blue-100 text-blue-700" },
  };

  const { label, color } = config[platform] || { label: platform, color: "bg-gray-100 text-gray-700" };
  return (
    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", color)}>
      {label}
    </span>
  );
}

function RuleCard({
  rule,
  onToggle,
  onDelete,
}: {
  rule: AutoReplyRule;
  onToggle: () => void;
  onDelete: () => void;
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-semibold text-gray-900">{rule.name}</h3>
            <PlatformBadge platform={rule.platform} />
            <Badge variant={rule.is_active ? "success" : "default"}>
              {rule.is_active ? "有効" : "無効"}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onToggle}
              className={cn(
                "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
                rule.is_active ? "bg-primary-600" : "bg-gray-200"
              )}
            >
              <span
                className={cn(
                  "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                  rule.is_active ? "translate-x-6" : "translate-x-1"
                )}
              />
            </button>
            <button className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
              <Edit className="h-4 w-4" />
            </button>
            <button
              onClick={onDelete}
              className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-red-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Conditions */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {rule.min_rating && (
            <div className="flex items-center gap-1 rounded-full bg-yellow-50 px-3 py-1 text-sm text-yellow-700">
              <Star className="h-4 w-4" />
              {rule.min_rating}以上
            </div>
          )}
          {rule.safe_only && (
            <div className="flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-sm text-green-700">
              <Shield className="h-4 w-4" />
              安全のみ
            </div>
          )}
          {rule.sentiment === "POSITIVE" && (
            <div className="flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-sm text-blue-700">
              <Smile className="h-4 w-4" />
              ポジティブ
            </div>
          )}
        </div>

        {/* Template */}
        <div className="mt-4 rounded-lg bg-gray-50 p-4">
          <p className="text-sm font-medium text-gray-500">返信テンプレート：</p>
          <p className="mt-1 text-sm text-gray-700">{rule.template}</p>
        </div>

        {/* Stats */}
        <p className="mt-4 text-sm text-gray-500">
          累計 <span className="font-semibold text-primary-600">{rule.reply_count}</span> 件の自動返信
        </p>
      </CardContent>
    </Card>
  );
}

export default function RulesPage() {
  const [rules, setRules] = useState<AutoReplyRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const fetchRules = async () => {
    setLoading(true);
    const token = localStorage.getItem("access_token");
    const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};

    try {
      const res = await fetch(`${API_URL}/replies/rules`, { headers });
      if (res.ok) {
        const data = await res.json();
        // Fall back to mock data if empty
        if (data.length === 0) {
          setRules(mockRules);
        } else {
          setRules(data);
        }
      } else {
        setRules(mockRules);
      }
    } catch (error) {
      console.error("Failed to fetch rules:", error);
      setRules(mockRules);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRules();
  }, []);

  const handleToggle = async (ruleId: string, currentState: boolean) => {
    const token = localStorage.getItem("access_token");
    try {
      const res = await fetch(`${API_URL}/replies/rules/${ruleId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ is_active: !currentState }),
      });
      if (res.ok) {
        fetchRules();
      }
    } catch (error) {
      console.error("Failed to toggle rule:", error);
    }
  };

  const handleDelete = async (ruleId: string) => {
    const token = localStorage.getItem("access_token");
    try {
      const res = await fetch(`${API_URL}/replies/rules/${ruleId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        fetchRules();
      }
    } catch (error) {
      console.error("Failed to delete rule:", error);
    }
  };

  const activeRulesCount = rules.filter((r) => r.is_active).length;
  const totalReplies = rules.reduce((sum, r) => sum + r.reply_count, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">自動返信ルール</h1>
          <p className="text-sm text-gray-500">条件に基づいた自動返信の設定</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchRules}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
            更新
          </button>
          <button className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700">
            <Plus className="h-4 w-4" />
            新規ルール作成
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <StatCard
          title="有効なルール"
          value={activeRulesCount}
          icon={Play}
          iconBgColor="bg-green-50"
          iconColor="text-green-600"
        />
        <StatCard
          title="累計自動返信"
          value={totalReplies}
          icon={Zap}
          iconBgColor="bg-blue-50"
          iconColor="text-blue-600"
        />
        <StatCard
          title="成功率"
          value="98.5%"
          icon={Shield}
          iconBgColor="bg-purple-50"
          iconColor="text-purple-600"
        />
      </div>

      {/* Rules */}
      <div className="space-y-4">
        {loading ? (
          <Card>
            <CardContent className="flex items-center justify-center py-12">
              <span className="text-gray-500">読み込み中...</span>
            </CardContent>
          </Card>
        ) : rules.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Zap className="h-12 w-12 text-gray-300 mb-4" />
              <p className="text-gray-500">自動返信ルールがありません</p>
              <p className="text-sm text-gray-400 mt-1">
                「新規ルール作成」ボタンからルールを追加してください
              </p>
            </CardContent>
          </Card>
        ) : (
          rules.map((rule) => (
            <RuleCard
              key={rule.id}
              rule={rule}
              onToggle={() => handleToggle(rule.id, rule.is_active)}
              onDelete={() => handleDelete(rule.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}
