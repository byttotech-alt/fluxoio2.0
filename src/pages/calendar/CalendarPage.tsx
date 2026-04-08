import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus, Clock, X, Trash2, AlertTriangle, User, Calendar as CalendarIcon, Tag, DollarSign, List, Grid } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useContacts } from '@/hooks/useContacts';
import { useAppointments } from '@/hooks/useAppointments';
import { useThemeStore } from '@/store';
import { formatCurrency } from '@/lib/utils';

const daysOfWeek = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

type ViewType = 'month' | 'list';

export default function CalendarPage() {
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const { contacts } = useContacts(profile?.id, profile?.plan);
  const { appointments, isLoading, addAppointment, deleteAppointment } = useAppointments(profile?.id);
  const { accentPrimary } = useThemeStore();
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<ViewType>('month');
  const [showModal, setShowModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; id: string; title: string }>({
    isOpen: false, id: '', title: ''
  });

  const [formData, setFormData] = useState({
    title: '',
    contact_id: '',
    date: new Date().toISOString().split('T')[0],
    start_time: '09:00',
    end_time: '10:00',
    price: '',
    color: '#6C63FF'
  });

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
    return appointments.filter((e: any) => e.start_time.startsWith(dateStr));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const start = `${formData.date}T${formData.start_time}:00`;
    const end = `${formData.date}T${formData.end_time}:00`;

    addAppointment.mutate({
      title: formData.title,
      contact_id: formData.contact_id || undefined,
      start_time: start,
      end_time: end,
      price: formData.price ? Number(formData.price) : undefined,
      color: formData.color
    }, {
      onSuccess: () => {
        setShowModal(false);
        setFormData({
          title: '', contact_id: '', 
          date: new Date().toISOString().split('T')[0], 
          start_time: '09:00', end_time: '10:00', 
          price: '', color: '#6C63FF'
        });
      }
    });
  };

  const confirmDelete = () => {
    if (deleteConfirm.id) {
      deleteAppointment.mutate(deleteConfirm.id, {
        onSuccess: () => {
          setDeleteConfirm({ isOpen: false, id: '', title: '' });
        }
      });
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Agenda</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Gerencie seus compromissos e eventos</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity whitespace-nowrap">
          <Plus className="w-4 h-4" /> Novo Agendamento
        </button>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between glass-card p-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-white/5 p-1 rounded-xl">
             <button onClick={prevMonth} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10 transition-all active:scale-95"><ChevronLeft className="w-4 h-4" /></button>
             <button onClick={nextMonth} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10 transition-all active:scale-95"><ChevronRight className="w-4 h-4" /></button>
          </div>
          <h2 className="text-xl font-black min-w-[200px] uppercase tracking-tighter">{months[month]} {year}</h2>
        </div>
        <div className="flex gap-2 p-1 bg-white/5 rounded-xl border border-white/10">
          <button onClick={() => setView('month')} className={`p-2 rounded-lg transition-all ${view === 'month' ? 'bg-white shadow-lg text-black' : 'text-[rgb(var(--muted-foreground))] hover:text-white'}`}><Grid className="w-4 h-4" /></button>
          <button onClick={() => setView('list')} className={`p-2 rounded-lg transition-all ${view === 'list' ? 'bg-white shadow-lg text-black' : 'text-[rgb(var(--muted-foreground))] hover:text-white'}`}><List className="w-4 h-4" /></button>
        </div>
      </div>

      {isLoading && (
        <div className="py-20 text-center">
          <div className="w-8 h-8 border-4 border-white/10 border-t-[var(--accent-primary)] rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Sincronizando agenda...</p>
        </div>
      )}

      {/* Calendar Grid */}
      {!isLoading && view === 'month' && (
        <div className="glass-card p-6">
          <div className="grid grid-cols-7 gap-3 mb-6">
            {daysOfWeek.map(day => (
              <div key={day} className="text-center text-[10px] font-black text-[rgb(var(--muted-foreground))] uppercase tracking-[0.2em]">{day}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-3">
            {cells.map((day, i) => {
              const dayEvents = day ? getEventsForDay(day) : [];
              const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
              return (
                <div key={i} className={`min-h-[120px] p-2 rounded-2xl border border-white/5 transition-all group relative ${
                  day ? 'hover:bg-white/[0.03] cursor-pointer' : 'opacity-0'
                } ${isToday ? 'ring-2 ring-[var(--accent-primary)]/50 bg-[var(--accent-primary)]/5' : ''}`}>
                  {day && (
                    <>
                      <span className={`text-xs font-black inline-flex w-7 h-7 items-center justify-center rounded-lg transition-all ${
                        isToday ? 'bg-[var(--accent-primary)] text-white shadow-lg shadow-[var(--accent-primary)]/30' : 'text-[rgb(var(--foreground))] opacity-60 group-hover:opacity-100'
                      }`}>
                        {day}
                      </span>
                      <div className="mt-2 space-y-1 overflow-y-auto max-h-[80px] scrollbar-none">
                        {dayEvents.map((evt: any) => (
                          <motion.div 
                            key={evt.id} 
                            onClick={(e) => { e.stopPropagation(); setDeleteConfirm({ isOpen: true, id: evt.id, title: evt.title }); }}
                            initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                            className="text-[9px] px-2 py-1 rounded-lg truncate text-white font-bold uppercase tracking-wider relative group/item hover:scale-[1.02] transition-transform"
                            style={{ backgroundColor: evt.color || accentPrimary }}
                          >
                            {evt.start_time.split('T')[1].slice(0, 5)} - {evt.title}
                            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/item:opacity-100 flex items-center justify-center rounded-lg transition-opacity">
                              <Trash2 className="w-3 h-3" />
                            </div>
                          </motion.div>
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
      {!isLoading && view === 'list' && (
        <div className="space-y-3">
          {appointments.length === 0 && <div className="py-20 text-center glass-card text-[rgb(var(--muted-foreground))] italic">Nenhum evento agendado.</div>}
          {appointments.sort((a: any, b: any) => a.start_time.localeCompare(b.start_time)).map((evt: any) => (
            <div key={evt.id} className="glass-card p-4 flex items-center gap-4 hover:bg-white/[0.03] transition-colors group">
              <div className="w-1.5 h-12 rounded-full" style={{ backgroundColor: evt.color || accentPrimary }} />
              <div className="flex-1">
                <p className="font-bold text-sm tracking-tight">{evt.title}</p>
                <div className="flex items-center gap-3 text-[10px] text-[rgb(var(--muted-foreground))] font-medium uppercase tracking-widest mt-1">
                   <div className="flex items-center gap-1"><CalendarIcon className="w-3 h-3" /> {new Date(evt.start_time).toLocaleDateString('pt-BR')}</div>
                   <div className="flex items-center gap-1"><Clock className="w-3 h-3" /> {evt.start_time.split('T')[1].slice(0, 5)}</div>
                   {evt.clientName && <div className="flex items-center gap-1"><User className="w-3 h-3" /> {evt.clientName}</div>}
                </div>
              </div>
              <div className="flex items-center gap-4">
                {evt.price > 0 && <span className="font-bold text-emerald-500 text-sm">{formatCurrency(evt.price)}</span>}
                <button 
                  onClick={() => setDeleteConfirm({ isOpen: true, id: evt.id, title: evt.title })}
                  className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-xl opacity-0 group-hover:opacity-100 transition-all active:scale-90"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New Event Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg glass-card p-10 shadow-2xl border-white/20">
              
              <button onClick={() => setShowModal(false)} className="absolute top-5 right-5 p-2 hover:bg-white/10 rounded-full transition-colors"><X className="w-5 h-5" /></button>

              <div className="mb-10">
                <h3 className="text-3xl font-black mb-2 flex items-center gap-3">
                  <Tag className="w-8 h-8" style={{ color: accentPrimary }} /> Novo Evento
                </h3>
                <p className="text-[rgb(var(--muted-foreground))] text-sm">Agende um novo compromisso na sua agenda estratégica.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-[rgb(var(--muted-foreground))]">Título do Evento</label>
                  <input required value={formData.title} onChange={e => setFormData(p => ({ ...p, title: e.target.value }))}
                    placeholder="Ex: Consultoria de Negócios" className="w-full px-5 py-4 rounded-2xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all font-bold" />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-[rgb(var(--muted-foreground))]">Vincular Cliente (Opcional)</label>
                  <select value={formData.contact_id} onChange={e => setFormData(p => ({ ...p, contact_id: e.target.value }))}
                    className="w-full px-5 py-4 rounded-2xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all cursor-pointer">
                    <option value="" className="bg-[rgb(var(--card))]">Sem vínculo</option>
                    {contacts.map((c: any) => (
                      <option key={c.id} value={c.id} className="bg-[rgb(var(--card))]">{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-5">
                   <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-[rgb(var(--muted-foreground))]">Data</label>
                      <input required type="date" value={formData.date} onChange={e => setFormData(p => ({ ...p, date: e.target.value }))}
                        className="w-full px-5 py-4 rounded-2xl border border-white/10 bg-white/5" />
                   </div>
                   <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-[rgb(var(--muted-foreground))]">Valor (Opcional)</label>
                      <div className="relative group">
                         <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
                         <input type="number" value={formData.price} onChange={e => setFormData(p => ({ ...p, price: e.target.value }))}
                           placeholder="0,00" className="w-full pl-12 pr-4 py-4 rounded-2xl border border-white/10 bg-white/5 text-emerald-500 font-bold" />
                      </div>
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-5">
                   <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-[rgb(var(--muted-foreground))]">Início</label>
                      <input required type="time" value={formData.start_time} onChange={e => setFormData(p => ({ ...p, start_time: e.target.value }))}
                        className="w-full px-5 py-4 rounded-2xl border border-white/10 bg-white/5" />
                   </div>
                   <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-[rgb(var(--muted-foreground))]">Término</label>
                      <input required type="time" value={formData.end_time} onChange={e => setFormData(p => ({ ...p, end_time: e.target.value }))}
                        className="w-full px-5 py-4 rounded-2xl border border-white/10 bg-white/5" />
                   </div>
                </div>

                <div className="flex gap-4 pt-6">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-4 rounded-2xl border border-white/10 font-bold uppercase text-xs tracking-widest hover:bg-white/5 transition-all">Cancelar</button>
                  <button type="submit" disabled={addAppointment.isPending} className="flex-[2] py-4 rounded-2xl text-white font-black uppercase tracking-[0.2em] accent-gradient hover:opacity-90 transition-all text-xs shadow-xl shadow-[var(--accent-primary)]/20">
                    {addAppointment.isPending ? 'Agendando...' : 'Confirmar Agendamento'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm.isOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDeleteConfirm({ isOpen: false, id: '', title: '' })} className="absolute inset-0 bg-black/70 backdrop-blur-md" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 30 }}
              className="relative w-full max-w-md glass-card p-10 shadow-2xl border-rose-500/30 text-center">
              
              <div className="w-20 h-20 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-rose-500/20 text-rose-500">
                <AlertTriangle className="w-10 h-10 animate-bounce" />
              </div>

              <h2 className="text-3xl font-black mb-4">Remover Evento?</h2>
              <p className="text-[rgb(var(--muted-foreground))] mb-10 leading-relaxed text-sm">
                Tem certeza que deseja desmarcar o compromisso <strong className="text-white font-bold">{deleteConfirm.title}</strong>? Esta ação removerá o evento permanentemente da sua agenda.
              </p>

              <div className="flex gap-4">
                <button type="button" onClick={() => setDeleteConfirm({ isOpen: false, id: '', title: '' })} className="flex-1 py-4 rounded-2xl border border-white/10 font-black uppercase tracking-widest text-xs hover:bg-white/5 transition-all">Cancelar</button>
                <button onClick={confirmDelete} disabled={deleteAppointment.isPending} className="flex-1 py-4 rounded-2xl bg-rose-500 text-white font-bold uppercase tracking-widest text-xs hover:bg-rose-600 transition-all shadow-xl shadow-rose-500/30">
                  {deleteAppointment.isPending ? 'Removendo...' : 'Sim, Remover'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
