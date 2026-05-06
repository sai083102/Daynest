"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

type SpendingChartItem = {
  category: string | null;
  total_amount: string;
};

type SpendingChartProps = {
  data: SpendingChartItem[];
};

export default function SpendingChart({ data }: SpendingChartProps) {
  const formattedData = data.map((item) => ({
    category: item.category ?? "Uncategorized",
    total_amount: Number(item.total_amount),
  }));

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={formattedData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="category" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="total_amount" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}