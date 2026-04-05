import React, { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
import { useTaskStore } from '@/store/useTaskStore';
import { CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Briefcase, User, Rocket, GraduationCap, HeartPulse, Loader2, MessageSquare, Calendar } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const ROLE_CONFIG = {
  work:       { label: 'Work',       icon: Briefcase,    color: '#3b82f6', bg: 'bg-blue-500/10',   text: 'text-blue-300'   },
  personal:   { label: 'Personal',   icon: User,         color: '#10b981', bg: 'bg-green-500/10',  text: 'text-green-300'  },
  side_hustle:{ label: 'Side Hustle',icon: Rocket,       color: '#8b5cf6', bg: 'bg-purple-500/10', text: 'text-purple-300' },
  study:      { label: 'Study',      icon: GraduationCap,color: '#f59e0b', bg: 'bg-yellow-500/10', text: 'text-yellow-300' },
  health:     { label: 'Health',     icon: HeartPulse,   color: '#ec4899', bg: 'bg-pink-500/10',   text: 'text-pink-300'   },
};

const glassCard = "bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl";

const Dashboard: React.FC = () => {
  const { user } = useAuthStore();
  const { tasks, loading, fetchTasks } = useTaskStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.id) fetchTasks(user.id);
  }, [user?.id]);

  const today = format(new Date(), 'yyyy-MM-dd');
  const todayTasks = useMemo(() => tasks.filter(t => t.date === today), [tasks, today]);
  const recentTasks = useMemo(() => tasks.slice(0, 5), [tasks]);

  const roleCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    tasks.forEach(t => {
      counts[t.task_type] = (counts[t.task_type] || 0) + 1;
    });
    return counts;
  }, [tasks]);

  const pieData = useMemo(() =>
    Object.entries(roleCounts)
      .filter(([, count]) => count > 0)
      .map(([type, count]) => ({
        name: ROLE_CONFIG[type as keyof typeof ROLE_CONFIG]?.label || type,
        value: count,
        color: ROLE_CONFIG[type as keyof typeof ROLE_CONFIG]?.color || '#6366f1',
      })),
    [roleCounts]
  );

  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Friend';

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-[1400px] mx-auto">
      {/* Greeting Banner */}
      <div className={cn(glassCard, "p-6 flex items-center justify-between")}>
        <div>
          <h2 className="text-3xl font-black text-white">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'},{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-300 to-indigo-200">
              {displayName}
            </span> ✨
          </h2>
          <p className="text-indigo-200/60 mt-1 text-sm">
            You have <span className="text-indigo-300 font-bold">{todayTasks.length}</span> tasks scheduled for today.
            Total library: <span className="text-indigo-300 font-bold">{tasks.length}</span> tasks across all time.
          </p>
        </div>
        <div className="hidden md:flex gap-3">
          <button onClick={() => navigate('/chat')} className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600/80 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold transition-all border border-indigo-400/30">
            <MessageSquare className="w-4 h-4" /> Add Task
          </button>
          <button onClick={() => navigate('/calendar')} className="flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-indigo-100 rounded-xl text-sm font-semibold transition-all border border-white/10">
            <Calendar className="w-4 h-4" /> Calendar
          </button>
        </div>
      </div>

      {/* Role Count Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {Object.entries(ROLE_CONFIG).map(([key, cfg]) => {
          const Icon = cfg.icon;
          const count = roleCounts[key] || 0;
          return (
            <div key={key} className={cn(glassCard, "p-5 hover:scale-[1.02] transition-transform cursor-default")}>
              <div className={cn("inline-flex p-2.5 rounded-xl mb-3", cfg.bg)}>
                <Icon className={cn("w-5 h-5", cfg.text)} />
              </div>
              <p className="text-indigo-200/60 text-xs font-medium uppercase tracking-wider">{cfg.label}</p>
              <p className="text-3xl font-black text-white mt-1">{count}</p>
            </div>
          );
        })}
      </div>

      {/* Charts + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className={cn(glassCard, "p-6")}>
          <CardHeader className="p-0 mb-4">
            <CardTitle className="text-white text-lg font-bold">Role Distribution</CardTitle>
          </CardHeader>
          <CardContent className="p-0 h-56">
            {loading ? (
              <div className="h-full flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
              </div>
            ) : pieData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-indigo-300/50 text-sm">
                No tasks yet. Start scheduling! ✨
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value">
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#1e1b4b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#e0e7ff' }}
                    formatter={(val) => [`${val} tasks`]}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </div>

        {/* Today's Tasks / Recent Activity */}
        <div className={cn(glassCard, "p-6 flex flex-col")}>
          <CardHeader className="p-0 mb-4">
            <CardTitle className="text-white text-lg font-bold">
              {todayTasks.length > 0 ? "Today's Schedule" : "Recent Activity"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center h-40">
                <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
              </div>
            ) : (
              <div className="space-y-3">
                {(todayTasks.length > 0 ? todayTasks : recentTasks).slice(0, 5).map((t, i) => {
                  const cfg = ROLE_CONFIG[t.task_type as keyof typeof ROLE_CONFIG];
                  const Icon = cfg?.icon || Briefcase;
                  return (
                    <div key={t.id ?? i} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-all">
                      <div className={cn("p-2 rounded-lg shrink-0", cfg?.bg || 'bg-indigo-500/10')}>
                        <Icon className={cn("w-4 h-4", cfg?.text || 'text-indigo-300')} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{t.task}</p>
                        <p className="text-xs text-indigo-200/50">{t.date} · {t.final_time || t.time}</p>
                      </div>
                      <Badge className={cn("text-[10px] uppercase tracking-wider px-2 border shrink-0",
                        t.priority === 'high' ? 'bg-red-500/10 text-red-300 border-red-500/20' :
                        t.priority === 'medium' ? 'bg-yellow-500/10 text-yellow-300 border-yellow-500/20' :
                        'bg-green-500/10 text-green-300 border-green-500/20'
                      )}>
                        {t.priority}
                      </Badge>
                    </div>
                  );
                })}
                {(todayTasks.length === 0 && recentTasks.length === 0) && (
                  <div className="text-center py-10 text-indigo-300/40 text-sm">
                    Nothing scheduled yet. Chat with the AI to get started! 🌙
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
