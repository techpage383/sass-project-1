"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { User, Mail, Building, Shield, Calendar, Edit, Check, X, Camera } from "@/components/icons";

export default function ProfilePage() {
  const { data: session } = useSession();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: session?.user?.name || "ゲストユーザー",
    email: session?.user?.email || "guest@example.com",
    company: "株式会社サンプル",
    department: "マーケティング部",
    phone: "03-1234-5678",
  });

  const handleSave = () => {
    // API call to save profile would go here
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFormData({
      name: session?.user?.name || "ゲストユーザー",
      email: session?.user?.email || "guest@example.com",
      company: "株式会社サンプル",
      department: "マーケティング部",
      phone: "03-1234-5678",
    });
    setIsEditing(false);
  };

  const userInitial = formData.name?.[0]?.toUpperCase() || "U";

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">プロフィール</h1>
        <p className="text-sm text-gray-500 mt-1">アカウント情報の確認と編集</p>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {/* Cover & Avatar */}
        <div className="relative h-32 bg-gradient-to-r from-primary-500 to-primary-600">
          <div className="absolute -bottom-12 left-6">
            <div className="relative">
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white border-4 border-white shadow-lg">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-600">
                  <span className="text-3xl font-bold text-white">{userInitial}</span>
                </div>
              </div>
              <button className="absolute bottom-0 right-0 p-1.5 rounded-full bg-white border border-gray-200 shadow-sm hover:bg-gray-50">
                <Camera className="h-4 w-4 text-gray-600" />
              </button>
            </div>
          </div>
        </div>

        {/* Profile Info */}
        <div className="pt-16 px-6 pb-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{formData.name}</h2>
              <p className="text-sm text-gray-500">{formData.email}</p>
            </div>
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 transition-colors"
              >
                <Edit className="h-4 w-4" />
                編集
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCancel}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <X className="h-4 w-4" />
                  キャンセル
                </button>
                <button
                  onClick={handleSave}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 transition-colors"
                >
                  <Check className="h-4 w-4" />
                  保存
                </button>
              </div>
            )}
          </div>

          {/* Form Fields */}
          <div className="space-y-6">
            {/* Name */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <User className="h-4 w-4 text-gray-400" />
                氏名
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                />
              ) : (
                <p className="text-gray-900">{formData.name}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <Mail className="h-4 w-4 text-gray-400" />
                メールアドレス
              </label>
              {isEditing ? (
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                />
              ) : (
                <p className="text-gray-900">{formData.email}</p>
              )}
            </div>

            {/* Company */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <Building className="h-4 w-4 text-gray-400" />
                会社名
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                />
              ) : (
                <p className="text-gray-900">{formData.company}</p>
              )}
            </div>

            {/* Department */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <Shield className="h-4 w-4 text-gray-400" />
                部署
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                />
              ) : (
                <p className="text-gray-900">{formData.department}</p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <Calendar className="h-4 w-4 text-gray-400" />
                電話番号
              </label>
              {isEditing ? (
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                />
              ) : (
                <p className="text-gray-900">{formData.phone}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Account Info Card */}
      <div className="mt-6 bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">アカウント情報</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between py-3 border-b border-gray-100">
            <div>
              <p className="text-sm font-medium text-gray-700">ロール</p>
              <p className="text-sm text-gray-500">
                {session?.user?.role === "admin" ? "管理者" : 
                 session?.user?.role === "owner" ? "オーナー" : "スタッフ"}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-700">
              {session?.user?.role || "staff"}
            </span>
          </div>
          <div className="flex items-center justify-between py-3 border-b border-gray-100">
            <div>
              <p className="text-sm font-medium text-gray-700">アカウント作成日</p>
              <p className="text-sm text-gray-500">2025年1月1日</p>
            </div>
          </div>
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-gray-700">最終ログイン</p>
              <p className="text-sm text-gray-500">2026年1月7日 14:30</p>
            </div>
          </div>
        </div>
      </div>

      {/* Security Card */}
      <div className="mt-6 bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">セキュリティ</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between py-3 border-b border-gray-100">
            <div>
              <p className="text-sm font-medium text-gray-700">パスワード</p>
              <p className="text-sm text-gray-500">最終更新: 30日前</p>
            </div>
            <button className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors">
              変更
            </button>
          </div>
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-gray-700">二要素認証</p>
              <p className="text-sm text-gray-500">有効化されていません</p>
            </div>
            <button className="px-4 py-2 text-sm rounded-lg bg-primary-600 text-white hover:bg-primary-700 transition-colors">
              有効化
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


