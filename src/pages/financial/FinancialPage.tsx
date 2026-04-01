import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Filter, DollarSign, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Upload, Download, Loader2 } from 'lucide-react';
import { useThemeStore } from '@/store';
import { formatCurrency } from '@/lib/utils';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const cashFlowData = [
  { day: '01', saldo: 15000 }, { day: '05', saldo: 22000 }, { day: '10', saldo: 18500 },
  { day: '15', saldo: 28000 }, { day: '20', saldo: 25000 }, { day: '25', saldo: 33000 }, { day: '30', saldo: 38000 },
];

const transactions = [
  { id: '1', desc: 'Venda - Projeto Web', type: 'receita', category: 'Serviços', amount: 8500, date: '2026-03-30', status: 'pago', method: 'PIX' },
  { id: '2', desc: 'Aluguel escritório', type: 'despesa', category: 'Fixos', amount: 3500, date: '2026-03-28', status: 'pago', method: 'Boleto' },
  { id: '3', desc: 'Consultoria mensal', type: 'receita', category: 'Serviços', amount: 12000, date: '2026-03-27', status: 'pendente', method: 'Transferência' },
  { id: '4', desc: 'Internet + Telefone', type: 'despesa', category: 'Fixos', amount: 450, date: '2026-03-26', status: 'pago', method: 'Débito' },
  { id: '5', desc: 'Material de escritório', type: 'despesa', category: 'Variáveis', amount: 280, date: '2026-03-25', status: 'pago', method: 'Crédito' },
  { id: '6', desc: 'Venda produto X', type: 'receita', category: 'Produtos', amount: 1850, date: '2026-03-24', status: 'pago', method: 'PIX' },
  { id: '7', desc: 'Freelancer design', type: 'despesa', category: 'Serviços', amount: 2200, date: '2026-03-23', status: 'pendente', method: 'Transferência' },
  { id: '8', desc: 'Manutenção veículo', type: 'despesa', category: 'Variáveis', amount: 950, date: '2026-03-22', status: 'pago', method: 'Crédito' },
];

