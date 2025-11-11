import { ContributorActivity } from "@/components/DashboardView";

interface GitHubEvent {
  type: string;
  created_at: string;
  actor: {
    login: string;
    avatar_url: string;
  };
  payload?: {
    commits?: Array<{ author: { email: string } }>;
  };
}

interface GitHubRepo {
  name: string;
  full_name: string;
}

interface GitHubCommit {
  commit: {
    author: {
      date: string;
    };
  };
  author: {
    login: string;
    avatar_url: string;
  } | null;
}

interface GitHubPR {
  user: {
    login: string;
    avatar_url: string;
  };
  created_at: string;
}

interface GitHubIssue {
  user: {
    login: string;
    avatar_url: string;
  };
  created_at: string;
  pull_request?: unknown;
}

interface GitHubReview {
  user: {
    login: string;
    avatar_url: string;
  };
  submitted_at: string;
}

async function fetchWithAuth(url: string, token: string) {
  const headers: HeadersInit = {
    Accept: "application/vnd.github.v3+json",
  };

  if (token) {
    headers.Authorization = `token ${token}`;
  }

  const response = await fetch(url, { headers });

  if (!response.ok) {
    throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export async function fetchGitHubActivity(
  token: string,
  orgName: string,
  days: number
): Promise<ContributorActivity[]> {
  const since = new Date();
  since.setDate(since.getDate() - days);
  const sinceISO = since.toISOString();

  const contributorsMap = new Map<string, ContributorActivity>();

  try {
    // Fetch repositories
    const repos: GitHubRepo[] = await fetchWithAuth(
      `https://api.github.com/orgs/${orgName}/repos?per_page=100`,
      token
    ).catch(() =>
      fetchWithAuth(`https://api.github.com/users/${orgName}/repos?per_page=100`, token)
    );

    // Process each repository
    for (const repo of repos.slice(0, 20)) {
      // Limit to 20 repos to avoid rate limits
      try {
        // Fetch commits
        const commits: GitHubCommit[] = await fetchWithAuth(
          `https://api.github.com/repos/${repo.full_name}/commits?since=${sinceISO}&per_page=100`,
          token
        );

        commits.forEach((commit) => {
          if (commit.author) {
            const username = commit.author.login;
            if (!contributorsMap.has(username)) {
              contributorsMap.set(username, {
                username,
                avatar: commit.author.avatar_url,
                commits: 0,
                prs: 0,
                issues: 0,
                reviews: 0,
                totalActivity: 0,
                lastActive: commit.commit.author.date,
                status: "balanced",
              });
            }
            const contributor = contributorsMap.get(username)!;
            contributor.commits++;
            if (
              new Date(commit.commit.author.date) >
              new Date(contributor.lastActive)
            ) {
              contributor.lastActive = commit.commit.author.date;
            }
          }
        });

        // Fetch pull requests
        const prs: GitHubPR[] = await fetchWithAuth(
          `https://api.github.com/repos/${repo.full_name}/pulls?state=all&since=${sinceISO}&per_page=100`,
          token
        );

        prs.forEach((pr) => {
          const username = pr.user.login;
          if (!contributorsMap.has(username)) {
            contributorsMap.set(username, {
              username,
              avatar: pr.user.avatar_url,
              commits: 0,
              prs: 0,
              issues: 0,
              reviews: 0,
              totalActivity: 0,
              lastActive: pr.created_at,
              status: "balanced",
            });
          }
          const contributor = contributorsMap.get(username)!;
          contributor.prs++;
          if (new Date(pr.created_at) > new Date(contributor.lastActive)) {
            contributor.lastActive = pr.created_at;
          }
        });

        // Fetch issues
        const issues: GitHubIssue[] = await fetchWithAuth(
          `https://api.github.com/repos/${repo.full_name}/issues?state=all&since=${sinceISO}&per_page=100`,
          token
        );

        issues
          .filter((issue) => !issue.pull_request)
          .forEach((issue) => {
            const username = issue.user.login;
            if (!contributorsMap.has(username)) {
              contributorsMap.set(username, {
                username,
                avatar: issue.user.avatar_url,
                commits: 0,
                prs: 0,
                issues: 0,
                reviews: 0,
                totalActivity: 0,
                lastActive: issue.created_at,
                status: "balanced",
              });
            }
            const contributor = contributorsMap.get(username)!;
            contributor.issues++;
            if (new Date(issue.created_at) > new Date(contributor.lastActive)) {
              contributor.lastActive = issue.created_at;
            }
          });

        // Fetch PR reviews
        for (const pr of prs.slice(0, 10)) {
          try {
            const reviews: GitHubReview[] = await fetchWithAuth(
              `https://api.github.com/repos/${repo.full_name}/pulls/${pr.created_at.split("T")[0]}/reviews`,
              token
            ).catch(() => []);

            reviews.forEach((review) => {
              const username = review.user.login;
              if (!contributorsMap.has(username)) {
                contributorsMap.set(username, {
                  username,
                  avatar: review.user.avatar_url,
                  commits: 0,
                  prs: 0,
                  issues: 0,
                  reviews: 0,
                  totalActivity: 0,
                  lastActive: review.submitted_at,
                  status: "balanced",
                });
              }
              const contributor = contributorsMap.get(username)!;
              contributor.reviews++;
              if (
                new Date(review.submitted_at) > new Date(contributor.lastActive)
              ) {
                contributor.lastActive = review.submitted_at;
              }
            });
          } catch (e) {
            // Skip review fetch errors
          }
        }
      } catch (error) {
        console.error(`Error fetching data for ${repo.name}:`, error);
      }
    }
  } catch (error) {
    throw new Error(
      `Erro ao buscar dados do GitHub. Verifique se o nome da organização/usuário está correto e se o token tem as permissões necessárias.`
    );
  }

  // Calculate total activity and determine status
  const contributors = Array.from(contributorsMap.values()).map((c) => {
    c.totalActivity = c.commits + c.prs * 2 + c.issues + c.reviews;

    // Determine status based on activity level
    const avgActivity =
      Array.from(contributorsMap.values()).reduce(
        (sum, cont) => sum + cont.commits + cont.prs * 2 + cont.issues + cont.reviews,
        0
      ) / contributorsMap.size;

    if (c.totalActivity === 0) {
      c.status = "inactive";
    } else if (c.totalActivity > avgActivity * 1.5) {
      c.status = "overworked";
    } else {
      c.status = "balanced";
    }

    return c;
  });

  return contributors;
}
