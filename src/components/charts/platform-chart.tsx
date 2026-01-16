"use client";

import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell } from "recharts";

interface PlatformData {
  google: number;
  instagram: number;
  tiktok: number;
  facebook: number;
}

interface PlatformChartProps {
  data?: PlatformData | null;
}

const defaultData = [
  { name: "Instagram", value: 140, color: "#E4405F" },
  { name: "TikTok", value: 95, color: "#000000" },
  { name: "Facebook", value: 78, color: "#1877F2" },
  { name: "Google", value: 45, color: "#4285F4" },
];

const platformColors: Record<string, string> = {
  google: "#4285F4",
  instagram: "#E4405F",
  tiktok: "#000000",
  facebook: "#1877F2",
};

export function PlatformChart({ data }: PlatformChartProps) {
  const chartData = data
    ? [
        { name: "Google", value: data.google || 0, color: platformColors.google },
        { name: "Instagram", value: data.instagram || 0, color: platformColors.instagram },
        { name: "TikTok", value: data.tiktok || 0, color: platformColors.tiktok },
        { name: "Facebook", value: data.facebook || 0, color: platformColors.facebook },
      ].sort((a, b) => b.value - a.value)
    : defaultData;

  return (
    <div className="h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 14, fill: "#6b7280" }}
            width={80}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
            }}
            formatter={(value: number) => [`${value}件`, "コメント数"]}
          />
          <Bar dataKey="value" radius={[0, 4, 4, 0]}>
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
