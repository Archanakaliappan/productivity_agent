import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '@/services/api';
import { toast } from 'sonner';

export interface Task {
  id?: number;
  task: string;
  date: string;
  time: string;
  duration_minutes: number;
  task_type: 'work' | 'personal' | 'side_hustle' | 'study' | 'health' | 'other';
  priority: 'high' | 'medium' | 'low';
  final_time?: string;
  note?: string;
  event_link?: string;
  event_id?: string;
  user_id?: string;
}

interface TaskState {
  tasks: Task[];
  loading: boolean;
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  fetchTasks: (userId: string) => Promise<void>;
  deleteTask: (eventId: string, userId: string) => Promise<void>;
  bulkDeleteTasks: (startDate: string, endDate: string, userId: string) => Promise<void>;
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set) => ({
      tasks: [],
      loading: false,
      setTasks: (tasks) => set({ tasks }),
      addTask: (task) => set((state) => ({ tasks: [task, ...state.tasks] })),

      fetchTasks: async (userId: string) => {
        set({ loading: true });
        try {
          const res = await api.get('/tasks', {
            headers: { 'x-user-id': userId }
          });
          if (Array.isArray(res.data)) {
            set({ tasks: res.data });
          }
        } catch (error) {
          console.error('Failed to fetch tasks:', error);
        } finally {
          set({ loading: false });
        }
      },

      deleteTask: async (eventId: string, userId: string) => {
        try {
          const res = await api.delete(`/delete-event/${eventId}`, {
            headers: { 'x-user-id': userId }
          });
          if (res.data.error) throw new Error(res.data.error);
          set((state) => ({
            tasks: state.tasks.filter((t) => t.event_id !== eventId),
          }));
          toast.success('Event permanently deleted');
        } catch (error) {
          console.error(error);
          toast.error('Failed to delete event');
        }
      },

      bulkDeleteTasks: async (startDate: string, endDate: string, userId: string) => {
        try {
          const res = await api.delete(`/bulk-delete-events`, {
            params: { start_date: startDate, end_date: endDate },
            headers: { 'x-user-id': userId }
          });
          if (res.data.error) throw new Error(res.data.error);
          set((state) => ({
            tasks: state.tasks.filter((t) => !t.date || t.date < startDate || t.date > endDate)
          }));
          toast.success(`Cleared events from ${startDate} to ${endDate}`);
        } catch (error) {
          console.error(error);
          toast.error('Bulk delete failed');
        }
      }
    }),
    {
      name: 'productivity-tasks-storage',
    }
  )
);
