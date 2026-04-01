import { motion } from 'framer-motion';
import { Plus, UserCheck, MoreHorizontal, CheckSquare, MessageSquare, BookOpen } from 'lucide-react';
import { useThemeStore } from '@/store';
import { getInitials, generateAvatarColor } from '@/lib/utils';

const members = [
  { id: '1', name: 'Ana Paula', role: 'Admin', email: 'ana@fluxio.com', status: 'online', tasks: 8, completed: 5 },
  { id: '2', name: 'Pedro Henrique', role: 'Gerente', email: 'pedro@fluxio.com', status: 'online', tasks: 12, completed: 9 },
  { id: '3', name: 'Lucas Martins', role: 'Operacional', email: 'lucas@fluxio.com', status: 'offline', tasks: 6, completed: 4 },
  { id: '4', name: 'Camila Rocha', role: 'Operacional', email: 'camila@fluxio.com', status: 'online', tasks: 10, completed: 7 },
  { id: '5', name: 'Rafael Silva', role: 'Visualizador', email: 'rafael@fluxio.com', status: 'away', tasks: 3, completed: 2 },
];

const taskBoard = {
  todo: [
    { id: 't1', title: 'Preparar relatório mensal', assignee: 'Ana Paula', priority: 'high', due: '2026-04-01' },
    { id: 't2', title: 'Atualizar catálogo de produtos', assignee: 'Lucas', priority: 'medium', due: '2026-04-03' },
  ],
  inProgress: [
    { id: 't3', title: 'Campanha marketing Q2', assignee: 'Pedro', priority: 'high', due: '2026-04-05' },
    { id: 't4', title: 'Integração WhatsApp API', assignee: 'Camila', priority: 'low', due: '2026-04-10' },
  ],
  done: [
    { id: 't5', title: 'Onboarding novo cliente', assignee: 'Ana Paula', priority: 'medium', due: '2026-03-28' },
    { id: 't6', title: 'Revisão contratos', assignee: 'Pedro', priority: 'high', due: '2026-03-25' },
  ],
};

const priorityColors: Record<string, string> = { high: '#EF4444', medium: '#F59E0B', low: '#10B981' };
const statusColors: Record<string, string> = { online: '#10B981', offline: '#94A3B8', away: '#F59E0B' };

export default function TeamPage() {
  const { accentPrimary } = useThemeStore();

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Equipe</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">{members.length} membros • {members.filter(m => m.status === 'online').length} online</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Convidar Membro
        </button>
      </div>

      {/* Members Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {members.map(member => (
          <motion.div key={member.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="glass-card p-4 text-center">
            <div className="relative inline-block mb-3">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-bold text-lg mx-auto"
                style={{ backgroundColor: generateAvatarColor(member.name) }}>
                {getInitials(member.name)}
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 border-[rgb(var(--card))]"
                style={{ backgroundColor: statusColors[member.status] }} />
            </div>
            <h3 className="font-semibold text-sm">{member.name}</h3>
            <p className="text-xs text-[rgb(var(--muted-foreground))] mb-2">{member.role}</p>
            <span className="text-[10px] px-2 py-0.5 rounded-full font-medium"
              style={{ backgroundColor: `${accentPrimary}15`, color: accentPrimary }}>{member.role}</span>
            <div className="mt-3 pt-3 border-t border-[rgb(var(--border))]/50 flex items-center justify-center gap-4 text-xs">
              <span><strong>{member.completed}</strong>/{member.tasks} tarefas</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Task Board */}
      <h2 className="text-lg font-bold flex items-center gap-2 mt-8">
        <CheckSquare className="w-5 h-5" style={{ color: accentPrimary }} />
        Tarefas da Equipe
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {([['A Fazer', 'todo'], ['Em Progresso', 'inProgress'], ['Concluído', 'done']] as const).map(([label, key]) => (
          <div key={key}>
            <div className="flex items-center gap-2 mb-3 px-1">
              <div className={`w-2.5 h-2.5 rounded-full ${key === 'todo' ? 'bg-blue-500' : key === 'inProgress' ? 'bg-amber-500' : 'bg-emerald-500'}`} />
              <h3 className="font-semibold text-sm">{label}</h3>
              <span className="text-xs px-1.5 py-0.5 rounded-full bg-[rgb(var(--muted))]">{taskBoard[key].length}</span>
            </div>
            <div className="space-y-2">
              {taskBoard[key].map(task => (
                <div key={task.id} className="glass-card p-3">
                  <div className="flex items-start justify-between mb-2">
                    <p className="text-sm font-medium flex-1">{task.title}</p>
                    <div className="w-2 h-2 rounded-full mt-1.5 ml-2" style={{ backgroundColor: priorityColors[task.priority] }} />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 rounded-full text-[8px] font-bold flex items-center justify-center text-white"
                        style={{ backgroundColor: generateAvatarColor(task.assignee) }}>
                        {task.assignee[0]}
                      </div>
                      <span className="text-[10px] text-[rgb(var(--muted-foreground))]">{task.assignee}</span>
                    </div>
                    <span className="text-[10px] text-[rgb(var(--muted-foreground))]">{new Date(task.due).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
