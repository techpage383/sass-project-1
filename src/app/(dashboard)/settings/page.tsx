"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Users,
  Bell,
  Shield,
  Eye,
} from "@/components/icons";
import { cn } from "@/lib/utils";

type TabId = "profile" | "notifications" | "security" | "display";

interface Tab {
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const tabs: Tab[] = [
  { id: "profile", label: "プロフィール", icon: Users },
  { id: "notifications", label: "通知", icon: Bell },
  { id: "security", label: "セキュリティ", icon: Shield },
  { id: "display", label: "表示設定", icon: Eye },
];

function ProfileTab() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900">プロフィール設定</h3>
        <p className="text-sm text-gray-500">基本的なアカウント情報を管理します</p>
      </div>

      {/* Avatar */}
      <div className="flex items-center gap-6">
        <div className="relative h-20 w-20 overflow-hidden rounded-full bg-gray-200">
          <div className="flex h-full w-full items-center justify-center text-2xl font-medium text-gray-600">
            山
          </div>
        </div>
        <div>
          <button className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
            画像を変更
          </button>
          <p className="mt-1 text-xs text-gray-500">JPG, PNG. 最大2MB</p>
        </div>
      </div>

      {/* Form */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700">氏名</label>
          <input
            type="text"
            defaultValue="山田 太郎"
            className="mt-1 w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">メールアドレス</label>
          <input
            type="email"
            defaultValue="yamada@example.com"
            className="mt-1 w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">会社名</label>
          <input
            type="text"
            defaultValue="株式会社サンプル"
            className="mt-1 w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">部署</label>
          <input
            type="text"
            defaultValue="マーケティング部"
            className="mt-1 w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-700">自己紹介</label>
          <textarea
            rows={3}
            defaultValue="SNSマーケティング担当。顧客対応の効率化に取り組んでいます。"
            className="mt-1 w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button className="rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-primary-700">
          変更を保存
        </button>
      </div>
    </div>
  );
}

function NotificationsTab() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900">通知設定</h3>
        <p className="text-sm text-gray-500">通知の受信方法を管理します</p>
      </div>

      <div className="space-y-4">
        {[
          { label: "新しいコメント・レビュー", description: "新着コメントがあった際に通知", default: true },
          { label: "炎上リスクアラート", description: "リスクの高いコメントを検出した際に通知", default: true },
          { label: "自動返信完了", description: "自動返信が実行された際に通知", default: false },
          { label: "週次レポート", description: "毎週のサマリーをメールで受信", default: true },
        ].map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between rounded-lg border border-gray-100 p-4"
          >
            <div>
              <p className="font-medium text-gray-900">{item.label}</p>
              <p className="text-sm text-gray-500">{item.description}</p>
            </div>
            <button
              className={cn(
                "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
                item.default ? "bg-primary-600" : "bg-gray-200"
              )}
            >
              <span
                className={cn(
                  "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                  item.default ? "translate-x-6" : "translate-x-1"
                )}
              />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function SecurityTab() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900">セキュリティ設定</h3>
        <p className="text-sm text-gray-500">アカウントのセキュリティを管理します</p>
      </div>

      <div className="space-y-4">
        <div className="rounded-lg border border-gray-200 p-4">
          <h4 className="font-medium text-gray-900">パスワード変更</h4>
          <p className="mt-1 text-sm text-gray-500">定期的なパスワード変更をお勧めします</p>
          <button className="mt-3 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
            パスワードを変更
          </button>
        </div>

        <div className="rounded-lg border border-gray-200 p-4">
          <h4 className="font-medium text-gray-900">二要素認証</h4>
          <p className="mt-1 text-sm text-gray-500">追加のセキュリティレイヤーを有効にします</p>
          <button className="mt-3 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700">
            設定する
          </button>
        </div>

        <div className="rounded-lg border border-gray-200 p-4">
          <h4 className="font-medium text-gray-900">ログイン履歴</h4>
          <p className="mt-1 text-sm text-gray-500">最近のログインアクティビティを確認</p>
          <button className="mt-3 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
            履歴を見る
          </button>
        </div>
      </div>
    </div>
  );
}

function DisplayTab() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900">表示設定</h3>
        <p className="text-sm text-gray-500">アプリケーションの表示をカスタマイズします</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">言語</label>
          <select className="mt-1 w-full max-w-xs rounded-lg border border-gray-200 px-4 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500">
            <option value="ja">日本語</option>
            <option value="en">English</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">タイムゾーン</label>
          <select className="mt-1 w-full max-w-xs rounded-lg border border-gray-200 px-4 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500">
            <option value="Asia/Tokyo">日本標準時 (JST)</option>
            <option value="UTC">協定世界時 (UTC)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">テーマ</label>
          <div className="mt-2 flex gap-3">
            <button className="flex items-center gap-2 rounded-lg border-2 border-primary-500 bg-white px-4 py-2 text-sm font-medium text-gray-900">
              ☀️ ライト
            </button>
            <button className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-900 px-4 py-2 text-sm font-medium text-white">
              🌙 ダーク
            </button>
            <button className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700">
              💻 システム
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<TabId>("profile");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">設定</h1>
        <p className="text-sm text-gray-500">アカウントと通知の設定</p>
      </div>

      <Card>
        <CardContent className="p-0">
          {/* Tabs */}
          <div className="border-b border-gray-100">
            <nav className="flex gap-0.5 px-6">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "flex items-center gap-2 border-b-2 px-4 py-4 text-sm font-medium transition-colors",
                      activeTab === tab.id
                        ? "border-primary-600 text-primary-600"
                        : "border-transparent text-gray-500 hover:text-gray-700"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Content */}
          <div className="p-6">
            {activeTab === "profile" && <ProfileTab />}
            {activeTab === "notifications" && <NotificationsTab />}
            {activeTab === "security" && <SecurityTab />}
            {activeTab === "display" && <DisplayTab />}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

