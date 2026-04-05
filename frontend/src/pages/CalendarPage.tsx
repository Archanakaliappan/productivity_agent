import React, { useState } from 'react';
import { Calendar as BigCalendar, dateFnsLocalizer, Views } from 'react-big-calendar';
import type { View } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { enUS } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { useTaskStore } from '@/store/useTaskStore';
import type { Task } from '@/store/useTaskStore';
import { useAuthStore } from '@/store/useAuthStore';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trash2, Calendar as CalendarIcon, Clock, Link as LinkIcon, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

const locales = { 'en-US': enUS };
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales });

const CalendarPage: React.FC = () => {
  const { tasks, deleteTask, bulkDeleteTasks } = useTaskStore();
  const { user } = useAuthStore();

  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [currentView, setCurrentView] = useState<View>(Views.MONTH);
  const [selectedEvent, setSelectedEvent] = useState<Task | null>(null);
  const [isBulkDialogOpen, setIsBulkDialogOpen] = useState(false);
  const [bulkStart, setBulkStart] = useState('');
  const [bulkEnd, setBulkEnd] = useState('');

  const events = tasks.filter(t => t.date && t.time).map((t) => {
    try {
      const timeStr = t.final_time
        ? (() => {
            // Parse "HH:MM AM/PM" if 12hr, else use as-is
            const m = t.final_time.match(/(\d+):(\d+)\s*(AM|PM)/i);
            if (m) {
              let h = parseInt(m[1]); const min = m[2];
              if (m[3].toUpperCase() === 'PM' && h !== 12) h += 12;
              if (m[3].toUpperCase() === 'AM' && h === 12) h = 0;
              return `${String(h).padStart(2,'0')}:${min}`;
            }
            return t.final_time;
          })()
        : t.time;

      const start = new Date(`${t.date}T${timeStr}`);
      if (isNaN(start.getTime())) throw new Error('bad date');
      const end = new Date(start.getTime() + (t.duration_minutes || 60) * 60000);
      return { title: t.task, start, end, resource: t };
    } catch { return null; }
  }).filter(Boolean);

  const eventStyleGetter = (event: any) => {
    const colors: Record<string, string> = {
      work: '#2563eb', personal: '#16a34a', side_hustle: '#9333ea',
      study: '#ea580c', health: '#db2777', other: '#6366f1'
    };
    return {
      style: {
        backgroundColor: colors[event.resource.task_type] || '#4f46e5',
        borderRadius: '6px', color: 'white',
        border: '1px solid rgba(255,255,255,0.15)',
        padding: '2px 6px',
      }
    };
  };

  const handleDeleteEvent = async () => {
    if (selectedEvent?.event_id && user?.id) {
      await deleteTask(selectedEvent.event_id, user.id);
      setSelectedEvent(null);
    }
  };

  const handleBulkDelete = async () => {
    if (bulkStart && bulkEnd && user?.id) {
      await bulkDeleteTasks(bulkStart, bulkEnd, user.id);
      setIsBulkDialogOpen(false);
      setBulkStart(''); setBulkEnd('');
    }
  };

  return (
    <div className="h-full space-y-6 animate-in fade-in duration-500 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center bg-white/5 backdrop-blur-xl p-5 rounded-2xl border border-white/10 shadow-xl">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-wide">Global Schedule</h2>
          <p className="text-indigo-200/60 text-sm mt-1">{tasks.length} total events across all time</p>
        </div>
        <Button
          variant="destructive"
          onClick={() => setIsBulkDialogOpen(true)}
          className="bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500 hover:text-white transition-all rounded-xl"
        >
          <Trash2 className="w-4 h-4 mr-2" /> Bulk Delete
        </Button>
      </div>

      {/* Calendar */}
      <Card className="h-[calc(100vh-220px)] border border-white/10 shadow-2xl overflow-hidden bg-[#16133a]/80 backdrop-blur-3xl rounded-2xl">
        <CardContent className="p-4 h-full text-indigo-50">
          <BigCalendar
            localizer={localizer}
            events={events as any}
            date={currentDate}
            view={currentView}
            onNavigate={(d) => setCurrentDate(d)}
            onView={(v) => setCurrentView(v)}
            onSelectEvent={(e: any) => setSelectedEvent(e.resource)}
            startAccessor="start"
            endAccessor="end"
            style={{ height: '100%' }}
            eventPropGetter={eventStyleGetter}
            className="calendar-dark"
          />
        </CardContent>
      </Card>

      {/* Dark Calendar Styles */}
      <style dangerouslySetInnerHTML={{ __html: `
        .calendar-dark .rbc-month-view,.calendar-dark .rbc-time-view,.calendar-dark .rbc-agenda-view{border-color:rgba(255,255,255,0.06)}
        .calendar-dark .rbc-day-bg+.rbc-day-bg{border-left:1px solid rgba(255,255,255,0.06)}
        .calendar-dark .rbc-month-row+.rbc-month-row{border-top:1px solid rgba(255,255,255,0.06)}
        .calendar-dark .rbc-header{border-bottom:1px solid rgba(255,255,255,0.06);border-left:1px solid rgba(255,255,255,0.06);color:#a5b4fc;padding:8px 0;font-weight:600}
        .calendar-dark .rbc-off-range-bg{background:rgba(0,0,0,0.25)}
        .calendar-dark .rbc-today{background:rgba(79,70,229,0.12)}
        .calendar-dark .rbc-toolbar button{color:#a5b4fc;border-color:rgba(79,70,229,0.3);border-radius:8px}
        .calendar-dark .rbc-toolbar button:active,.calendar-dark .rbc-toolbar button.rbc-active{background:rgba(79,70,229,0.2);color:#fff;box-shadow:none}
        .calendar-dark .rbc-toolbar button:hover{background:rgba(79,70,229,0.1)}
        .calendar-dark .rbc-toolbar .rbc-toolbar-label{color:#e0e7ff;font-weight:700;font-size:1rem}
        .calendar-dark .rbc-date-cell a,.calendar-dark .rbc-date-cell{color:#a5b4fc}
        .calendar-dark .rbc-agenda-date-cell,.calendar-dark .rbc-agenda-time-cell{color:#a5b4fc}
      ` }} />

      {/* Single Event Dialog */}
      <Dialog open={!!selectedEvent} onOpenChange={(o) => !o && setSelectedEvent(null)}>
        <DialogContent className="bg-[#1e1b4b] border border-indigo-500/30 text-white shadow-2xl rounded-2xl max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">{selectedEvent?.task}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-3">
            <div className="flex gap-2 flex-wrap">
              <Badge className="bg-indigo-500/20 text-indigo-300 border-indigo-500/30 uppercase text-[10px] tracking-widest">
                {selectedEvent?.task_type?.replace('_', ' ')}
              </Badge>
              <Badge className={cn("uppercase text-[10px] tracking-widest",
                selectedEvent?.priority === 'high' ? 'bg-red-500/20 text-red-300 border-red-500/30' :
                selectedEvent?.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30' :
                'bg-green-500/20 text-green-300 border-green-500/30'
              )}>
                {selectedEvent?.priority}
              </Badge>
            </div>
            <div className="bg-black/30 p-4 rounded-xl space-y-3 border border-white/5">
              <div className="flex items-center text-indigo-200 gap-3">
                <CalendarIcon className="w-4 h-4 text-indigo-400" />
                <span>{selectedEvent?.date}</span>
              </div>
              <div className="flex items-center text-indigo-200 gap-3">
                <Clock className="w-4 h-4 text-indigo-400" />
                <span>{selectedEvent?.final_time || selectedEvent?.time} ({selectedEvent?.duration_minutes} mins)</span>
              </div>
            </div>
            {selectedEvent?.note && (
              <div className="p-3 bg-indigo-900/40 rounded-xl text-sm border border-indigo-800 text-indigo-200">
                {selectedEvent.note}
              </div>
            )}
            {selectedEvent?.event_link && (
              <Button asChild variant="outline" className="w-full bg-[#16133a] border-indigo-900/80 hover:bg-indigo-600 hover:text-white transition-all rounded-xl h-11">
                <a href={selectedEvent.event_link} target="_blank" rel="noreferrer">
                  <LinkIcon className="w-4 h-4 mr-2" /> Open in Google Calendar
                </a>
              </Button>
            )}
          </div>
          <DialogFooter className="border-t border-white/10 pt-4">
            <Button variant="ghost" onClick={() => setSelectedEvent(null)} className="text-zinc-400 hover:text-white">Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteEvent} disabled={!selectedEvent?.event_id}
              className="bg-red-600 hover:bg-red-700">
              {selectedEvent?.event_id ? 'Delete Event' : 'No ID — Cannot Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Delete Dialog */}
      <Dialog open={isBulkDialogOpen} onOpenChange={setIsBulkDialogOpen}>
        <DialogContent className="bg-[#1e1b4b] border border-red-500/30 text-white shadow-2xl rounded-2xl max-w-sm">
          <DialogHeader className="space-y-3">
            <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6 text-red-400" />
            </div>
            <DialogTitle className="text-center text-xl">Bulk Delete Events</DialogTitle>
            <DialogDescription className="text-center text-red-200/60 text-sm">
              Permanently removes events from your calendar and database.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm text-indigo-300 font-medium">Start Date</label>
              <Input type="date" value={bulkStart} onChange={e => setBulkStart(e.target.value)}
                className="bg-black/30 border-white/10 text-white focus-visible:ring-red-500 h-11 rounded-xl" />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-indigo-300 font-medium">End Date</label>
              <Input type="date" value={bulkEnd} onChange={e => setBulkEnd(e.target.value)}
                className="bg-black/30 border-white/10 text-white focus-visible:ring-red-500 h-11 rounded-xl" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsBulkDialogOpen(false)} className="text-zinc-400 hover:text-white">Cancel</Button>
            <Button variant="destructive" onClick={handleBulkDelete} disabled={!bulkStart || !bulkEnd}
              className="bg-red-600 hover:bg-red-700">Confirm Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CalendarPage;
