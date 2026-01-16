"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { api } from "@/lib/api";

export function useApi() {
  const { data: session } = useSession();

  useEffect(() => {
    if (session?.accessToken) {
      api.setToken(session.accessToken);
    }
  }, [session]);

  return api;
}

export function useDashboardStats() {
  const [data, setData] = useState<{
    unreplied_count: number;
    risk_count: number;
    avg_response_hours: number;
    google_rating: number | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const api = useApi();

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const stats = await api.getDashboardStats();
      setData(stats);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "データの取得に失敗しました");
      // Use mock data on error
      setData({
        unreplied_count: 156,
        risk_count: 3,
        avg_response_hours: 2.4,
        google_rating: 4.6,
      });
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}

export function useSentimentBreakdown() {
  const [data, setData] = useState<{
    positive: number;
    neutral: number;
    negative: number;
    positive_percent: number;
    neutral_percent: number;
    negative_percent: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const api = useApi();

  useEffect(() => {
    async function fetchData() {
      try {
        const result = await api.getSentimentBreakdown();
        setData(result);
      } catch (err) {
        // Use mock data on error
        setData({
          positive: 68,
          neutral: 21,
          negative: 11,
          positive_percent: 68,
          neutral_percent: 21,
          negative_percent: 11,
        });
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [api]);

  return { data, loading };
}

export function useRatingTrend() {
  const [data, setData] = useState<Array<{ month: string; rating: number }>>([]);
  const [loading, setLoading] = useState(true);
  const api = useApi();

  useEffect(() => {
    async function fetchData() {
      try {
        const result = await api.getRatingTrend();
        setData(result);
      } catch (err) {
        // Use mock data on error
        setData([
          { month: "1月", rating: 4.2 },
          { month: "2月", rating: 4.3 },
          { month: "3月", rating: 4.1 },
          { month: "4月", rating: 4.4 },
          { month: "5月", rating: 4.5 },
          { month: "6月", rating: 4.6 },
          { month: "7月", rating: 4.5 },
        ]);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [api]);

  return { data, loading };
}

export function useUsageStats() {
  const [data, setData] = useState<{
    plan: string;
    ai_replies_used: number;
    ai_replies_limit: number;
    accounts_used: number;
    accounts_limit: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const api = useApi();

  useEffect(() => {
    async function fetchData() {
      try {
        const result = await api.getUsage();
        setData(result);
      } catch (err) {
        // Use mock data on error
        setData({
          plan: "starter",
          ai_replies_used: 234,
          ai_replies_limit: 500,
          accounts_used: 2,
          accounts_limit: 3,
        });
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [api]);

  return { data, loading };
}

