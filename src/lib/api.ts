const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

interface ApiOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
}

class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  setToken(token: string | null) {
    this.token = token;
    if (typeof window !== "undefined") {
      if (token) {
        localStorage.setItem("access_token", token);
      } else {
        localStorage.removeItem("access_token");
      }
    }
  }

  getToken(): string | null {
    if (this.token) return this.token;
    if (typeof window !== "undefined") {
      return localStorage.getItem("access_token");
    }
    return null;
  }

  private async request<T>(endpoint: string, options: ApiOptions = {}): Promise<T> {
    const { method = "GET", body, headers = {} } = options;

    const token = this.getToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    if (body) {
      headers["Content-Type"] = "application/json";
    }

    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: "An error occurred" }));
        throw new Error(error.detail || "An error occurred");
      }

      return response.json();
    } catch (error) {
      // Return mock data if backend is not available
      console.warn(`API request failed: ${endpoint}`, error);
      throw error;
    }
  }

  // Auth
  async register(data: { name: string; email: string; password: string; company_name?: string }) {
    return this.request("/auth/register", { method: "POST", body: data });
  }

  async login(email: string, password: string) {
    const response = await this.request<{ access_token: string; refresh_token: string }>("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    this.setToken(response.access_token);
    if (typeof window !== "undefined") {
      localStorage.setItem("refresh_token", response.refresh_token);
    }
    return response;
  }

  async logout() {
    this.setToken(null);
    if (typeof window !== "undefined") {
      localStorage.removeItem("refresh_token");
    }
  }

  async getMe() {
    return this.request("/auth/me");
  }

  // Comments
  async getComments(params?: { status?: string; platform?: string; skip?: number; limit?: number }) {
    const query = params ? new URLSearchParams(params as Record<string, string>).toString() : "";
    return this.request(`/comments/?${query}`);
  }

  async getComment(id: string) {
    return this.request(`/comments/${id}`);
  }

  async analyzeComment(id: string) {
    return this.request(`/comments/${id}/analyze`, { method: "POST" });
  }

  async getCommentStats() {
    return this.request("/comments/stats/summary");
  }

  // Replies
  async getDrafts(params?: { status?: string }) {
    const query = params ? new URLSearchParams(params as Record<string, string>).toString() : "";
    return this.request(`/replies/drafts?${query}`);
  }

  async createDraft(commentId: string, content: string) {
    return this.request("/replies/drafts", {
      method: "POST",
      body: { comment_id: commentId, content },
    });
  }

  async updateDraft(draftId: string, data: { content?: string; status?: string }) {
    return this.request(`/replies/drafts/${draftId}`, {
      method: "PATCH",
      body: data,
    });
  }

  async deleteDraft(draftId: string) {
    return this.request(`/replies/drafts/${draftId}`, { method: "DELETE" });
  }

  async generateReplies(commentId: string, numOptions = 3, useEmoji = true) {
    return this.request<{ options: string[]; comment_id: string }>("/replies/generate", {
      method: "POST",
      body: { comment_id: commentId, num_options: numOptions, use_emoji: useEmoji },
    });
  }

  // Auto Reply Rules
  async getRules() {
    return this.request("/replies/rules");
  }

  async createRule(data: {
    name: string;
    platform: string;
    min_rating?: number;
    safe_only: boolean;
    template: string;
  }) {
    return this.request("/replies/rules", { method: "POST", body: data });
  }

  async updateRule(ruleId: string, data: Record<string, unknown>) {
    return this.request(`/replies/rules/${ruleId}`, { method: "PATCH", body: data });
  }

  async deleteRule(ruleId: string) {
    return this.request(`/replies/rules/${ruleId}`, { method: "DELETE" });
  }

  // Teams
  async getTeams() {
    return this.request("/teams/");
  }

  async createTeam(name: string) {
    return this.request("/teams/", { method: "POST", body: { name } });
  }

  async getTeamMembers(teamId: string) {
    return this.request(`/teams/${teamId}/members`);
  }

  async inviteMember(teamId: string, email: string, role = "staff") {
    return this.request(`/teams/${teamId}/invite?email=${email}&role=${role}`, { method: "POST" });
  }

  // Dashboard
  async getDashboardStats() {
    return this.request<{
      unreplied_count: number;
      risk_count: number;
      avg_response_hours: number;
      google_rating: number | null;
    }>("/dashboard/stats");
  }

  async getSentimentBreakdown() {
    return this.request<{
      positive: number;
      neutral: number;
      negative: number;
      positive_percent: number;
      neutral_percent: number;
      negative_percent: number;
    }>("/dashboard/sentiment-breakdown");
  }

  async getPlatformBreakdown() {
    return this.request<Record<string, number>>("/dashboard/platform-breakdown");
  }

  async getRatingTrend() {
    return this.request<Array<{ month: string; rating: number }>>("/dashboard/rating-trend");
  }

  async getUsage() {
    return this.request<{
      plan: string;
      ai_replies_used: number;
      ai_replies_limit: number;
      accounts_used: number;
      accounts_limit: number;
      members_used: number;
      members_limit: number;
      current_period_end?: string;
    }>("/dashboard/usage");
  }

  async getRecentAlerts() {
    return this.request<Array<{
      id: string;
      content: string;
      platform: string;
      risk_level: string;
      posted_at: string;
    }>>("/dashboard/recent-alerts");
  }
}

export const api = new ApiClient(API_BASE_URL);
