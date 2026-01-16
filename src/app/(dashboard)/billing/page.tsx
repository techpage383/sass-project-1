"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Zap, Check } from "@/components/icons";
import { cn } from "@/lib/utils";

interface Plan {
  id: string;
  name: string;
  description: string;
  price: number;
  features: string[];
  aiLimit: string;
  isPopular?: boolean;
}

const plans: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    description: "個人事業主・小規模店舗向け",
    price: 9800,
    aiLimit: "月500件までのAI返信",
    features: [
      "3アカウントまで接続",
      "基本的な感情分析",
      "手動返信承認",
      "メールサポート",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    description: "成長中のビジネス向け",
    price: 29800,
    aiLimit: "月2,000件までのAI返信",
    features: [
      "5アカウントまで接続",
      "高度な感情分析",
      "自動返信ルール",
      "チーム機能（5名まで）",
      "優先サポート",
    ],
    isPopular: true,
  },
  {
    id: "business",
    name: "Business",
    description: "大規模チーム・代理店向け",
    price: 98000,
    aiLimit: "無制限のAI返信",
    features: [
      "無制限アカウント",
      "カスタムAIトーン設定",
      "API連携",
      "専任サポート",
      "SLA保証",
    ],
  },
];

function UsageBar({
  label,
  current,
  max,
  suffix,
}: {
  label: string;
  current: number;
  max: number;
  suffix: string;
}) {
  const percentage = (current / max) * 100;
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {current.toLocaleString()}{" "}
            <span className="text-lg font-normal text-gray-400">/ {max.toLocaleString()}</span>
          </p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50">
          <Zap className="h-5 w-5 text-primary-600" />
        </div>
      </div>
      <div className="mt-4">
        <div className="h-2 rounded-full bg-gray-100">
          <div
            className="h-2 rounded-full bg-gray-800"
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
        <p className="mt-2 text-sm text-gray-500">
          残り <span className="font-medium text-primary-600">{(max - current).toLocaleString()}</span> {suffix}
        </p>
      </div>
    </div>
  );
}

function PlanCard({ plan, isCurrent }: { plan: Plan; isCurrent?: boolean }) {
  return (
    <Card
      className={cn(
        "relative",
        plan.isPopular && "border-2 border-primary-500"
      )}
    >
      {plan.isPopular && (
        <div className="absolute -top-3 right-4">
          <Badge className="bg-pink-500 text-white">人気</Badge>
        </div>
      )}
      <CardContent className="p-6">
        <div className="flex items-center gap-2">
          <Zap className={cn(
            "h-5 w-5",
            plan.id === "starter" && "text-yellow-500",
            plan.id === "pro" && "text-purple-500",
            plan.id === "business" && "text-blue-500"
          )} />
          <h3 className="text-lg font-bold text-gray-900">{plan.name}</h3>
        </div>
        <p className="mt-1 text-sm text-gray-500">{plan.description}</p>
        
        <div className="mt-4">
          <span className="text-3xl font-bold text-gray-900">
            ¥{plan.price.toLocaleString()}
          </span>
          <span className="text-gray-500">/月</span>
        </div>

        <div className="mt-4 flex items-center gap-2 text-sm text-green-600">
          <Check className="h-4 w-4" />
          {plan.aiLimit}
        </div>

        <ul className="mt-4 space-y-2">
          {plan.features.map((feature) => (
            <li key={feature} className="flex items-center gap-2 text-sm text-gray-600">
              <Check className="h-4 w-4 text-green-500" />
              {feature}
            </li>
          ))}
        </ul>

        <button
          className={cn(
            "mt-6 w-full rounded-lg py-2.5 text-sm font-medium transition-colors",
            isCurrent
              ? "bg-gray-100 text-gray-500 cursor-not-allowed"
              : "bg-primary-600 text-white hover:bg-primary-700"
          )}
          disabled={isCurrent}
        >
          {isCurrent ? "現在のプラン" : "このプランを選択"}
        </button>
      </CardContent>
    </Card>
  );
}

export default function BillingPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">請求＆使用状況</h1>
        <p className="text-sm text-gray-500">プラン管理と利用状況の確認</p>
      </div>

      {/* Current Plan */}
      <Card className="border-primary-200 bg-primary-50/50">
        <CardContent className="flex items-center justify-between p-6">
          <div className="flex items-center gap-4">
            <div>
              <Badge className="bg-primary-100 text-primary-700">現在のプラン</Badge>
              <div className="mt-2 flex items-center gap-2">
                <Zap className="h-5 w-5 text-purple-500" />
                <h2 className="text-2xl font-bold text-gray-900">Pro プラン</h2>
              </div>
              <p className="mt-1 text-sm text-gray-500">次回請求日: 2024年2月1日</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-gray-900">¥29,800<span className="text-lg font-normal text-gray-500">/月</span></p>
            <button className="mt-2 text-sm font-medium text-primary-600 hover:underline">
              請求履歴を見る
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Usage */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-gray-900">今月の利用状況</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <UsageBar label="AI返信" current={847} max={2000} suffix="件" />
          <UsageBar label="接続アカウント" current={4} max={5} suffix="アカウント" />
          <UsageBar label="チームメンバー" current={4} max={5} suffix="名" />
        </div>
      </div>

      {/* Plans */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">プラン比較</h2>
          <div className="flex rounded-lg border border-gray-200 p-1">
            <button className="rounded-md bg-white px-3 py-1 text-sm font-medium text-gray-900 shadow-sm">
              月払い
            </button>
            <button className="px-3 py-1 text-sm font-medium text-primary-600">
              年払い -20%
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} isCurrent={plan.id === "pro"} />
          ))}
        </div>
      </div>
    </div>
  );
}

