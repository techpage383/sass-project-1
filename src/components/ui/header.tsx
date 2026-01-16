"use client";

import { useState, useRef, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Search, Bell, HelpCircle, ChevronDown, User, Settings, LogOut, Users, CreditCard, Shield } from "@/components/icons";

interface HeaderProps {
  teamName?: string;
}

export function Header({ teamName = "株式会社サンプル" }: HeaderProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);

  // Close menus when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setIsNotificationOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await signOut({ redirect: false });
    router.push("/login");
  };

  const userInitial = session?.user?.name?.[0]?.toUpperCase() || session?.user?.email?.[0]?.toUpperCase() || "U";
  const userName = session?.user?.name || "ゲストユーザー";
  const userEmail = session?.user?.email || "guest@example.com";

  // Mock notifications
  const notifications = [
    { id: 1, title: "新しいコメント", message: "Googleレビューに新しいコメントがあります", time: "5分前", unread: true },
    { id: 2, title: "AI返信生成完了", message: "3件の返信案が生成されました", time: "15分前", unread: true },
    { id: 3, title: "ネガティブ検知", message: "注意が必要なコメントが検出されました", time: "1時間前", unread: false },
  ];

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6">
      {/* Team Selector */}
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-sm font-bold text-white">
          S
        </div>
        <button className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900">
          {teamName}
          <ChevronDown className="h-4 w-4" />
        </button>
      </div>

      {/* Search */}
      <div className="flex-1 max-w-md mx-8">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="検索..."
            className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-10 pr-4 text-sm placeholder:text-gray-400 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-4">
        {/* Help Button */}
        <button 
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
          onClick={() => window.open("/help", "_blank")}
          title="ヘルプ"
        >
          <HelpCircle className="h-5 w-5" />
        </button>

        {/* Notifications */}
        <div className="relative" ref={notificationRef}>
          <button 
            className="relative rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
            onClick={() => setIsNotificationOpen(!isNotificationOpen)}
          >
            <Bell className="h-5 w-5" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-pink-500" />
          </button>

          {/* Notification Dropdown */}
          {isNotificationOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-lg border border-gray-200 bg-white shadow-lg">
              <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                <h3 className="font-semibold text-gray-900">通知</h3>
                <button className="text-xs text-primary-600 hover:text-primary-700">
                  すべて既読にする
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`border-b border-gray-50 px-4 py-3 hover:bg-gray-50 cursor-pointer ${
                      notification.unread ? "bg-primary-50/30" : ""
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`mt-1 h-2 w-2 rounded-full ${notification.unread ? "bg-primary-500" : "bg-transparent"}`} />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{notification.title}</p>
                        <p className="text-xs text-gray-500">{notification.message}</p>
                        <p className="mt-1 text-xs text-gray-400">{notification.time}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-100 px-4 py-2">
                <button 
                  className="w-full text-center text-sm text-primary-600 hover:text-primary-700"
                  onClick={() => {
                    setIsNotificationOpen(false);
                    router.push("/notifications");
                  }}
                >
                  すべての通知を見る
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Menu */}
        <div className="relative" ref={userMenuRef}>
          <button 
            className="flex items-center gap-2 rounded-lg p-1 hover:bg-gray-100"
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
          >
            <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-primary-500 to-primary-600">
              <span className="text-sm font-medium text-white">{userInitial}</span>
            </div>
            <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${isUserMenuOpen ? "rotate-180" : ""}`} />
          </button>

          {/* User Dropdown Menu */}
          {isUserMenuOpen && (
            <div className="absolute right-0 mt-2 w-64 rounded-lg border border-gray-200 bg-white shadow-lg">
              {/* User Info */}
              <div className="border-b border-gray-100 px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-600">
                    <span className="text-lg font-medium text-white">{userInitial}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-900">{userName}</p>
                    <p className="truncate text-xs text-gray-500">{userEmail}</p>
                  </div>
                </div>
              </div>

              {/* Menu Items */}
              <div className="py-2">
                <button
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    router.push("/profile");
                  }}
                >
                  <User className="h-4 w-4 text-gray-400" />
                  プロフィール
                </button>
                <button
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    router.push("/settings");
                  }}
                >
                  <Settings className="h-4 w-4 text-gray-400" />
                  設定
                </button>
                <button
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    router.push("/team");
                  }}
                >
                  <Users className="h-4 w-4 text-gray-400" />
                  チーム管理
                </button>
                <button
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    router.push("/billing");
                  }}
                >
                  <CreditCard className="h-4 w-4 text-gray-400" />
                  プラン・請求
                </button>
              </div>

              {/* Admin Section (visible only for admins) */}
              {session?.user?.role === "admin" && (
                <div className="border-t border-gray-100 py-2">
                  <button
                    className="flex w-full items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      router.push("/admin");
                    }}
                  >
                    <Shield className="h-4 w-4 text-gray-400" />
                    管理者画面
                  </button>
                </div>
              )}

              {/* Logout */}
              <div className="border-t border-gray-100 py-2">
                <button
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                  onClick={handleLogout}
                >
                  <LogOut className="h-4 w-4" />
                  ログアウト
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

