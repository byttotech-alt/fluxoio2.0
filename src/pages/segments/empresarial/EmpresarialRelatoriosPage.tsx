import { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Users, FileText, Download, Filter, Building2, Wallet } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { formatCurrency } from '@/lib/utils';
import { useSegmentData } from '@/hooks/useSegmentData';

type Activity = {
  type: string;
  description: string;
  date: string;
  user: string;
};

export function EmpresarialRelatoriosPage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  
  // Data for KPIs
  const { records: colaboradores } = useSegmentData('empresarial', 'colaboradores', profile?.id);
  const { records: contratos } = useSegmentData<any>('empresarial', 'contratos', profile?.id);
  const { records: departamentos } = useSegmentData<any>('empresarial', 'departamentos', profile?.id);

  const totalContratos = contratos.reduce((acc, c) => acc + (c.data.value || 0), 0);
  const activeColaboradores = colaboradores.filter(c => (c.data as any).status === 'ativo').length;
  const totalBudget = departamentos.reduce((acc, d) => acc + (d.data.budget || 0), 0);

  const activities: Activity[] = [
    { type: 'contrato', description: 'Novo contrato assinado: Software CRM', date: '2026-03-31 10:20', user: 'Admin' },
    { type: 'colaborador', description: 'Admissão processada: Carlos Oliveira', date: '2026-03-31 09:15', user: 'RH' },
    { type: 'departamento', description: 'Ajuste de budget: Marketing (+15%)', date: '2026-03-30 16:45', user: 'Financeiro' },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Relatórios Empresariais</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Visão consolidada de recursos, contratos e performance organizacional</p>
        </div>
        <div className="flex gap-2">
           <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[rgb(var(--muted))] border border-[rgb(var(--border))] text-xs font-bold hover:bg-[rgb(var(--border))] transition-colors">
              <Filter className="w-4 h-4" /> Filtros Avançados
           </button>
           <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-xs font-bold accent-gradient hover:opacity-90 transition-opacity">
              <Download className="w-4 h-4" /> Exportar PDF
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         <div className="glass-card p-6 bg-gradient-to-br from-blue-500/5 to-transparent">
            <div className="flex items-center justify-between mb-4">
               <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-500" />
               </div>
               <span className="text-[10px] font-black text-blue-500 uppercase">Headcount</span>
            </div>
            <p className="text-2xl font-black text-slate-100">{activeColaboradores}</p>
            <p className="text-xs text-slate-500 mt-1">Colaboradores ativos no time</p>
         </div>

         <div className="glass-card p-6 bg-gradient-to-br from-emerald-500/5 to-transparent">
            <div className="flex items-center justify-between mb-4">
               <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-emerald-500" />
               </div>
               <span className="text-[10px] font-black text-emerald-500 uppercase">Vigência</span>
            </div>
            <p className="text-2xl font-black text-slate-100">{formatCurrency(totalContratos)}</p>
            <p className="text-xs text-slate-500 mt-1">Volume total em contratos ativos</p>
         </div>

         <div className="glass-card p-6 bg-gradient-to-br from-purple-500/5 to-transparent">
            <div className="flex items-center justify-between mb-4">
               <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                  <Wallet className="w-5 h-5 text-purple-500" />
               </div>
               <span className="text-[10px] font-black text-purple-500 uppercase">Budget</span>
            </div>
            <p className="text-2xl font-black text-slate-100">{formatCurrency(totalBudget)}</p>
            <p className="text-xs text-slate-500 mt-1">Orçamento mensal distribuído</p>
         </div>

         <div className="glass-card p-6 bg-gradient-to-br from-amber-500/5 to-transparent">
            <div className="flex items-center justify-between mb-4">
               <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-amber-500" />
               </div>
               <span className="text-[10px] font-black text-amber-500 uppercase">Estrutura</span>
            </div>
            <p className="text-2xl font-black text-slate-100">{departamentos.length}</p>
            <p className="text-xs text-slate-500 mt-1">Departamentos ativos na matriz</p>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         <div className="lg:col-span-2 glass-card p-6">
            <div className="flex items-center justify-between mb-6">
               <h3 className="text-lg font-bold flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-[var(--accent-primary)]" />
                  Performance de Contratos
               </h3>
               <div className="flex gap-1">
                  {['7d', '30d', '90d'].map(t => (
                    <button key={t} className="px-2 py-1 text-[10px] font-bold rounded bg-[rgb(var(--muted))] hover:bg-[rgb(var(--border))] transition-colors">{t.toUpperCase()}</button>
                  ))}
               </div>
            </div>
            
            {/* Gráfico Placeholder */}
            <div className="h-[240px] w-full bg-[rgb(var(--muted))]/20 rounded-2xl border border-dashed border-[rgb(var(--border))] flex items-center justify-center flex-col text-slate-500">
               <BarChart3 className="w-12 h-12 mb-3 opacity-20" />
               <p className="text-xs font-bold uppercase tracking-widest italic">Análise de Fluxo Contratual</p>
               <p className="text-[10px] mt-1 font-medium italic opacity-50">Dados reais serão plotados após 30 dias de uso</p>
            </div>
         </div>

         <div className="glass-card p-6 flex flex-col bg-[rgb(var(--card))]/40">
            <h3 className="text-lg font-bold mb-6">Atividades Recentes</h3>
            <div className="flex-1 space-y-4">
               {activities.map((act, i) => (
                  <div key={i} className="flex gap-4 group">
                     <div className="relative flex flex-col items-center">
                        <div className="w-2 h-2 rounded-full bg-[var(--accent-primary)] shadow-[0_0_8px_var(--accent-primary)]" />
                        {i !== activities.length - 1 && <div className="w-[1px] flex-1 bg-[rgb(var(--border))] my-1" />}
                     </div>
                     <div className="pb-4">
                        <p className="text-xs font-bold text-slate-200 group-hover:text-[var(--accent-primary)] transition-colors">{act.description}</p>
                        <div className="mt-1 flex items-center gap-3 text-[10px] text-slate-500 font-medium">
                           <span>🕒 {act.date}</span>
                           <span>👤 {act.user}</span>
                        </div>
                     </div>
                  </div>
               ))}
            </div>
            <button className="mt-4 py-2 w-full text-center text-xs font-bold text-slate-400 hover:text-white border border-dashed border-[rgb(var(--border))] rounded-xl hover:border-slate-500 transition-all">
               Ver Log de Auditoria Completo
            </button>
         </div>
      </div>
    </motion.div>
  );
}
