import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus, Clock } from 'lucide-react';
import { useThemeStore } from '@/store';

const daysOfWeek = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

const events = [
  { id: 1, title: 'Reunião com Cliente A', date: '2026-03-30', time: '09:00', color: '#6C63FF', type: 'meeting' },
  { id: 2, title: 'Consulta - Maria', date: '2026-03-30', time: '11:30', color: '#F472B6', type: 'appointment' },
  { id: 3, title: 'Projeto entrega', date: '2026-04-02', time: '14:00', color: '#10B981', type: 'deadline' },
  { id: 4, title: 'Follow-up lead', date: '2026-04-05', time: '10:00', color: '#F59E0B', type: 'followup' },
  { id: 5, title: 'Treinamento equipe', date: '2026-04-10', time: '15:00', color: '#06B6D4', type: 'training' },
  { id: 6, title: 'Almoço networking', date: '2026-03-31', time: '12:30', color: '#A855F7', type: 'social' },
];

type ViewType = 'month' | 'week' | 'day' | 'list';

export default function CalendarPage() {
  const { accentPrimary } = useThemeStore();
  const [currentDate, setCurrentDate] = useState(new Date(2026, 2, 1)); // March 2026
  const [view, setView] = useState<ViewType>('month');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const getEventsForDay = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.filter(e => e.date === dateStr);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Agenda</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Gerencie seus compromissos e eventos</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Novo Evento
        </button>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between glass-card p-4">
        <div className="flex items-center gap-3">
          <button onClick={prevMonth} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[rgb(var(--muted))] transition-colors">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <h2 className="text-lg font-bold min-w-[200px] text-center">{months[month]} {year}</h2>
          <button onClick={nextMonth} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[rgb(var(--muted))] transition-colors">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="flex gap-1">
          {(['month', 'week', 'day', 'list'] as ViewType[]).map(v => (
            <button key={v} onClick={() => setView(v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${view === v ? 'text-white' : 'text-[rgb(var(--muted-foreground))] hover:bg-[rgb(var(--muted))]'}`}
              style={view === v ? { background: accentPrimary } : {}}>
              {v === 'month' ? 'Mês' : v === 'week' ? 'Semana' : v === 'day' ? 'Dia' : 'Lista'}
            </button>
          ))}
        </div>
      </div>

      {/* Calendar Grid */}
      {view === 'month' && (
        <div className="glass-card p-4">
          <div className="grid grid-cols-7 gap-px">
            {daysOfWeek.map(day => (
              <div key={day} className="text-center py-2 text-xs font-semibold text-[rgb(var(--muted-foreground))] uppercase">
                {day}
              </div>
            ))}
            {cells.map((day, i) => {
              const dayEvents = day ? getEventsForDay(day) : [];
              const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
              return (
                <div key={i} className={`min-h-[100px] p-1.5 border border-[rgb(var(--border))]/30 rounded-lg transition-colors ${
                  day ? 'hover:bg-[rgb(var(--muted))]/50 cursor-pointer' : ''
                } ${isToday ? 'bg-[var(--accent-primary)]/5' : ''}`}>
                  {day && (
                    <>
                      <span className={`text-xs font-semibold inline-flex w-6 h-6 items-center justify-center rounded-full ${
                        isToday ? 'text-white' : 'text-[rgb(var(--foreground))]'
                      }`}
                        style={isToday ? { background: accentPrimary } : {}}>
                        {day}
                      </span>
                      <div className="mt-1 space-y-0.5">
                        {dayEvents.map(evt => (
                          <div key={evt.id} className="text-[10px] px-1.5 py-0.5 rounded truncate text-white font-medium"
                            style={{ backgroundColor: evt.color }}>
                            {evt.time} {evt.title}
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* List View */}
      {view === 'list' && (
        <div className="glass-card p-6 space-y-3">
          {events.sort((a, b) => a.date.localeCompare(b.date)).map(evt => (
            <div key={evt.id} className="flex items-center gap-4 p-3 rounded-xl border border-[rgb(var(--border))]/50 hover:bg-[rgb(var(--muted))]/50 transition-colors cursor-pointer">
              <div className="w-1 h-12 rounded-full" style={{ backgroundColor: evt.color }} />
              <div className="flex-1">
                <p className="font-semibold text-sm">{evt.title}</p>
                <div className="flex items-center gap-2 text-xs text-[rgb(var(--muted-foreground))]">
                  <Clock className="w-3 h-3" />
                  <span>{new Date(evt.date).toLocaleDateString('pt-BR')} às {evt.time}</span>
                </div>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full" style={{ backgroundColor: `${evt.color}20`, color: evt.color }}>{evt.type}</span>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
