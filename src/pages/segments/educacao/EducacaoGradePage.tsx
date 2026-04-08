import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, Save, BookOpen, Clock, Layers, ChevronRight, ChevronLeft } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useSegmentData } from '@/hooks/useSegmentData';
import { toast } from 'sonner';

type GradeSlot = {
  day: string;
  period: string;
  subject: string;
  teacher: string;
};

type GradeHoraria = {
  className: string;
  slots: GradeSlot[];
};

type Turma = {
  name: string;
  shift?: string;
};

const DAYS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'];
const PERIODS = ['1º Tempo', '2º Tempo', 'Intervalo', '3º Tempo', '4º Tempo'];

export function EducacaoGradePage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const [selectedTurma, setSelectedTurma] = useState('');
  
  const { records: gradeRecords, isLoading: isLoadingGrades, addRecord, updateRecord, isAdding, isUpdating } = useSegmentData<GradeHoraria>('educacao', 'grade_horaria', profile?.id);
  const { records: turmaRecords } = useSegmentData<Turma>('educacao', 'turmas', profile?.id);

  const [currentGrade, setCurrentGrade] = useState<GradeHoraria>({
    className: '',
    slots: []
  });

  const [currentGradeId, setCurrentGradeId] = useState<string | null>(null);

  // Sync when turma is selected
  useEffect(() => {
    if (selectedTurma) {
      const found = gradeRecords.find(g => g.data.className === selectedTurma);
      if (found) {
        setCurrentGrade(found.data);
        setCurrentGradeId(found.id);
      } else {
        setCurrentGrade({ className: selectedTurma, slots: [] });
        setCurrentGradeId(null);
      }
    }
  }, [selectedTurma, gradeRecords]);

  const handleUpdateSlot = (day: string, period: string, subject: string) => {
    const newSlots = currentGrade.slots.filter(s => !(s.day === day && s.period === period));
    if (subject) {
      newSlots.push({ day, period, subject, teacher: '' });
    }
    setCurrentGrade({ ...currentGrade, slots: newSlots });
  };

  const getSlotSubject = (day: string, period: string) => {
    return currentGrade.slots.find(s => s.day === day && s.period === period)?.subject || '';
  };

  const handleSave = async () => {
    if (!selectedTurma) return toast.error('Selecione uma turma primeiro.');

    try {
      if (currentGradeId) {
        await updateRecord({ id: currentGradeId, newData: currentGrade });
        toast.success('Grade horária atualizada!');
      } else {
        await addRecord(currentGrade);
        toast.success('Grade horária salva com sucesso!');
      }
    } catch (error) {
      toast.error('Erro ao salvar grade.');
    }
  };

  const isSaving = isAdding || isUpdating;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Grade Horária</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Planejamento semanal de aulas e disciplinas</p>
        </div>
        <div className="flex items-center gap-3">
           <select 
             value={selectedTurma}
             onChange={e => setSelectedTurma(e.target.value)}
             className="px-4 py-2 rounded-xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] text-sm font-bold focus:ring-2 focus:ring-[var(--accent-primary)]"
           >
             <option value="">Selecione a Turma...</option>
             {turmaRecords.map(t => <option key={t.id} value={t.data.name}>{t.data.name}</option>)}
           </select>
           <button 
             onClick={handleSave} 
             disabled={!selectedTurma || isSaving}
             className="flex items-center gap-2 px-6 py-2 rounded-xl text-white font-bold accent-gradient hover:opacity-90 transition-all disabled:opacity-50"
           >
             {isSaving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
             Salvar Grade
           </button>
        </div>
      </div>

      {!selectedTurma ? (
        <div className="glass-card py-24 text-center">
           <div className="w-16 h-16 rounded-full bg-[rgb(var(--muted))] flex items-center justify-center mx-auto mb-4 border border-[rgb(var(--border))]">
              <CalendarDays className="w-8 h-8 text-slate-500" />
           </div>
           <h3 className="text-lg font-bold">Inicie o Planejamento</h3>
           <p className="text-slate-500 max-w-sm mx-auto mt-2">Selecione uma turma acima para carregar ou criar a grade de horários semanal.</p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden border-t-2" style={{ borderTopColor: accentPrimary }}>
           <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                 <thead>
                    <tr className="bg-[rgb(var(--muted))]/30">
                       <th className="p-4 border-b border-r border-[rgb(var(--border))] w-32 font-black text-slate-500 text-[10px] uppercase tracking-widest italic">Horários</th>
                       {DAYS.map(day => (
                         <th key={day} className="p-4 border-b border-r border-[rgb(var(--border))] font-bold text-slate-200">
                           {day}
                         </th>
                       ))}
                    </tr>
                 </thead>
                 <tbody>
                    {PERIODS.map(period => (
                      <tr key={period}>
                         <td className="p-4 border-b border-r border-[rgb(var(--border))] bg-[rgb(var(--muted))]/10">
                            <div className="flex flex-col items-center justify-center gap-1">
                               <Clock className="w-3.5 h-3.5 text-slate-500" />
                               <span className="text-[10px] font-black uppercase text-slate-400">{period}</span>
                            </div>
                         </td>
                         {DAYS.map(day => {
                           const subject = getSlotSubject(day, period);
                           const isInterval = period === 'Intervalo';
                           
                           return (
                             <td key={day} className={`p-2 border-b border-r border-[rgb(var(--border))] ${isInterval ? 'bg-amber-500/5' : ''}`}>
                                {isInterval ? (
                                   <div className="h-20 flex items-center justify-center text-[10px] font-black text-amber-500/50 uppercase tracking-[4px] rotate-[-15deg]">
                                      Recreio
                                   </div>
                                ) : (
                                   <div className="relative group min-h-[80px]">
                                      <textarea 
                                        value={subject}
                                        onChange={e => handleUpdateSlot(day, period, e.target.value)}
                                        className="w-full h-full min-h-[80px] bg-transparent border-none focus:ring-1 focus:ring-[var(--accent-primary)] rounded-lg text-xs p-2 text-slate-100 placeholder:text-slate-700 resize-none transition-all"
                                        placeholder="Disciplina..."
                                      />
                                      {subject && (
                                         <div className="absolute bottom-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <BookOpen className="w-3 h-3 text-[var(--accent-primary)]" />
                                         </div>
                                      )}
                                   </div>
                                )}
                             </td>
                           );
                         })}
                      </tr>
                    ))}
                 </tbody>
              </table>
           </div>
           <div className="p-4 bg-[rgb(var(--muted))]/20 flex items-center gap-4 text-[10px] font-bold text-slate-500 italic uppercase">
              <span className="flex items-center gap-1.5"><Layers className="w-3 h-3" /> Turno Selecionado: {turmaRecords.find(t=>t.data.name===selectedTurma)?.data.shift}</span>
              <span className="flex items-center gap-1.5"><Save className="w-3 h-3" /> As alterações são salvas ao clicar em "Salvar Grade"</span>
           </div>
        </div>
      )}
    </motion.div>
  );
}
