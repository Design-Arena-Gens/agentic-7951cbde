"use client";

import { useState, useEffect } from "react";
import { fetchGitHubActivity } from "@/lib/github";
import { ActivityChart } from "./ActivityChart";
import { ContributorList } from "./ContributorList";
import { StatsCards } from "./StatsCards";

interface DashboardViewProps {
  githubToken: string;
  orgName: string;
}

export interface ContributorActivity {
  username: string;
  avatar: string;
  commits: number;
  prs: number;
  issues: number;
  reviews: number;
  totalActivity: number;
  lastActive: string;
  status: "overworked" | "balanced" | "inactive";
}

export function DashboardView({ githubToken, orgName }: DashboardViewProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [contributors, setContributors] = useState<ContributorActivity[]>([]);
  const [period, setPeriod] = useState(7);

  useEffect(() => {
    loadActivity();
  }, [githubToken, orgName, period]);

  const loadActivity = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchGitHubActivity(githubToken, orgName, period);
      setContributors(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar dados");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando atividades...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          <h2 className="text-red-800 font-bold mb-2">Erro</h2>
          <p className="text-red-600">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
          >
            Tentar Novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Monitor de Atividades - {orgName}
        </h1>
        <div className="flex items-center gap-4">
          <label className="text-sm text-gray-600">Período:</label>
          <select
            value={period}
            onChange={(e) => setPeriod(Number(e.target.value))}
            className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value={7}>Últimos 7 dias</option>
            <option value={14}>Últimos 14 dias</option>
            <option value={30}>Últimos 30 dias</option>
          </select>
          <button
            onClick={loadActivity}
            className="ml-auto bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
          >
            Atualizar
          </button>
        </div>
      </div>

      <StatsCards contributors={contributors} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <ActivityChart contributors={contributors} />
      </div>

      <ContributorList contributors={contributors} />
    </div>
  );
}
