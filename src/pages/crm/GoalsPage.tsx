import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Target, Check, Clock, X, Trash2, Calendar, TrendingUp, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useGoals } from '@/hooks/useGoals';
import { useThemeStore } from '@/store';
import { formatCurrency } from '@/lib/utils';

export default function GoalsPage() {
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const { goals, isLoading, addGoal, deleteGoal } = useGoals(profile?.id);
  const { accentPrimary } = useThemeStore();

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; id: string; name: string }>({ 
    isOpen: false, id: '', name: '' 
  });
  const [formData, setFormData] = useState({
    title: '',
    target_value: '',
    unit: 'R$',
    deadline: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addGoal.mutate({
      title: formData.title,
      target_value: Number(formData.target_value),
      unit: formData.unit,
      deadline: formData.deadline,
      key_results: []
    }, {
      onSuccess: () => {
        setIsModalOpen(false);
        setFormData({ title: '', target_value: '', unit: 'R$', deadline: '' });
      }
    });
  };

  const confirmDelete = () => {
    if (deleteConfirm.id) {
      deleteGoal.mutate(deleteConfirm.id, {
        onSuccess: () => {
          setDeleteConfirm({ isOpen: false, id: '', name: '' });
        }
      });
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Metas & OKRs</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Acompanhe o progresso das suas metas</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" /> Nova Meta
        </button>
      </div>

      {isLoading && (
        <div className="py-20 text-center">
          <div className="w-8 h-8 border-4 border-[rgb(var(--border))] border-t-[var(--accent-primary)] rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Carregando metas...</p>
        </div>
      )}

      {!isLoading && goals.length === 0 && (
        <div className="py-20 text-center glass-card">
          <Target className="w-12 h-12 text-[rgb(var(--muted-foreground))] mx-auto mb-4 opacity-20" />
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Nenhuma meta cadastrada ainda.</p>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="mt-4 text-sm font-semibold hover:underline"
            style={{ color: accentPrimary }}
          >
            Criar minha primeira meta
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {goals.map((goal: any) => {
          const progress = Math.min((goal.current_value / goal.target_value) * 100, 100);
          const keyResults = (goal.key_results as any[]) || [];
          const completedKR = keyResults.filter(kr => kr.done).length;
          
          return (
            <motion.div key={goal.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="glass-card p-6 group relative">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-lg truncate pr-4">{goal.title}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <Clock className="w-3 h-3 text-[rgb(var(--muted-foreground))]" />
                    <span className="text-xs text-[rgb(var(--muted-foreground))]">
                      Até {goal.deadline ? new Date(goal.deadline).toLocaleDateString('pt-BR') : 'Sem prazo'}
                    </span>
                  </div>
                </div>
                
                <div className="flex flex-col items-end gap-3 shrink-0">
                  <button 
                    onClick={() => setDeleteConfirm({ isOpen: true, id: goal.id, name: goal.title })}
                    className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg transition-all"
                    title="Excluir Meta"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="relative w-14 h-14">
                    <svg className="w-14 h-14 -rotate-90" viewBox="0 0 36 36">
                      <path d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none" stroke="rgb(var(--muted))" strokeWidth="2.5" />
                      <motion.path
                        d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none" stroke={goal.status === 'at_risk' ? '#EF4444' : accentPrimary} strokeWidth="2.5"
                        initial={{ strokeDasharray: '0, 100' }}
                        animate={{ strokeDasharray: `${progress}, 100` }}
                        transition={{ duration: 1, delay: 0.3 }}
                        strokeLinecap="round" />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold">
                      {progress.toFixed(0)}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-baseline gap-1 mb-4">
                <span className="text-2xl font-bold">
                  {goal.unit === 'R$' ? formatCurrency(goal.current_value) : goal.current_value}
                </span>
                <span className="text-sm text-[rgb(var(--muted-foreground))]">
                  / {goal.unit === 'R$' ? formatCurrency(goal.target_value) : goal.target_value} {goal.unit !== 'R$' ? goal.unit : ''}
                </span>
              </div>

              {/* Key Results */}
              {keyResults.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[rgb(var(--muted-foreground))] uppercase tracking-wider">
                    Key Results ({completedKR}/{keyResults.length})
                  </p>
                  {keyResults.map((kr, i) => (
                    <div key={i} className={`flex items-center gap-2 text-sm ${kr.done ? 'line-through text-[rgb(var(--muted-foreground))]' : ''}`}>
                      <div className={`w-4 h-4 rounded flex items-center justify-center ${kr.done ? 'bg-emerald-500' : 'border border-[rgb(var(--border))]'}`}>
                        {kr.done && <Check className="w-2.5 h-2.5 text-white" />}
                      </div>
                      {kr.text}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Add Goal Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg glass-card p-8 shadow-2xl border-white/20"
            >
              <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full transition-colors"><X className="w-5 h-5" /></button>
              
              <div className="mb-8">
                <h2 className="text-2xl font-bold mb-2">Nova Meta</h2>
                <p className="text-[rgb(var(--muted-foreground))]">Defina um objetivo claro para o seu negócio.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center gap-2"><Target className="w-4 h-4 opacity-50" /> Título da Meta</label>
                  <input required value={formData.title} onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))} placeholder="Ex: Faturamento Mensal" className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold flex items-center gap-2"><TrendingUp className="w-4 h-4 opacity-50" /> Alvo (Valor)</label>
                    <input required type="number" value={formData.target_value} onChange={e => setFormData(prev => ({ ...prev, target_value: e.target.value }))} placeholder="0.00" className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold flex items-center gap-2">Unidade</label>
                    <select 
                      value={formData.unit} 
                      onChange={e => setFormData(prev => ({ ...prev, unit: e.target.value }))} 
                      className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all cursor-pointer"
                    >
                      <option value="R$" className="bg-[rgb(var(--card))] text-white">R$ (Real)</option>
                      <option value="clientes" className="bg-[rgb(var(--card))] text-white">Clientes</option>
                      <option value="%" className="bg-[rgb(var(--card))] text-white">% (Percentual)</option>
                      <option value="vendas" className="bg-[rgb(var(--card))] text-white">Vendas</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center gap-2"><Calendar className="w-4 h-4 opacity-50" /> Prazo Final</label>
                  <input required type="date" value={formData.deadline} onChange={e => setFormData(prev => ({ ...prev, deadline: e.target.value }))} className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all" />
                </div>

                <div className="pt-4 flex gap-3">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 rounded-xl border border-white/10 font-semibold hover:bg-white/5 transition-colors">Cancelar</button>
                  <button type="submit" disabled={addGoal.isPending} className="flex-[2] py-3 rounded-xl text-white font-bold accent-gradient hover:opacity-90 transition-opacity">
                    {addGoal.isPending ? 'Criando...' : 'Criar Meta'}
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirm({ isOpen: false, id: '', name: '' })} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md glass-card p-8 shadow-2xl border-rose-500/20 text-center"
            >
              <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-rose-500/20 text-rose-500">
                <AlertTriangle className="w-8 h-8" />
              </div>

              <h2 className="text-2xl font-bold mb-3">Excluir Meta?</h2>
              <p className="text-[rgb(var(--muted-foreground))] mb-8">
                Tem certeza que deseja remover <strong className="text-white">{deleteConfirm.name}</strong>? 
                Esta ação não poderá ser desfeita.
              </p>

              <div className="flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setDeleteConfirm({ isOpen: false, id: '', name: '' })} 
                  className="flex-1 py-3 rounded-xl border border-white/10 font-semibold hover:bg-white/5 transition-colors text-sm"
                >
                  Cancelar
                </button>
                <button 
                  type="button" 
                  onClick={confirmDelete}
                  disabled={deleteGoal.isPending}
                  className="flex-1 py-3 rounded-xl bg-rose-500 text-white font-bold hover:bg-rose-600 transition-colors shadow-lg shadow-rose-500/20 text-sm"
                >
                  {deleteGoal.isPending ? 'Excluindo...' : 'Sim, Excluir'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
