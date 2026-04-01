import { motion } from 'framer-motion';
import { Plus, Target, TrendingUp, Check, Clock } from 'lucide-react';
import { useThemeStore } from '@/store';

const goals = [
  { id: '1', title: 'Receita Trimestral', target: 100000, current: 72400, unit: 'R$', deadline: '2026-06-30', status: 'active',
    keyResults: [{ text: 'Fechar 20 novos contratos', done: true }, { text: 'Aumentar ticket médio em 15%', done: false }, { text: 'Lançar 3 novos serviços', done: true }] },
  { id: '2', title: 'Novos Clientes', target: 50, current: 34, unit: 'clientes', deadline: '2026-06-30', status: 'active',
    keyResults: [{ text: 'Campanha Google Ads', done: true }, { text: 'Programa de referral', done: false }] },
  { id: '3', title: 'Satisfação do Cliente', target: 95, current: 91, unit: '%', deadline: '2026-12-31', status: 'active',
    keyResults: [{ text: 'NPS acima de 70', done: true }, { text: 'Tempo resposta < 2h', done: true }, { text: 'Treinamento contínuo', done: false }] },
  { id: '4', title: 'Reduzir Churm', target: 5, current: 7, unit: '%', deadline: '2026-12-31', status: 'at_risk',
    keyResults: [{ text: 'Onboarding melhorado', done: false }, { text: 'Check-in mensal', done: true }] },
];

export default function GoalsPage() {
  const { accentPrimary, accentSecondary } = useThemeStore();

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Metas & OKRs</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Acompanhe o progresso das suas metas</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Nova Meta
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {goals.map(goal => {
          const progress = Math.min((goal.current / goal.target) * 100, 100);
          const completedKR = goal.keyResults.filter(kr => kr.done).length;
          return (
            <motion.div key={goal.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="glass-card p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-lg">{goal.title}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <Clock className="w-3 h-3 text-[rgb(var(--muted-foreground))]" />
                    <span className="text-xs text-[rgb(var(--muted-foreground))]">
                      Até {new Date(goal.deadline).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                </div>
                {/* Circular Progress */}
                <div className="relative w-16 h-16">
                  <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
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
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-bold">
                    {progress.toFixed(0)}%
                  </span>
                </div>
              </div>

              <div className="flex items-baseline gap-1 mb-4">
                <span className="text-2xl font-bold">{goal.unit === 'R$' ? `R$ ${(goal.current / 1000).toFixed(1)}k` : goal.current}</span>
                <span className="text-sm text-[rgb(var(--muted-foreground))]">/ {goal.unit === 'R$' ? `R$ ${(goal.target / 1000).toFixed(0)}k` : goal.target} {goal.unit !== 'R$' ? goal.unit : ''}</span>
              </div>

              {/* Key Results */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[rgb(var(--muted-foreground))] uppercase tracking-wider">
                  Key Results ({completedKR}/{goal.keyResults.length})
                </p>
                {goal.keyResults.map((kr, i) => (
                  <div key={i} className={`flex items-center gap-2 text-sm ${kr.done ? 'line-through text-[rgb(var(--muted-foreground))]' : ''}`}>
                    <div className={`w-4 h-4 rounded flex items-center justify-center ${kr.done ? 'bg-emerald-500' : 'border border-[rgb(var(--border))]'}`}>
                      {kr.done && <Check className="w-2.5 h-2.5 text-white" />}
                    </div>
                    {kr.text}
                  </div>
                ))}
              </div>

              {goal.status === 'at_risk' && (
                <div className="mt-3 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-medium">
                  ⚠️ Meta em risco — ação necessária
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
