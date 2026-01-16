"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  MoreHorizontal,
  Shield,
  Mail,
  RefreshCw,
} from "@/components/icons";
import { cn } from "@/lib/utils";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

// Mock data for demo when not logged in
const mockMembers: TeamMember[] = [
  {
    id: "1",
    user_id: "u1",
    user_name: "山田太郎",
    user_email: "yamada@example.com",
    role: "owner",
    status: "active",
    created_at: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "2",
    user_id: "u2",
    user_name: "鈴木花子",
    user_email: "suzuki@example.com",
    role: "admin",
    status: "active",
    created_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "3",
    user_id: "u3",
    user_name: "佐藤健",
    user_email: "sato@example.com",
    role: "staff",
    status: "active",
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "4",
    user_id: "u4",
    user_name: "田中美咲",
    user_email: "tanaka@example.com",
    role: "staff",
    status: "pending",
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

const mockTeams: Team[] = [
  {
    id: "t1",
    name: "株式会社サンプル",
    created_at: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
    member_count: 4,
  },
];

interface TeamMember {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  role: "owner" | "admin" | "staff";
  status: "active" | "pending" | "inactive";
  created_at: string;
}

interface Team {
  id: string;
  name: string;
  created_at: string;
  member_count: number;
}

function RoleBadge({ role }: { role: string }) {
  const config: Record<string, { label: string; color: string }> = {
    owner: { label: "オーナー", color: "bg-purple-100 text-purple-700" },
    OWNER: { label: "オーナー", color: "bg-purple-100 text-purple-700" },
    admin: { label: "管理者", color: "bg-blue-100 text-blue-700" },
    ADMIN: { label: "管理者", color: "bg-blue-100 text-blue-700" },
    staff: { label: "スタッフ", color: "bg-gray-100 text-gray-700" },
    STAFF: { label: "スタッフ", color: "bg-gray-100 text-gray-700" },
  };

  const { label, color } = config[role] || { label: role, color: "bg-gray-100 text-gray-700" };
  return (
    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", color)}>
      {label}
    </span>
  );
}

function StatusIndicator({ status }: { status: string }) {
  const config: Record<string, { label: string; color: string }> = {
    active: { label: "アクティブ", color: "bg-green-500" },
    ACTIVE: { label: "アクティブ", color: "bg-green-500" },
    pending: { label: "招待中", color: "bg-yellow-500" },
    PENDING: { label: "招待中", color: "bg-yellow-500" },
    inactive: { label: "非アクティブ", color: "bg-gray-400" },
    INACTIVE: { label: "非アクティブ", color: "bg-gray-400" },
  };

  const { label, color } = config[status] || { label: status, color: "bg-gray-400" };
  return (
    <div className="flex items-center gap-2">
      <span className={cn("h-2 w-2 rounded-full", color)} />
      <span className="text-sm text-gray-500">{label}</span>
    </div>
  );
}

export default function TeamPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [showInviteModal, setShowInviteModal] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    const token = localStorage.getItem("access_token");
    const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};

    try {
      // Fetch teams
      const teamsRes = await fetch(`${API_URL}/teams/`, { headers });
      if (teamsRes.ok) {
        const teamsData = await teamsRes.json();
        
        // Fall back to mock data if empty
        if (teamsData.length === 0) {
          setTeams(mockTeams);
          setMembers(mockMembers);
        } else {
          setTeams(teamsData);

          // Fetch members for first team
          if (teamsData.length > 0) {
            const membersRes = await fetch(`${API_URL}/teams/${teamsData[0].id}/members`, { headers });
            if (membersRes.ok) {
              const membersData = await membersRes.json();
              if (membersData.length === 0) {
                setMembers(mockMembers);
              } else {
                setMembers(membersData);
              }
            } else {
              setMembers(mockMembers);
            }
          }
        }
      } else {
        setTeams(mockTeams);
        setMembers(mockMembers);
      }
    } catch (error) {
      console.error("Failed to fetch team data:", error);
      setTeams(mockTeams);
      setMembers(mockMembers);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleInvite = async () => {
    if (!inviteEmail || teams.length === 0) return;

    const token = localStorage.getItem("access_token");
    try {
      const res = await fetch(
        `${API_URL}/teams/${teams[0].id}/invite?email=${encodeURIComponent(inviteEmail)}&role=staff`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (res.ok) {
        setInviteEmail("");
        setShowInviteModal(false);
        fetchData();
        alert("招待を送信しました");
      }
    } catch (error) {
      console.error("Failed to invite:", error);
    }
  };

  const filteredMembers = members.filter((m) =>
    searchQuery
      ? m.user_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.user_email.toLowerCase().includes(searchQuery.toLowerCase())
      : true
  );

  const adminCount = members.filter((m) =>
    ["owner", "admin", "OWNER", "ADMIN"].includes(m.role)
  ).length;
  const pendingCount = members.filter((m) =>
    ["pending", "PENDING"].includes(m.status)
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">チーム＆役割</h1>
          <p className="text-sm text-gray-500">
            {teams.length > 0 ? teams[0].name : "チームメンバーと権限の管理"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchData}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
            更新
          </button>
          <button
            onClick={() => setShowInviteModal(true)}
            className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
          >
            <Users className="h-4 w-4" />
            メンバーを招待
          </button>
        </div>
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">メンバーを招待</h2>
            <input
              type="email"
              placeholder="メールアドレス"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              className="w-full rounded-lg border border-gray-200 py-2 px-4 text-sm mb-4"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowInviteModal(false)}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
              >
                キャンセル
              </button>
              <button
                onClick={handleInvite}
                className="px-4 py-2 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700"
              >
                招待する
              </button>
            </div>
          </Card>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <StatCard
          title="総メンバー数"
          value={members.length}
          icon={Users}
          iconBgColor="bg-blue-50"
          iconColor="text-blue-600"
        />
        <StatCard
          title="管理者"
          value={adminCount}
          icon={Shield}
          iconBgColor="bg-purple-50"
          iconColor="text-purple-600"
        />
        <StatCard
          title="招待中"
          value={pendingCount}
          icon={Mail}
          iconBgColor="bg-orange-50"
          iconColor="text-orange-600"
        />
      </div>

      {/* Members Table */}
      <Card className="overflow-hidden">
        {/* Search */}
        <div className="border-b border-gray-100 px-6 py-4">
          <input
            type="text"
            placeholder="メンバーを検索..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full max-w-sm rounded-lg border border-gray-200 py-2 px-4 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs font-medium uppercase text-gray-500">
                <th className="px-6 py-3">メンバー</th>
                <th className="px-6 py-3">役割</th>
                <th className="px-6 py-3">ステータス</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                    読み込み中...
                  </td>
                </tr>
              ) : filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                    メンバーがいません
                  </td>
                </tr>
              ) : (
                filteredMembers.map((member) => (
                  <tr key={member.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-200 text-sm font-medium text-gray-600">
                          {member.user_name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{member.user_name}</p>
                          <p className="text-sm text-primary-600">{member.user_email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <RoleBadge role={member.role} />
                    </td>
                    <td className="px-6 py-4">
                      <StatusIndicator status={member.status} />
                    </td>
                    <td className="px-6 py-4">
                      <button className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                        <MoreHorizontal className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
