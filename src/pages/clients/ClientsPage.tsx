import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Grid3X3, List, Phone, Mail, Star, CalendarDays, FileText, MessageCircle } from 'lucide-react';
import { useThemeStore } from '@/store';
import { getInitials, generateAvatarColor, formatCurrency } from '@/lib/utils';

const clients = [
  { id: '1', name: 'Maria Santos', email: 'maria@email.com', phone: '(11) 99999-1111', visits: 24, totalSpent: 4800, lastVisit: '2026-03-28', tags: ['VIP', 'Frequente'], score: 95 },
  { id: '2', name: 'João Silva', email: 'joao@email.com', phone: '(11) 99999-2222', visits: 18, totalSpent: 3200, lastVisit: '2026-03-25', tags: ['Premium'], score: 82 },
  { id: '3', name: 'Ana Oliveira', email: 'ana@email.com', phone: '(11) 99999-3333', visits: 12, totalSpent: 1950, lastVisit: '2026-03-20', tags: ['Novo'], score: 60 },
  { id: '4', name: 'Carlos Costa', email: 'carlos@email.com', phone: '(11) 99999-4444', visits: 35, totalSpent: 7800, lastVisit: '2026-03-29', tags: ['VIP', 'Aniversariante'], score: 98 },
  { id: '5', name: 'Fernanda Lima', email: 'fer@email.com', phone: '(11) 99999-5555', visits: 8, totalSpent: 1200, lastVisit: '2026-03-15', tags: [], score: 45 },
  { id: '6', name: 'Roberto Alves', email: 'rob@email.com', phone: '(11) 99999-6666', visits: 42, totalSpent: 9500, lastVisit: '2026-03-30', tags: ['VIP', 'Top'], score: 100 },
];

export default function ClientsPage() {
  const { accentPrimary } = useThemeStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const filtered = clients.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#10B981';
    if (score >= 50) return '#F59E0B';
    return '#EF4444';
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Clientes</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">{clients.length} clientes cadastrados</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Novo Cliente
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
          <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
            placeholder="Buscar clientes..." className="pl-9 pr-4 py-2 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm w-64 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
        </div>
        <div className="flex gap-1">
          <button onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-[rgb(var(--muted))]' : 'hover:bg-[rgb(var(--muted))]'}`}>
            <Grid3X3 className="w-4 h-4" />
          </button>
          <button onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-[rgb(var(--muted))]' : 'hover:bg-[rgb(var(--muted))]'}`}>
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Grid View */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(client => (
            <motion.div key={client.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="glass-card p-5 hover:shadow-lg transition-all cursor-pointer group">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold"
                    style={{ backgroundColor: generateAvatarColor(client.name) }}>
                    {getInitials(client.name)}
                  </div>
                  <div>
                    <h3 className="font-semibold">{client.name}</h3>
                    <p className="text-xs text-[rgb(var(--muted-foreground))]">{client.email}</p>
                  </div>
                </div>
                {/* Score */}
                <div className="relative w-10 h-10">
                  <svg className="w-10 h-10 -rotate-90" viewBox="0 0 36 36">
                    <path d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none" stroke="rgb(var(--muted))" strokeWidth="3" />
                    <path d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none" stroke={getScoreColor(client.score)} strokeWidth="3"
                      strokeDasharray={`${client.score}, 100`} strokeLinecap="round" />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold">{client.score}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-4 text-center">
                <div><p className="text-sm font-bold">{client.visits}</p><p className="text-[10px] text-[rgb(var(--muted-foreground))]">Visitas</p></div>
                <div><p className="text-sm font-bold">{formatCurrency(client.totalSpent)}</p><p className="text-[10px] text-[rgb(var(--muted-foreground))]">Total Gasto</p></div>
                <div><p className="text-sm font-bold">{new Date(client.lastVisit).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</p><p className="text-[10px] text-[rgb(var(--muted-foreground))]">Última</p></div>
              </div>

              {client.tags.length > 0 && (
                <div className="flex gap-1 flex-wrap mb-3">
                  {client.tags.map(tag => (
                    <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                      style={{ backgroundColor: `${accentPrimary}15`, color: accentPrimary }}>{tag}</span>
                  ))}
                </div>
              )}

              <div className="flex gap-2 pt-3 border-t border-[rgb(var(--border))]/50">
                <button className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-medium hover:bg-[rgb(var(--muted))] transition-colors">
                  <CalendarDays className="w-3 h-3" /> Agendar
                </button>
                <button className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-medium hover:bg-[rgb(var(--muted))] transition-colors">
                  <FileText className="w-3 h-3" /> Proposta
                </button>
                <button className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-medium text-emerald-500 hover:bg-emerald-500/10 transition-colors">
                  <MessageCircle className="w-3 h-3" /> WhatsApp
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <div className="glass-card p-6">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[rgb(var(--border))]">
                <th className="text-left py-3 px-2 font-medium text-[rgb(var(--muted-foreground))]">Cliente</th>
                <th className="text-left py-3 px-2 font-medium text-[rgb(var(--muted-foreground))]">Contato</th>
                <th className="text-center py-3 px-2 font-medium text-[rgb(var(--muted-foreground))]">Visitas</th>
                <th className="text-right py-3 px-2 font-medium text-[rgb(var(--muted-foreground))]">Total Gasto</th>
                <th className="text-center py-3 px-2 font-medium text-[rgb(var(--muted-foreground))]">Score</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id} className="border-b border-[rgb(var(--border))]/50 hover:bg-[rgb(var(--muted))]/50 cursor-pointer transition-colors">
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                        style={{ backgroundColor: generateAvatarColor(c.name) }}>{getInitials(c.name)}</div>
                      <span className="font-medium">{c.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-[rgb(var(--muted-foreground))]">{c.phone}</td>
                  <td className="py-3 px-2 text-center">{c.visits}</td>
                  <td className="py-3 px-2 text-right font-semibold">{formatCurrency(c.totalSpent)}</td>
                  <td className="py-3 px-2 text-center">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: `${getScoreColor(c.score)}15`, color: getScoreColor(c.score) }}>{c.score}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </motion.div>
  );
}
