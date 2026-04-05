import React, { useEffect, useState } from 'react';
import { useTaskStore } from '@/store/useTaskStore';
import { useAuthStore } from '@/store/useAuthStore';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Search, Calendar as CalendarIcon, Clock, ExternalLink, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const ROLE_COLORS: Record<string, string> = {
  work:        'bg-blue-500/20 text-blue-300 border-blue-500/30',
  personal:    'bg-green-500/20 text-green-300 border-green-500/30',
  side_hustle: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  study:       'bg-orange-500/20 text-orange-300 border-orange-500/30',
  health:      'bg-pink-500/20 text-pink-300 border-pink-500/30',
  other:       'bg-gray-500/20 text-gray-300 border-gray-500/30',
};

const PRIORITY_COLORS: Record<string, string> = {
  high:   'bg-red-500/20 text-red-300 border-red-500/30',
  medium: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  low:    'bg-green-500/20 text-green-300 border-green-500/30',
};

const HistoryPage: React.FC = () => {
  const { tasks, loading, fetchTasks } = useTaskStore();
  const { user } = useAuthStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');

  useEffect(() => {
    if (user?.id) fetchTasks(user.id);
  }, [user?.id]);

  const filtered = tasks.filter(t => {
    const matchSearch = t.task.toLowerCase().includes(searchTerm.toLowerCase());
    const matchRole = filterRole === 'all' || t.task_type === filterRole;
    return matchSearch && matchRole;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Task History</h2>
          <p className="text-indigo-200/60 text-sm mt-1">{tasks.length} total tasks scheduled</p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-300/40" />
            <Input
              placeholder="Search tasks..."
              className="pl-10 bg-black/30 border-white/10 text-white placeholder:text-indigo-300/40 rounded-xl w-56 focus-visible:ring-indigo-500"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            value={filterRole}
            onChange={e => setFilterRole(e.target.value)}
            className="bg-black/30 border border-white/10 text-indigo-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Roles</option>
            <option value="work">Work</option>
            <option value="personal">Personal</option>
            <option value="side_hustle">Side Hustle</option>
            <option value="study">Study</option>
            <option value="health">Health</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5 text-indigo-300/50 text-xs uppercase tracking-widest">
                  <th className="px-6 py-4 font-bold">Task</th>
                  <th className="px-6 py-4 font-bold">Role</th>
                  <th className="px-6 py-4 font-bold">Scheduled</th>
                  <th className="px-6 py-4 font-bold">Priority</th>
                  <th className="px-6 py-4 font-bold">Note</th>
                  <th className="px-6 py-4 font-bold">Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.length > 0 ? filtered.map((task, i) => (
                  <tr key={task.id ?? i} className="hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-white">{task.task}</p>
                      {task.duration_minutes && (
                        <p className="text-xs text-indigo-300/40 mt-0.5">{task.duration_minutes} min</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <Badge className={cn('capitalize text-[10px] tracking-widest border px-2', ROLE_COLORS[task.task_type])}>
                        {task.task_type.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-indigo-200">
                          <CalendarIcon className="w-3 h-3 text-indigo-400" />
                          {task.date}
                        </div>
                        <div className="flex items-center gap-1.5 text-indigo-300/60">
                          <Clock className="w-3 h-3 text-indigo-400/60" />
                          {task.final_time || task.time}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge className={cn('capitalize text-[10px] tracking-widest border px-2', PRIORITY_COLORS[task.priority])}>
                        {task.priority}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 max-w-xs">
                      {task.note ? (
                        <p className="text-xs text-indigo-300/60 truncate" title={task.note}>{task.note}</p>
                      ) : (
                        <span className="text-indigo-300/20 text-xs">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {task.event_link ? (
                        <a href={task.event_link} target="_blank" rel="noreferrer"
                          className="text-indigo-400 hover:text-indigo-200 transition-colors">
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      ) : (
                        <span className="text-indigo-300/20 text-xs">—</span>
                      )}
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-24 text-center text-indigo-300/40">
                      {searchTerm ? 'No tasks match your search.' : 'No tasks yet. Start scheduling via Agent Chat! ✨'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default HistoryPage;
