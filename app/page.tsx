"use client";

import { useState } from "react";
import { DashboardView } from "@/components/DashboardView";
import { ConfigPanel } from "@/components/ConfigPanel";

export default function Home() {
  const [githubToken, setGithubToken] = useState("");
  const [orgName, setOrgName] = useState("");
  const [isConfigured, setIsConfigured] = useState(false);

  const handleSubmit = (token: string, org: string) => {
    setGithubToken(token);
    setOrgName(org);
    setIsConfigured(true);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {!isConfigured ? (
        <ConfigPanel onSubmit={handleSubmit} />
      ) : (
        <DashboardView githubToken={githubToken} orgName={orgName} />
      )}
    </main>
  );
}
