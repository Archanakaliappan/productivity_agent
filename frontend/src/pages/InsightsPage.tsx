import React, { useEffect, useMemo } from 'react';
import { useTaskStore } from '@/store/useTaskStore';
import { useAuthStore } from '@/store/useAuthStore';
import { TrendingUp, Award, Zap, Lightbulb, Loader2 } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { cn } from '@/lib/utils';

const ROLE_CONFIG: Record<string, { label: string; color: string }> = {
  work:        { label: 'Work',        color: '#3b82f6' },
  personal:    { label: 'Personal',    color: '#10b981' },
  side_hustle: { label: 'Side Hustle', color: '#8b5cf6' },
  study:       { label: 'Study',       color: '#f59e0b' },
  health:      { label: 'Health',      color: '#ec4899' },
  other:       { label: 'Other',       color: '#6366f1' },
};

const glass = "bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl";

const InsightsPage: React.FC = () => {
  const { tasks, loading, fetchTasks } = useTaskStore();
  const { user } = useAuthStore();

  useEffect(() => {
    if (user?.id) fetchTasks(user.id);
  }, [user?.id]);

  const roleCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    tasks.forEach(t => { counts[t.task_type] = (counts[t.task_type] || 0) + 1; });
    return counts;
  }, [tasks]);

  const pieData = useMemo(() =>
    Object.entries(roleCounts).map(([type, count]) => ({
      name: ROLE_CONFIG[type]?.label || type,
      value: count,
      color: ROLE_CONFIG[type]?.color || '#6366f1',
    })), [roleCounts]);

  // Peak hour analysis — count tasks per hour
  const hourData = useMemo(() => {
    const hours: Record<number, number> = {};
    tasks.forEach(t => {
      if (!t.time) return;
      const h = parseInt(t.time.split(':')[0]);
      if (!isNaN(h)) hours[h] = (hours[h] || 0) + 1;
    });
    return Array.from({ length: 24 }, (_, i) => ({
      hour: `${String(i).padStart(2, '0')}:00`,
      tasks: hours[i] || 0,
    })).filter(d => d.tasks > 0);
  }, [tasks]);

  const totalTasks = tasks.length;
  const conflictNotes = tasks.filter(t => t.note?.toLowerCase().includes('conflict')).length;
  const rescheduled = tasks.filter(t => t.note?.toLowerCase().includes('moved to')).length;

  // Most productive role
  const topRole = Object.entries(roleCounts).sort(([,a], [,b]) => b - a)[0];
  const topHour = hourData.sort((a, b) => b.tasks - a.tasks)[0];

  const aiTip = topHour
    ? `You tend to schedule the most tasks around ${topHour.hour}. Consider blocking this window for your highest-priority work.`
    : topRole
    ? `Your most active role is "${topRole[0].replace('_', ' ')}" with ${topRole[1]} tasks. Make sure to balance other life areas too! 🌙`
    : "Start scheduling tasks via Agent Chat to unlock personalized AI productivity insights!";

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-[1400px] mx-auto">
      <div className={cn(glass, "p-6")}>
        <h2 className="text-2xl font-bold text-white">Productivity Insights</h2>
        <p className="text-indigo-200/60 text-sm mt-1">Real analytics from your scheduled tasks</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          { label: 'Total Tasks', value: `${totalTasks}`, icon: TrendingUp, color: 'text-blue-400', sub: 'All time' },
          { label: 'Conflicts Resolved', value: `${conflictNotes}`, icon: Zap, color: 'text-orange-400', sub: 'Rescheduled automatically' },
          { label: 'Rescheduled', value: `${rescheduled}`, icon: Award, color: 'text-purple-400', sub: 'Moved to free slots' },
        ].map(s => (
          <div key={s.label} className={cn(glass, "p-6 flex items-center justify-between")}>
            <div>
              <p className="text-indigo-200/50 text-xs uppercase tracking-widest">{s.label}</p>
              <h3 className="text-4xl font-black text-white mt-1">{s.value}</h3>
              <p className="text-indigo-300/40 text-xs mt-1">{s.sub}</p>
            </div>
            <s.icon className={cn("w-10 h-10 opacity-30", s.color)} />
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie */}
        <div className={cn(glass, "p-6")}>
          <h3 className="text-white font-bold mb-4">Role Distribution</h3>
          <div className="h-56">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={85} paddingAngle={3} dataKey="value">
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} stroke="transparent" />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#1e1b4b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#e0e7ff' }}
                    formatter={(v) => [`${v} tasks`]}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-indigo-300/30 text-sm">
                No data yet — schedule some tasks! ✨
              </div>
            )}
          </div>
          {/* Legend */}
          <div className="flex flex-wrap gap-3 mt-4">
            {pieData.map(d => (
              <div key={d.name} className="flex items-center gap-1.5 text-xs text-indigo-300/70">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                {d.name} ({d.value})
              </div>
            ))}
          </div>
        </div>

        {/* Bar — peak hours */}
        <div className={cn(glass, "p-6")}>
          <h3 className="text-white font-bold mb-4">Peak Scheduling Hours</h3>
          <div className="h-56">
            {hourData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={hourData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="hour" tick={{ fill: '#818cf8', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#818cf8', fontSize: 10 }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ background: '#1e1b4b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#e0e7ff' }}
                    formatter={(v) => [`${v} tasks`]}
                  />
                  <Bar dataKey="tasks" fill="#818cf8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-indigo-300/30 text-sm">
                No data yet
              </div>
            )}
          </div>
        </div>
      </div>

      {/* AI Tip */}
      <div className={cn(glass, "p-8 relative overflow-hidden border-indigo-500/20")}>
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-violet-500/5 pointer-events-none" />
        <div className="relative z-10 flex items-start gap-4">
          <div className="w-12 h-12 shrink-0 bg-indigo-600/60 rounded-xl flex items-center justify-center border border-indigo-400/30">
            <Lightbulb className="w-6 h-6 text-yellow-300" />
          </div>
          <div>
            <h3 className="text-white font-bold text-lg mb-2">AI Productivity Tip ✨</h3>
            <p className="text-indigo-200/80 leading-relaxed">{aiTip}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InsightsPage;
