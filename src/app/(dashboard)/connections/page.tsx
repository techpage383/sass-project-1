"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  RefreshCw,
  Trash2,
  Link2,
  Star,
  GoogleIcon,
  InstagramIcon,
  TikTokIcon,
  FacebookIcon,
} from "@/components/icons";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/utils";

interface SocialAccount {
  id: string;
  platform: "google" | "instagram" | "tiktok" | "facebook";
  accountName: string;
  handle?: string;
  status: "connected" | "disconnected" | "error";
  connectedAt: string;
  followers?: number;
  rating?: number;
  reviewCount?: number;
}

const mockAccounts: SocialAccount[] = [
  {
    id: "1",
    platform: "instagram",
    accountName: "Instagram",
    handle: "@sample_shop_official",
    status: "connected",
    connectedAt: "2024-01-01",
    followers: 12500,
  },
  {
    id: "2",
    platform: "tiktok",
    accountName: "TikTok",
    handle: "@sample_tiktok",
    status: "connected",
    connectedAt: "2024-01-05",
    followers: 8200,
  },
  {
    id: "3",
    platform: "facebook",
    accountName: "Facebook",
    handle: "Sample Shop",
    status: "disconnected",
    connectedAt: "2023-12-15",
    followers: 5800,
  },
  {
    id: "4",
    platform: "google",
    accountName: "Google Business",
    handle: "サンプルショップ 渋谷店",
    status: "connected",
    connectedAt: "2024-01-10",
    rating: 4.5,
    reviewCount: 234,
  },
];

function PlatformIcon({ platform, className }: { platform: string; className?: string }) {
  const icons: Record<string, React.ReactNode> = {
    google: <GoogleIcon className={className} />,
    instagram: <InstagramIcon className={className} />,
    tiktok: <TikTokIcon className={className} />,
    facebook: <FacebookIcon className={className} />,
  };
  return <>{icons[platform]}</>;
}

function AccountCard({ account }: { account: SocialAccount }) {
  const isConnected = account.status === "connected";
  
  return (
    <Card
      className={cn(
        "overflow-hidden border-t-4",
        isConnected ? "border-t-green-500" : "border-t-red-400"
      )}
    >
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gray-100">
            <PlatformIcon platform={account.platform} className="h-8 w-8" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900">
              {account.accountName}
            </h3>
            <p className="text-sm text-gray-500">{account.handle}</p>
            <Badge
              variant={isConnected ? "success" : "danger"}
              className="mt-2"
            >
              {isConnected ? "✓ 接続中" : "✕ 未接続"}
            </Badge>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">
          <div>
            <p className="text-xs text-gray-500">接続日</p>
            <p className="text-sm font-medium text-gray-900">
              {new Date(account.connectedAt).toLocaleDateString("ja-JP", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
          <div>
            {account.followers !== undefined ? (
              <>
                <p className="text-xs text-gray-500">フォロワー</p>
                <p className="text-sm font-medium text-gray-900">
                  {formatNumber(account.followers)}
                </p>
              </>
            ) : account.rating !== undefined ? (
              <>
                <p className="text-xs text-gray-500">評価</p>
                <p className="flex items-center gap-1 text-sm font-medium text-gray-900">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  {account.rating} ({account.reviewCount}件)
                </p>
              </>
            ) : null}
          </div>
        </div>

        <div className="mt-4">
          {isConnected ? (
            <div className="flex gap-2">
              <button className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-200 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                <RefreshCw className="h-4 w-4" />
                再同期
              </button>
              <button className="flex items-center justify-center rounded-lg border border-gray-200 p-2 text-gray-400 hover:bg-gray-50 hover:text-red-600">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary-600 py-2 text-sm font-medium text-white hover:bg-primary-700">
              <Link2 className="h-4 w-4" />
              再接続
            </button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function ConnectionsPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">アカウント接続</h1>
          <p className="text-sm text-gray-500">SNS・レビューサイトとの連携管理</p>
        </div>
        <button className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700">
          <Plus className="h-4 w-4" />
          アカウントを追加
        </button>
      </div>

      {/* Account Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {mockAccounts.map((account) => (
          <AccountCard key={account.id} account={account} />
        ))}
      </div>
    </div>
  );
}

