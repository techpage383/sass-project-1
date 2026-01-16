"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

interface SentimentData {
  positive: number;
  neutral: number;
  negative: number;
  positive_percent: number;
  neutral_percent: number;
  negative_percent: number;
}

interface SentimentChartProps {
  data?: SentimentData | null;
}

const defaultData = [
  { name: "ポジティブ", value: 56, color: "#22c55e" },
  { name: "ニュートラル", value: 32, color: "#6b7280" },
  { name: "ネガティブ", value: 12, color: "#ef4444" },
];

export function SentimentChart({ data }: SentimentChartProps) {
  const chartData = data
    ? [
        { name: "ポジティブ", value: data.positive_percent || data.positive, color: "#22c55e" },
        { name: "ニュートラル", value: data.neutral_percent || data.neutral, color: "#6b7280" },
        { name: "ネガティブ", value: data.negative_percent || data.negative, color: "#ef4444" },
      ]
    : defaultData;

  return (
    <div className="h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={2}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number) => `${value}%`}
            contentStyle={{
              backgroundColor: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
            }}
          />
          <Legend
            verticalAlign="bottom"
            height={36}
            formatter={(value, entry) => (
              <span className="text-sm text-gray-600">
                {value} {(entry.payload as { value: number })?.value}%
              </span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
