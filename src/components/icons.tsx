"use client";

import {
  LayoutDashboard,
  Inbox,
  Brain,
  FileEdit,
  Zap,
  Link2,
  Users,
  CreditCard,
  Settings,
  ChevronLeft,
  Bell,
  HelpCircle,
  Search,
  ChevronDown,
  MessageSquare,
  AlertTriangle,
  Clock,
  Star,
  TrendingUp,
  TrendingDown,
  MoreHorizontal,
  Edit,
  Send,
  Trash2,
  Plus,
  Check,
  X,
  RefreshCw,
  ExternalLink,
  Mail,
  Shield,
  Eye,
  EyeOff,
  Filter,
  Calendar,
  BarChart3,
  PieChart,
  Activity,
  Target,
  Smile,
  Meh,
  Frown,
  Play,
  User,
  Building,
  LogOut,
  Camera,
  Phone,
  type LucideIcon,
} from "lucide-react";

export {
  LayoutDashboard,
  Inbox,
  Brain,
  FileEdit,
  Zap,
  Link2,
  Users,
  CreditCard,
  Settings,
  ChevronLeft,
  Bell,
  HelpCircle,
  Search,
  ChevronDown,
  MessageSquare,
  AlertTriangle,
  Clock,
  Star,
  TrendingUp,
  TrendingDown,
  MoreHorizontal,
  Edit,
  Send,
  Trash2,
  Plus,
  Check,
  X,
  RefreshCw,
  ExternalLink,
  Mail,
  Shield,
  Eye,
  EyeOff,
  Filter,
  Calendar,
  BarChart3,
  PieChart,
  Activity,
  Target,
  Smile,
  Meh,
  Frown,
  Play,
  User,
  Building,
  LogOut,
  Camera,
  Phone,
  type LucideIcon,
};

// Platform Icons
export function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}

export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <defs>
        <linearGradient id="instagram-gradient" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFDC80"/>
          <stop offset="25%" stopColor="#FCAF45"/>
          <stop offset="50%" stopColor="#F77737"/>
          <stop offset="75%" stopColor="#F56040"/>
          <stop offset="100%" stopColor="#FD1D1D"/>
        </linearGradient>
        <linearGradient id="instagram-gradient-2" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFDC80"/>
          <stop offset="10%" stopColor="#FCAF45"/>
          <stop offset="30%" stopColor="#F77737"/>
          <stop offset="50%" stopColor="#F56040"/>
          <stop offset="70%" stopColor="#FD1D1D"/>
          <stop offset="100%" stopColor="#C13584"/>
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="20" height="20" rx="5" fill="url(#instagram-gradient-2)"/>
      <circle cx="12" cy="12" r="4" stroke="white" strokeWidth="2" fill="none"/>
      <circle cx="17.5" cy="6.5" r="1.5" fill="white"/>
    </svg>
  );
}

export function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
    </svg>
  );
}

export function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="#1877F2">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
    </svg>
  );
}

export function getPlatformIcon(platform: string) {
  switch (platform.toLowerCase()) {
    case "google":
      return GoogleIcon;
    case "instagram":
      return InstagramIcon;
    case "tiktok":
      return TikTokIcon;
    case "facebook":
      return FacebookIcon;
    default:
      return MessageSquare;
  }
}

