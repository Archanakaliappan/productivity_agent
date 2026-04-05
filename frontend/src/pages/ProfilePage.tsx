import React from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useTaskStore } from '@/store/useTaskStore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Calendar, Briefcase, Mail, LogOut, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const glass = "bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl";

const ProfilePage: React.FC = () => {
  const { user, logout } = useAuthStore();
  const { tasks } = useTaskStore();

  const name = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';
  const email = user?.email || '—';
  const avatar = user?.user_metadata?.avatar_url;
  const joinedDate = user?.created_at ? format(new Date(user.created_at), 'MMMM yyyy') : '—';
  const totalTasks = tasks.length;

  const roleCounts = tasks.reduce<Record<string, number>>((acc, t) => {
    acc[t.task_type] = (acc[t.task_type] || 0) + 1;
    return acc;
  }, {});
  const topRole = Object.entries(roleCounts).sort(([,a],[,b]) => b - a)[0]?.[0] || '—';

  const handleLogout = async () => {
    await logout();
    window.location.href = '/login';
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-500">
      {/* Profile Card */}
      <div className={cn(glass, "overflow-hidden")}>
        {/* Banner */}
        <div className="h-32 bg-gradient-to-r from-violet-900/60 via-indigo-800/60 to-purple-900/60 relative overflow-hidden">
          <div className="absolute inset-0 opacity-30" style={{
            backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.05\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'
          }} />
          <div className="absolute top-4 right-4">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-500/20 border border-green-500/30 text-green-300 text-xs font-semibold">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              Active
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="px-8 pb-8 -mt-12 relative">
          <Avatar className="w-24 h-24 border-4 border-[#1e1b4b] shadow-2xl">
            <AvatarImage src={avatar} />
            <AvatarFallback className="bg-indigo-700 text-white text-3xl font-black">
              {name[0]?.toUpperCase()}
            </AvatarFallback>
          </Avatar>

          <div className="mt-4 flex items-start justify-between flex-wrap gap-4">
            <div>
              <h2 className="text-2xl font-black text-white">{name}</h2>
              <div className="flex items-center gap-2 mt-1">
                <Mail className="w-3.5 h-3.5 text-indigo-400" />
                <p className="text-indigo-300/70 text-sm">{email}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 hover:bg-red-500 hover:text-white transition-all text-sm font-semibold"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Tasks', value: `${totalTasks}`, icon: Briefcase, color: 'text-blue-400' },
          { label: 'Joined', value: joinedDate, icon: Calendar, color: 'text-violet-400' },
          { label: 'Top Role', value: topRole.replace('_', ' '), icon: ShieldCheck, color: 'text-green-400' },
        ].map(s => (
          <div key={s.label} className={cn(glass, "p-5 flex items-center gap-4")}>
            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10">
              <s.icon className={cn("w-5 h-5", s.color)} />
            </div>
            <div>
              <p className="text-indigo-300/50 text-xs uppercase tracking-wider">{s.label}</p>
              <p className="text-white font-bold capitalize">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Account Details */}
      <div className={cn(glass, "p-6 space-y-5")}>
        <h3 className="text-white font-bold text-lg border-b border-white/10 pb-4">Account Details</h3>
        {[
          { label: 'Display Name', value: name },
          { label: 'Email Address', value: email },
          { label: 'Member Since', value: joinedDate },
          { label: 'Auth Provider', value: user?.app_metadata?.provider || 'email' },
        ].map(row => (
          <div key={row.label} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
            <p className="text-indigo-300/50 text-sm">{row.label}</p>
            <p className="text-indigo-100 text-sm font-medium capitalize">{row.value}</p>
          </div>
        ))}
      </div>

      {/* Role breakdown */}
      {Object.keys(roleCounts).length > 0 && (
        <div className={cn(glass, "p-6")}>
          <h3 className="text-white font-bold text-lg mb-4">Role Breakdown</h3>
          <div className="flex flex-wrap gap-2">
            {Object.entries(roleCounts).sort(([,a],[,b]) => b - a).map(([role, count]) => (
              <Badge key={role} className="px-3 py-1 rounded-full text-sm bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 capitalize">
                {role.replace('_', ' ')} · {count}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