export default function FinancialPage() {
  const { accentPrimary } = useThemeStore();
  const [showModal, setShowModal] = useState(false);
  const [filterType, setFilterType] = useState<'todos' | 'receita' | 'despesa'>('todos');

  const filtered = filterType === 'todos' ? transactions : transactions.filter(t => t.type === filterType);
  const totalReceita = transactions.filter(t => t.type === 'receita').reduce((a, t) => a + t.amount, 0);
  const totalDespesa = transactions.filter(t => t.type === 'despesa').reduce((a, t) => a + t.amount, 0);
  const saldo = totalReceita - totalDespesa;
  const margem = totalReceita > 0 ? ((saldo / totalReceita) * 100) : 0;

  const cards = [
    { label: 'Saldo', value: formatCurrency(saldo), icon: DollarSign, color: accentPrimary },
    { label: 'Receitas', value: formatCurrency(totalReceita), icon: TrendingUp, color: '#10B981' },
    { label: 'Despesas', value: formatCurrency(totalDespesa), icon: TrendingDown, color: '#EF4444' },
    { label: 'Lucro Líquido', value: formatCurrency(saldo), icon: ArrowUpRight, color: '#06B6D4' },
    { label: 'Margem %', value: `${margem.toFixed(1)}%`, icon: TrendingUp, color: '#A855F7' },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Financeiro</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Controle receitas, despesas e fluxo de caixa</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[rgb(var(--border))] text-sm hover:bg-[rgb(var(--muted))] transition-colors">
            <Download className="w-4 h-4" /> Exportar
          </button>
          <button onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
            <Plus className="w-4 h-4" /> Novo Lançamento
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {cards.map((card) => (
          <div key={card.label} className="kpi-card">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-3" style={{ backgroundColor: `${card.color}15` }}>
              <card.icon className="w-4 h-4" style={{ color: card.color }} />
            </div>
            <p className="text-lg font-bold">{card.value}</p>
            <p className="text-xs text-[rgb(var(--muted-foreground))]">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Cash Flow Chart */}
      <div className="glass-card p-6">
        <h3 className="font-semibold mb-4">Fluxo de Caixa</h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={cashFlowData}>
              <defs>
                <linearGradient id="saldoGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={accentPrimary} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={accentPrimary} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
              <XAxis dataKey="day" stroke="rgb(148,163,184)" fontSize={12} />
              <YAxis stroke="rgb(148,163,184)" fontSize={12} tickFormatter={(v) => `${v / 1000}k`} />
              <Tooltip contentStyle={{ backgroundColor: 'rgb(var(--card))', border: '1px solid rgb(var(--border))', borderRadius: '12px', color: 'rgb(var(--foreground))' }} itemStyle={{ color: 'rgb(var(--foreground))' }} />
              <Area type="monotone" dataKey="saldo" stroke={accentPrimary} fill="url(#saldoGrad)" strokeWidth={2} name="Saldo" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Transactions */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Transações</h3>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
              <input placeholder="Buscar..." className="pl-9 pr-4 py-2 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm w-48 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
            </div>
            <div className="flex gap-1">
              {(['todos', 'receita', 'despesa'] as const).map(type => (
                <button key={type} onClick={() => setFilterType(type)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filterType === type ? 'text-white' : 'text-[rgb(var(--muted-foreground))] hover:bg-[rgb(var(--muted))]'}`}
                  style={filterType === type ? { background: accentPrimary } : {}}>
                  {type === 'todos' ? 'Todos' : type === 'receita' ? 'Receitas' : 'Despesas'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[rgb(var(--border))]">
                <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Descrição</th>
                <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Categoria</th>
                <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Data</th>
                <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Método</th>
                <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Status</th>
                <th className="text-right py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Valor</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(tx => (
                <tr key={tx.id} className="border-b border-[rgb(var(--border))]/50 hover:bg-[rgb(var(--muted))]/50 transition-colors cursor-pointer">
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${tx.type === 'receita' ? 'bg-emerald-500/10' : 'bg-red-500/10'}`}>
                        {tx.type === 'receita' ? <ArrowUpRight className="w-3.5 h-3.5 text-emerald-500" /> : <ArrowDownRight className="w-3.5 h-3.5 text-red-500" />}
                      </div>
                      <span className="font-medium">{tx.desc}</span>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-[rgb(var(--muted-foreground))]">{tx.category}</td>
                  <td className="py-3 px-2 text-[rgb(var(--muted-foreground))]">{new Date(tx.date).toLocaleDateString('pt-BR')}</td>
                  <td className="py-3 px-2 text-[rgb(var(--muted-foreground))]">{tx.method}</td>
                  <td className="py-3 px-2">
                    <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                      tx.status === 'pago' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'
                    }`}>{tx.status}</span>
                  </td>
                  <td className={`py-3 px-2 text-right font-semibold ${tx.type === 'receita' ? 'text-emerald-500' : 'text-red-500'}`}>
                    {tx.type === 'receita' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Transaction Modal */}
      <AnimatePresence>
        {showModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-[rgb(var(--card))] border border-[rgb(var(--border))] rounded-2xl shadow-2xl z-50 p-6">
              <h3 className="text-lg font-bold mb-4">Novo Lançamento</h3>
              <div className="space-y-4">
                <div className="flex gap-2">
                  <button className="flex-1 py-2.5 rounded-xl text-sm font-medium border border-emerald-500 text-emerald-500 hover:bg-emerald-500/10 transition-colors">Receita</button>
                  <button className="flex-1 py-2.5 rounded-xl text-sm font-medium border border-red-500 text-red-500 hover:bg-red-500/10 transition-colors">Despesa</button>
                </div>
                <input placeholder="Descrição" className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                <div className="grid grid-cols-2 gap-3">
                  <input placeholder="Valor (R$)" type="number" className="px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                  <input type="date" className="px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
                </div>
                <select className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]">
                  <option>Categoria</option><option>Serviços</option><option>Produtos</option><option>Fixos</option><option>Variáveis</option>
                </select>
                <select className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]">
                  <option>Método de pagamento</option><option>PIX</option><option>Boleto</option><option>Crédito</option><option>Débito</option><option>Transferência</option>
                </select>
                <div className="border-2 border-dashed border-[rgb(var(--border))] rounded-xl p-4 text-center cursor-pointer hover:border-[var(--accent-primary)] transition-colors">
                  <Upload className="w-5 h-5 mx-auto mb-1 text-[rgb(var(--muted-foreground))]" />
                  <p className="text-xs text-[rgb(var(--muted-foreground))]">Anexar comprovante</p>
                </div>
                <div className="flex gap-2 pt-2">
                  <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl text-sm font-medium border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))] transition-colors">Cancelar</button>
                  <button className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white accent-gradient hover:opacity-90 transition-opacity">Salvar</button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
