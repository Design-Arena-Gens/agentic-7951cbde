"use client";

import { ContributorActivity } from "./DashboardView";

interface StatsCardsProps {
  contributors: ContributorActivity[];
}

export function StatsCards({ contributors }: StatsCardsProps) {
  const totalContributors = contributors.length;
  const overworked = contributors.filter((c) => c.status === "overworked").length;
  const inactive = contributors.filter((c) => c.status === "inactive").length;
  const balanced = contributors.filter((c) => c.status === "balanced").length;
  const totalActivity = contributors.reduce((sum, c) => sum + c.totalActivity, 0);

  const stats = [
    {
      label: "Total de Colaboradores",
      value: totalContributors,
      color: "bg-blue-500",
      icon: "👥",
    },
    {
      label: "Trabalhando Demais",
      value: overworked,
      color: "bg-red-500",
      icon: "🔥",
    },
    {
      label: "Equilibrados",
      value: balanced,
      color: "bg-green-500",
      icon: "✅",
    },
    {
      label: "Inativos",
      value: inactive,
      color: "bg-yellow-500",
      icon: "⚠️",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, index) => (
        <div key={index} className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-2xl">{stat.icon}</span>
            <div className={`${stat.color} text-white px-3 py-1 rounded-full text-sm font-bold`}>
              {stat.value}
            </div>
          </div>
          <p className="text-gray-600 text-sm">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}
