"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendChart } from "@/components/charts/trend-chart";
import { CategoryChart } from "@/components/charts/category-chart";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, TrendingUp, TrendingDown } from "@/components/icons";

const riskAlerts = [
  {
    id: "1",
    type: "high",
    content: "届くのが遅すぎる...",
    platform: "TikTok",
    time: "2時間前",
  },
  {
    id: "2",
    type: "high",
    content: "店員の態度が悪かった",
    platform: "Google",
    time: "6時間前",
  },
  {
    id: "3",
    type: "medium",
    content: "全然効果なかった",
    platform: "Instagram",
    time: "1日前",
  },
];

const keywords = [
  { name: "接客", count: 34, trend: "up" },
  { name: "配送", count: 28, trend: "down" },
  { name: "商品", count: 45, trend: "up" },
  { name: "価格", count: 22, trend: "neutral" },
  { name: "品質", count: 31, trend: "up" },
  { name: "対応", count: 19, trend: "neutral" },
];

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">AI分析</h1>
        <p className="text-sm text-gray-500">コメント・レビューの分析結果</p>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Trend Chart - Takes 2 columns */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>感情トレンド</CardTitle>
          </CardHeader>
          <CardContent>
            <TrendChart />
          </CardContent>
        </Card>

        {/* Category Chart */}
        <Card>
          <CardHeader>
            <CardTitle>カテゴリ分析</CardTitle>
          </CardHeader>
          <CardContent>
            <CategoryChart />
          </CardContent>
        </Card>
      </div>

      {/* Risk Alerts and Keywords */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Risk Alerts */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            <CardTitle>リスクアラート</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {riskAlerts.map((alert) => (
              <div
                key={alert.id}
                className="rounded-lg border border-gray-100 p-4"
              >
                <div className="flex items-start justify-between">
                  <Badge variant={alert.type === "high" ? "danger" : "warning"}>
                    {alert.type === "high" ? "炎上リスク" : "要注意"}
                  </Badge>
                  <span className="text-xs text-gray-500">{alert.time}</span>
                </div>
                <p className="mt-2 text-sm text-gray-700">{alert.content}</p>
                <p className="mt-1 text-xs text-gray-500">{alert.platform}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Keywords */}
        <Card>
          <CardHeader>
            <CardTitle>キーワード分析</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {keywords.map((keyword) => (
              <div key={keyword.name} className="flex items-center gap-3">
                <span className="w-12 text-sm font-medium text-gray-700">
                  {keyword.name}
                </span>
                <div className="flex-1">
                  <div className="h-4 rounded-full bg-gray-100">
                    <div
                      className="h-4 rounded-full bg-gray-800"
                      style={{ width: `${(keyword.count / 50) * 100}%` }}
                    />
                  </div>
                </div>
                <span className="w-8 text-right text-sm font-medium text-primary-600">
                  {keyword.count}
                </span>
                <div className="w-6">
                  {keyword.trend === "up" && (
                    <TrendingUp className="h-4 w-4 text-green-500" />
                  )}
                  {keyword.trend === "down" && (
                    <TrendingDown className="h-4 w-4 text-red-500" />
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

