"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { ContributorActivity } from "./DashboardView";

interface ActivityChartProps {
  contributors: ContributorActivity[];
}

export function ActivityChart({ contributors }: ActivityChartProps) {
  const chartData = contributors
    .sort((a, b) => b.totalActivity - a.totalActivity)
    .slice(0, 10)
    .map((c) => ({
      name: c.username,
      Commits: c.commits,
      PRs: c.prs,
      Issues: c.issues,
      Reviews: c.reviews,
    }));

  return (
    <div className="bg-white rounded-lg shadow p-6 col-span-full">
      <h2 className="text-xl font-bold text-gray-800 mb-4">
        Top 10 Colaboradores por Atividade
      </h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="Commits" fill="#3b82f6" />
          <Bar dataKey="PRs" fill="#10b981" />
          <Bar dataKey="Issues" fill="#f59e0b" />
          <Bar dataKey="Reviews" fill="#8b5cf6" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
