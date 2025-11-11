"use client";

import { useState } from "react";

interface ConfigPanelProps {
  onSubmit: (token: string, org: string) => void;
}

export function ConfigPanel({ onSubmit }: ConfigPanelProps) {
  const [token, setToken] = useState("");
  const [org, setOrg] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (token && org) {
      onSubmit(token, org);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Monitor de Atividades GitHub
        </h1>
        <p className="text-gray-600 mb-6">
          Configure o monitoramento da sua organização
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="org" className="block text-sm font-medium text-gray-700 mb-1">
              Nome da Organização/Usuário
            </label>
            <input
              type="text"
              id="org"
              value={org}
              onChange={(e) => setOrg(e.target.value)}
              placeholder="ex: facebook, google, seu-usuario"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              required
            />
          </div>

          <div>
            <label htmlFor="token" className="block text-sm font-medium text-gray-700 mb-1">
              GitHub Token (Opcional)
            </label>
            <input
              type="password"
              id="token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="ghp_xxxxxxxxxxxx"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
            <p className="text-xs text-gray-500 mt-1">
              Opcional. Aumenta o limite de requisições. Deixe vazio para usar sem autenticação.
            </p>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Começar Monitoramento
          </button>
        </form>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-xs text-gray-700">
            <strong>Como obter um token:</strong> GitHub → Settings → Developer settings →
            Personal access tokens → Tokens (classic) → Generate new token
            <br />
            <strong>Permissões necessárias:</strong> public_repo, read:org, read:user
          </p>
        </div>
      </div>
    </div>
  );
}
