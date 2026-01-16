"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  CartesianGrid,
} from "recharts";

interface RatingTrendItem {
  month: string;
  rating: number;
}

interface RatingTrendChartProps {
  data?: RatingTrendItem[];
}

const defaultData = [
  { month: "1月", rating: 4.2 },
  { month: "2月", rating: 4.3 },
  { month: "3月", rating: 4.1 },
  { month: "4月", rating: 4.4 },
  { month: "5月", rating: 4.5 },
  { month: "6月", rating: 4.6 },
  { month: "7月", rating: 4.5 },
];

export function RatingTrendChart({ data }: RatingTrendChartProps) {
  const chartData = data && data.length > 0 ? data : defaultData;

  return (
    <div className="h-[200px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "#9ca3af" }}
          />
          <YAxis
            domain={[3.5, 5]}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "#9ca3af" }}
            width={30}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
            }}
            formatter={(value: number) => [`${value}`, "評価"]}
          />
          <Line
            type="monotone"
            dataKey="rating"
            stroke="#f59e0b"
            strokeWidth={2}
            dot={{ fill: "#f59e0b", strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
