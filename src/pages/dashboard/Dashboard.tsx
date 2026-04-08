import { motion } from 'framer-motion';
import {
  DollarSign, Users, CalendarDays, CheckSquare, TrendingUp, TrendingDown,
  AlertCircle, Package, FileText, CreditCard, ArrowUpRight, ArrowDownRight,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useThemeStore } from '@/store';
import { getGreeting, formatCurrency } from '@/lib/utils';
import { isFeatureAvailable } from '@/lib/planUtils';
import { LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Mock data for demonstration
const revenueData = [
  { month: 'Out', value: 45000 }, { month: 'Nov', value: 52000 },
  { month: 'Dez', value: 48000 }, { month: 'Jan', value: 61000 },
  { month: 'Fev', value: 68000 }, { month: 'Mar', value: 82500 },
];

const categoryData = [
  { name: 'Serviços', value: 45, color: '#6C63FF' },
  { name: 'Produtos', value: 30, color: '#F472B6' },
  { name: 'Assinaturas', value: 15, color: '#06B6D4' },
  { name: 'Outros', value: 10, color: '#F59E0B' },
];

const cashFlowData = [
  { month: 'Out', entrada: 22000, saida: 15000 },
  { month: 'Nov', entrada: 26000, saida: 18000 },
  { month: 'Dez', entrada: 21000, saida: 16500 },
  { month: 'Jan', entrada: 30000, saida: 19000 },
  { month: 'Fev', entrada: 33000, saida: 21000 },
  { month: 'Mar', entrada: 38000, saida: 23000 },
];

const recentTransactions = [
  { id: 1, desc: 'Pagamento - Cliente A', amount: 2500, type: 'receita', status: 'pago', date: '30/03' },
  { id: 2, desc: 'Fornecedor XYZ', amount: -1200, type: 'despesa', status: 'pago', date: '29/03' },
  { id: 3, desc: 'Consulta - Maria S.', amount: 350, type: 'receita', status: 'pendente', date: '29/03' },
  { id: 4, desc: 'Aluguel escritório', amount: -3500, type: 'despesa', status: 'pago', date: '28/03' },
  { id: 5, desc: 'Projeto Web - Empresa B', amount: 8000, type: 'receita', status: 'pago', date: '27/03' },
];

const alerts = [
  { icon: Package, text: '3 produtos com estoque crítico', color: '#EF4444', type: 'danger' },
  { icon: CheckSquare, text: '5 tarefas atrasadas', color: '#F59E0B', type: 'warning' },
  { icon: FileText, text: '2 propostas expirando em 3 dias', color: '#F97316', type: 'warning' },
  { icon: CreditCard, text: '4 pagamentos vencem esta semana', color: '#3B82F6', type: 'info' },
];

const todayAppointments = [
  { time: '09:00', title: 'Reunião com Cliente A', color: '#6C63FF' },
  { time: '11:30', title: 'Consulta - Maria Santos', color: '#F472B6' },
  { time: '14:00', title: 'Apresentação projeto', color: '#10B981' },
  { time: '16:30', title: 'Follow-up lead', color: '#F59E0B' },
];

const kpiSparkline = [4, 7, 5, 9, 6, 8, 11, 9, 12, 10, 14, 13];

export default function Dashboard() {
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const { accentPrimary, accentSecondary } = useThemeStore();
  const isAdvancedBIAvailable = isFeatureAvailable('advancedBI', profile?.plan);
  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'Usuário';

  const kpis = [
    { label: 'Receita do Mês', value: formatCurrency(124500.00), change: 12.1, trend: 'up' as const, icon: DollarSign },
    { label: 'Clientes Ativos', value: '1.240', change: 8.5, trend: 'up' as const, icon: Users },
    { label: 'Agendamentos Hoje', value: '42', change: -3.2, trend: 'down' as const, icon: CalendarDays },
    { label: 'Tarefas Pendentes', value: '12', change: -15.0, trend: 'down' as const, icon: CheckSquare },
    { label: 'Ticket Médio', value: formatCurrency(1450.00), change: 5.3, trend: 'up' as const, icon: TrendingUp },
    { label: 'Taxa de Conversão', value: '18.5%', change: 2.1, trend: 'up' as const, icon: TrendingUp },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.06 } },
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6">
      {/* Greeting */}
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold">
          {getGreeting()}, {displayName}! 👋
        </h1>
        <p className="text-[rgb(var(--muted-foreground))] text-sm mt-1">
          Aqui está o resumo do seu negócio hoje
        </p>
      </motion.div>

      {/* KPI Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((kpi, index) => (
          <motion.div
            key={kpi.label}
            variants={itemVariants}
            className="kpi-card group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${accentPrimary}15` }}>
                <kpi.icon className="w-4 h-4" style={{ color: accentPrimary }} />
              </div>
              <span className={`flex items-center gap-0.5 text-xs font-semibold ${kpi.trend === 'up' ? 'text-emerald-500' : 'text-red-500'
                }`}>
                {kpi.trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {Math.abs(kpi.change)}%
              </span>
            </div>
            <p className="text-xl font-bold mb-1">{kpi.value}</p>
            <p className="text-xs text-[rgb(var(--muted-foreground))]">{kpi.label}</p>
            {/* Mini sparkline */}
            <div className="mt-3 h-8">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={kpiSparkline.map((v, i) => ({ v: v + index * 2 + i }))}>
                  <Line type="monotone" dataKey="v" stroke={accentPrimary} strokeWidth={1.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Line Chart */}
        <motion.div variants={itemVariants} className="lg:col-span-2 glass-card p-6">
          <h3 className="font-semibold mb-4">Receita - Últimos 6 meses</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={accentPrimary} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={accentPrimary} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="month" stroke="rgb(148,163,184)" fontSize={12} />
                <YAxis stroke="rgb(148,163,184)" fontSize={12} tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip
                  contentStyle={{ backgroundColor: 'rgb(var(--card))', border: '1px solid rgb(var(--border))', borderRadius: '12px', fontSize: '12px', color: 'rgb(var(--foreground))' }} itemStyle={{ color: 'rgb(var(--foreground))' }}
                  formatter={(value: unknown) => [formatCurrency(value as number), 'Receita']}
                />
                <Area type="monotone" dataKey="value" stroke={accentPrimary} strokeWidth={2.5} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Donut Chart - Advanced BI (Locked for Free) */}
        <motion.div variants={itemVariants} className="glass-card p-6 relative overflow-hidden group">
          <h3 className="font-semibold mb-4 text-[rgb(var(--foreground))]">Receita por Categoria</h3>
          {!isAdvancedBIAvailable && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[rgb(var(--card))]/60 backdrop-blur-md p-6 text-center">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 flex items-center justify-center mb-4">
                <TrendingUp className="w-6 h-6 text-amber-500" />
              </div>
              <p className="text-sm font-bold mb-1">Módulo BI Avançado</p>
              <p className="text-[10px] text-[rgb(var(--muted-foreground))] mb-4">Disponível apenas no Plano Pro</p>
              <button 
                onClick={() => window.location.hash = '#/settings/billing'}
                className="px-4 py-1.5 rounded-lg text-xs font-bold text-white accent-gradient shadow-lg cursor-pointer"
              >
                Upgrade Agora
              </button>
            </div>
          )}
          <div className={!isAdvancedBIAvailable ? 'opacity-20 blur-[2px] pointer-events-none transition-all' : ''}>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value">
                    {categoryData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'rgb(var(--card))', border: '1px solid rgb(var(--border))', borderRadius: '12px', fontSize: '12px', color: 'rgb(var(--foreground))' }} itemStyle={{ color: 'rgb(var(--foreground))' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {categoryData.map(cat => (
                <div key={cat.name} className="flex items-center gap-2 text-xs">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                  <span className="text-[rgb(var(--muted-foreground))]">{cat.name}</span>
                  <span className="font-semibold ml-auto">{cat.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Cash Flow + Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart - Advanced BI (Locked for Free) */}
        <motion.div variants={itemVariants} className="glass-card p-6 relative overflow-hidden group">
          <h3 className="font-semibold mb-4 text-[rgb(var(--foreground))]">Entradas x Saídas</h3>
          {!isAdvancedBIAvailable && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[rgb(var(--card))]/60 backdrop-blur-md p-6 text-center">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 flex items-center justify-center mb-4">
                <DollarSign className="w-6 h-6 text-amber-500" />
              </div>
              <p className="text-sm font-bold mb-1">Fluxo de Caixa Detalhado</p>
              <p className="text-[10px] text-[rgb(var(--muted-foreground))] mb-4">Disponível apenas no Plano Pro</p>
              <button 
                onClick={() => window.location.hash = '#/settings/billing'}
                className="px-4 py-1.5 rounded-lg text-xs font-bold text-white accent-gradient shadow-lg cursor-pointer"
              >
                Liberar Agora
              </button>
            </div>
          )}
          <div className={!isAdvancedBIAvailable ? 'opacity-20 blur-[2px] pointer-events-none transition-all' : ''}>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cashFlowData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                  <XAxis dataKey="month" stroke="rgb(148,163,184)" fontSize={12} />
                  <YAxis stroke="rgb(148,163,184)" fontSize={12} tickFormatter={(v) => `${v / 1000}k`} />
                  <Tooltip contentStyle={{ backgroundColor: 'rgb(var(--card))', border: '1px solid rgb(var(--border))', borderRadius: '12px', fontSize: '12px', color: 'rgb(var(--foreground))' }} itemStyle={{ color: 'rgb(var(--foreground))' }} />
                  <Bar dataKey="entrada" fill={accentPrimary} radius={[4, 4, 0, 0]} name="Entradas" />
                  <Bar dataKey="saida" fill="#EF4444" radius={[4, 4, 0, 0]} name="Saídas" opacity={0.7} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>

        {/* Transactions Table */}
        <motion.div variants={itemVariants} className="glass-card p-6">
          <h3 className="font-semibold mb-4">Últimas Transações</h3>
          <div className="space-y-3">
            {recentTransactions.map(tx => (
              <div key={tx.id} className="flex items-center justify-between py-2 border-b border-[rgb(var(--border))]/50 last:border-0">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${tx.type === 'receita' ? 'bg-emerald-500/10' : 'bg-red-500/10'
                    }`}>
                    {tx.type === 'receita'
                      ? <ArrowUpRight className="w-4 h-4 text-emerald-500" />
                      : <ArrowDownRight className="w-4 h-4 text-red-500" />
                    }
                  </div>
                  <div>
                    <p className="text-sm font-medium">{tx.desc}</p>
                    <p className="text-xs text-[rgb(var(--muted-foreground))]">{tx.date}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-semibold ${tx.amount > 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                    {tx.amount > 0 ? '+' : ''}{formatCurrency(tx.amount)}
                  </p>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${tx.status === 'pago' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'
                    }`}>
                    {tx.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Alerts + Today's Agenda */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Alerts */}
        <motion.div variants={itemVariants} className="glass-card p-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" style={{ color: accentPrimary }} />
            Alertas Inteligentes
          </h3>
          <div className="space-y-3">
            {alerts.map((alert, i) => (
              <motion.div key={i} initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1 * i }}
                className="flex items-center gap-3 p-3 rounded-xl border border-[rgb(var(--border))]/50 hover:bg-[rgb(var(--muted))]/50 transition-colors cursor-pointer">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${alert.color}15` }}>
                  <alert.icon className="w-4 h-4" style={{ color: alert.color }} />
                </div>
                <span className="text-sm">{alert.text}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Today's Agenda */}
        <motion.div variants={itemVariants} className="glass-card p-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <CalendarDays className="w-4 h-4" style={{ color: accentPrimary }} />
            Agenda de Hoje
          </h3>
          <div className="space-y-3">
            {todayAppointments.map((apt, i) => (
              <motion.div key={i} initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1 * i }}
                className="flex items-center gap-3 p-3 rounded-xl border border-[rgb(var(--border))]/50 hover:bg-[rgb(var(--muted))]/50 transition-colors cursor-pointer">
                <div className="w-1 h-10 rounded-full" style={{ backgroundColor: apt.color }} />
                <div>
                  <p className="text-sm font-medium">{apt.title}</p>
                  <p className="text-xs text-[rgb(var(--muted-foreground))]">{apt.time}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
