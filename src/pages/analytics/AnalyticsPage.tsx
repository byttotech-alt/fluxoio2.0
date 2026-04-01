import { motion } from 'framer-motion';
import { BarChart3, Download, Filter, TrendingUp } from 'lucide-react';
import { useThemeStore } from '@/store';
import { formatCurrency } from '@/lib/utils';
import { BarChart, Bar, LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const peakHours = [
  { hour: '08h', value: 12 }, { hour: '09h', value: 28 }, { hour: '10h', value: 45 },
  { hour: '11h', value: 38 }, { hour: '12h', value: 15 }, { hour: '13h', value: 22 },
  { hour: '14h', value: 52 }, { hour: '15h', value: 48 }, { hour: '16h', value: 35 },
  { hour: '17h', value: 30 }, { hour: '18h', value: 18 }, { hour: '19h', value: 8 },
];

const retentionData = [
  { month: 'M1', rate: 100 }, { month: 'M2', rate: 85 }, { month: 'M3', rate: 72 },
  { month: 'M4', rate: 68 }, { month: 'M5', rate: 62 }, { month: 'M6', rate: 58 },
];

const ltvData = [
  { segment: 'VIP', value: 4800, color: '#6C63FF' },
  { segment: 'Premium', value: 2200, color: '#F472B6' },
  { segment: 'Regular', value: 950, color: '#06B6D4' },
  { segment: 'Básico', value: 350, color: '#F59E0B' },
];

const funnelData = [
  { stage: 'Visitantes', value: 1200, color: '#3B82F6' },
  { stage: 'Leads', value: 480, color: '#A855F7' },
  { stage: 'Qualificados', value: 180, color: '#F59E0B' },
  { stage: 'Propostas', value: 85, color: '#06B6D4' },
  { stage: 'Clientes', value: 42, color: '#10B981' },
];

export default function AnalyticsPage() {
  const { accentPrimary } = useThemeStore();

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">BI & Analytics</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Análises avançadas do seu negócio</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[rgb(var(--border))] text-sm hover:bg-[rgb(var(--muted))] transition-colors">
            <Filter className="w-4 h-4" /> Filtros
          </button>
          <button className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[rgb(var(--border))] text-sm hover:bg-[rgb(var(--muted))] transition-colors">
            <Download className="w-4 h-4" /> Exportar
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Peak Hours Heatmap */}
        <div className="glass-card p-6">
          <h3 className="font-semibold mb-4">Horários de Pico</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={peakHours}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="hour" fontSize={11} stroke="rgb(148,163,184)" />
                <YAxis fontSize={11} stroke="rgb(148,163,184)" />
                <Tooltip contentStyle={{ backgroundColor: 'rgb(var(--card))', border: '1px solid rgb(var(--border))', borderRadius: '12px', color: 'rgb(var(--foreground))' }} itemStyle={{ color: 'rgb(var(--foreground))' }} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} name="Atendimentos">
                  {peakHours.map((entry, i) => (
                    <Cell key={i} fill={entry.value > 40 ? '#EF4444' : entry.value > 25 ? accentPrimary : `${accentPrimary}60`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Retention Cohort */}
        <div className="glass-card p-6">
          <h3 className="font-semibold mb-4">Retenção de Clientes</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={retentionData}>
                <defs>
                  <linearGradient id="retGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={accentPrimary} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={accentPrimary} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="month" fontSize={11} stroke="rgb(148,163,184)" />
                <YAxis fontSize={11} stroke="rgb(148,163,184)" tickFormatter={v => `${v}%`} />
                <Tooltip contentStyle={{ backgroundColor: 'rgb(var(--card))', border: '1px solid rgb(var(--border))', borderRadius: '12px', color: 'rgb(var(--foreground))' }} itemStyle={{ color: 'rgb(var(--foreground))' }} />
                <Area type="monotone" dataKey="rate" stroke={accentPrimary} fill="url(#retGrad)" strokeWidth={2} name="Retenção %" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* LTV by Segment */}
        <div className="glass-card p-6">
          <h3 className="font-semibold mb-4">LTV por Segmento de Cliente</h3>
          <div className="space-y-4">
            {ltvData.map(item => (
              <div key={item.segment}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">{item.segment}</span>
                  <span className="text-sm font-bold">{formatCurrency(item.value)}</span>
                </div>
                <div className="w-full h-3 bg-[rgb(var(--muted))] rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${(item.value / 5000) * 100}%` }}
                    transition={{ duration: 1, delay: 0.3 }} className="h-full rounded-full"
                    style={{ backgroundColor: item.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Conversion Funnel */}
        <div className="glass-card p-6">
          <h3 className="font-semibold mb-4">Funil de Conversão</h3>
          <div className="space-y-3">
            {funnelData.map((stage, i) => {
              const widthPercent = (stage.value / funnelData[0].value) * 100;
              const convRate = i > 0 ? ((stage.value / funnelData[i - 1].value) * 100).toFixed(0) : '100';
              return (
                <div key={stage.stage}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">{stage.stage}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[rgb(var(--muted-foreground))]">{convRate}%</span>
                      <span className="text-sm font-bold">{stage.value}</span>
                    </div>
                  </div>
                  <motion.div initial={{ width: 0 }} animate={{ width: `${widthPercent}%` }}
                    transition={{ duration: 0.8, delay: i * 0.15 }}
                    className="h-8 rounded-lg flex items-center px-3"
                    style={{ backgroundColor: stage.color }}>
                    <span className="text-white text-xs font-semibold">{stage.stage}</span>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
