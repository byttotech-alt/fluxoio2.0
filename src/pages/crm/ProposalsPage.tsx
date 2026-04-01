import { motion } from 'framer-motion';
import { Plus, Eye, Send, Check, Clock, FileText, Download } from 'lucide-react';
import { useThemeStore } from '@/store';
import { formatCurrency } from '@/lib/utils';

const proposals = [
  { id: '1', title: 'Projeto Website Corporativo', client: 'Tech Solutions', total: 25000, status: 'sent', validUntil: '2026-04-15', viewedAt: '2026-03-28', signedAt: null },
  { id: '2', title: 'Consultoria Marketing Digital', client: 'Corp Brasil', total: 12000, status: 'draft', validUntil: '2026-04-20', viewedAt: null, signedAt: null },
  { id: '3', title: 'App Mobile E-commerce', client: 'Mega Store', total: 45000, status: 'viewed', validUntil: '2026-04-10', viewedAt: '2026-03-29', signedAt: null },
  { id: '4', title: 'Redesign de Marca', client: 'Design Co', total: 8500, status: 'signed', validUntil: '2026-04-01', viewedAt: '2026-03-25', signedAt: '2026-03-27' },
  { id: '5', title: 'Sistema ERP Personalizado', client: 'StartUp IO', total: 68000, status: 'expired', validUntil: '2026-03-20', viewedAt: '2026-03-15', signedAt: null },
];

const statusConfig: Record<string, { label: string; color: string; icon: typeof Clock }> = {
  draft: { label: 'Rascunho', color: '#94A3B8', icon: FileText },
  sent: { label: 'Enviada', color: '#3B82F6', icon: Send },
  viewed: { label: 'Visualizada', color: '#F59E0B', icon: Eye },
  signed: { label: 'Assinada', color: '#10B981', icon: Check },
  expired: { label: 'Expirada', color: '#EF4444', icon: Clock },
};

export default function ProposalsPage() {
  const { accentPrimary } = useThemeStore();
  const totalValue = proposals.reduce((a, p) => a + p.total, 0);
  const signedValue = proposals.filter(p => p.status === 'signed').reduce((a, p) => a + p.total, 0);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Propostas</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">
            {proposals.length} propostas • {formatCurrency(totalValue)} em pipeline
          </p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Nova Proposta
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="kpi-card"><p className="text-xl font-bold">{proposals.length}</p><p className="text-xs text-[rgb(var(--muted-foreground))]">Total Propostas</p></div>
        <div className="kpi-card"><p className="text-xl font-bold">{formatCurrency(totalValue)}</p><p className="text-xs text-[rgb(var(--muted-foreground))]">Valor Total</p></div>
        <div className="kpi-card"><p className="text-xl font-bold text-emerald-500">{formatCurrency(signedValue)}</p><p className="text-xs text-[rgb(var(--muted-foreground))]">Valor Assinado</p></div>
        <div className="kpi-card"><p className="text-xl font-bold">{((proposals.filter(p => p.status === 'signed').length / proposals.length) * 100).toFixed(0)}%</p><p className="text-xs text-[rgb(var(--muted-foreground))]">Taxa Conversão</p></div>
      </div>

      {/* Proposals Table */}
      <div className="glass-card p-6">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[rgb(var(--border))]">
              <th className="text-left py-3 px-2 font-medium text-[rgb(var(--muted-foreground))]">Proposta</th>
              <th className="text-left py-3 px-2 font-medium text-[rgb(var(--muted-foreground))]">Cliente</th>
              <th className="text-right py-3 px-2 font-medium text-[rgb(var(--muted-foreground))]">Valor</th>
              <th className="text-center py-3 px-2 font-medium text-[rgb(var(--muted-foreground))]">Status</th>
              <th className="text-center py-3 px-2 font-medium text-[rgb(var(--muted-foreground))]">Validade</th>
              <th className="text-center py-3 px-2 font-medium text-[rgb(var(--muted-foreground))]">Ações</th>
            </tr>
          </thead>
          <tbody>
            {proposals.map(p => {
              const status = statusConfig[p.status];
              const StatusIcon = status.icon;
              return (
                <tr key={p.id} className="border-b border-[rgb(var(--border))]/50 hover:bg-[rgb(var(--muted))]/50 cursor-pointer transition-colors">
                  <td className="py-3 px-2 font-medium">{p.title}</td>
                  <td className="py-3 px-2 text-[rgb(var(--muted-foreground))]">{p.client}</td>
                  <td className="py-3 px-2 text-right font-semibold">{formatCurrency(p.total)}</td>
                  <td className="py-3 px-2 text-center">
                    <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-medium"
                      style={{ backgroundColor: `${status.color}15`, color: status.color }}>
                      <StatusIcon className="w-3 h-3" /> {status.label}
                    </span>
                  </td>
                  <td className="py-3 px-2 text-center text-[rgb(var(--muted-foreground))]">{new Date(p.validUntil).toLocaleDateString('pt-BR')}</td>
                  <td className="py-3 px-2 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button className="p-1.5 rounded-lg hover:bg-[rgb(var(--muted))] transition-colors" title="Visualizar"><Eye className="w-3.5 h-3.5" /></button>
                      <button className="p-1.5 rounded-lg hover:bg-[rgb(var(--muted))] transition-colors" title="Download"><Download className="w-3.5 h-3.5" /></button>
                      <button className="p-1.5 rounded-lg hover:bg-[rgb(var(--muted))] transition-colors" title="Enviar"><Send className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
