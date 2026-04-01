import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Filter, MoreHorizontal, DollarSign, Phone, Mail, Building2, Flame, Snowflake } from 'lucide-react';
import { useThemeStore } from '@/store';
import { formatCurrency, getInitials, generateAvatarColor } from '@/lib/utils';

interface Lead {
  id: string; name: string; email: string; company: string; value: number;
  stage: string; source: string; temperature: 'hot' | 'warm' | 'cold'; assignedTo: string;
}

const stages = [
  { id: 'prospecting', label: 'Prospecção', color: '#3B82F6' },
  { id: 'qualification', label: 'Qualificação', color: '#F59E0B' },
  { id: 'proposal', label: 'Proposta', color: '#A855F7' },
  { id: 'negotiation', label: 'Negociação', color: '#06B6D4' },
  { id: 'won', label: 'Ganho ✅', color: '#10B981' },
  { id: 'lost', label: 'Perdido ❌', color: '#EF4444' },
];

const initialLeads: Lead[] = [
  { id: '1', name: 'João Silva', email: 'joao@empresa.com', company: 'Tech Solutions', value: 15000, stage: 'prospecting', source: 'Website', temperature: 'hot', assignedTo: 'Ana' },
  { id: '2', name: 'Maria Santos', email: 'maria@corp.com', company: 'Corp Brasil', value: 8500, stage: 'prospecting', source: 'LinkedIn', temperature: 'warm', assignedTo: 'Pedro' },
  { id: '3', name: 'Carlos Oliveira', email: 'carlos@startup.io', company: 'StartUp IO', value: 25000, stage: 'qualification', source: 'Indicação', temperature: 'hot', assignedTo: 'Ana' },
  { id: '4', name: 'Fernanda Lima', email: 'fer@mega.com', company: 'Mega Store', value: 12000, stage: 'proposal', source: 'Google Ads', temperature: 'warm', assignedTo: 'Lucas' },
  { id: '5', name: 'Roberto Costa', email: 'rob@digital.com', company: 'Digital Agency', value: 45000, stage: 'negotiation', source: 'Evento', temperature: 'hot', assignedTo: 'Ana' },
  { id: '6', name: 'Luciana Ferreira', email: 'lu@design.co', company: 'Design Co', value: 6000, stage: 'qualification', source: 'Instagram', temperature: 'cold', assignedTo: 'Pedro' },
  { id: '7', name: 'André Mendes', email: 'andre@tech.br', company: 'Tech BR', value: 18000, stage: 'won', source: 'Website', temperature: 'hot', assignedTo: 'Ana' },
  { id: '8', name: 'Patricia Souza', email: 'pat@retail.com', company: 'Retail Plus', value: 3500, stage: 'lost', source: 'Cold Email', temperature: 'cold', assignedTo: 'Lucas' },
];

export default function CRMPage() {
  const { accentPrimary } = useThemeStore();
  const [leads] = useState(initialLeads);
  const [draggedLead, setDraggedLead] = useState<string | null>(null);

  const getStageLeads = (stageId: string) => leads.filter(l => l.stage === stageId);
  const totalPipeline = leads.filter(l => !['won', 'lost'].includes(l.stage)).reduce((a, l) => a + l.value, 0);
  const conversionRate = leads.length > 0 ? ((leads.filter(l => l.stage === 'won').length / leads.length) * 100) : 0;

  const tempIcon = (temp: string) => {
    if (temp === 'hot') return <Flame className="w-3 h-3 text-red-500" />;
    if (temp === 'warm') return <Flame className="w-3 h-3 text-amber-500" />;
    return <Snowflake className="w-3 h-3 text-blue-400" />;
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Vendas & CRM</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">
            Pipeline: {formatCurrency(totalPipeline)} • Conversão: {conversionRate.toFixed(0)}%
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[rgb(var(--border))] text-sm hover:bg-[rgb(var(--muted))] transition-colors">
            <Filter className="w-4 h-4" /> Filtros
          </button>
          <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
            <Plus className="w-4 h-4" /> Novo Lead
          </button>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin">
        {stages.map(stage => {
          const stageLeads = getStageLeads(stage.id);
          const stageValue = stageLeads.reduce((a, l) => a + l.value, 0);
          return (
            <div key={stage.id} className="flex-shrink-0 w-72">
              <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: stage.color }} />
                  <h3 className="font-semibold text-sm">{stage.label}</h3>
                  <span className="text-xs px-1.5 py-0.5 rounded-full bg-[rgb(var(--muted))] text-[rgb(var(--muted-foreground))]">
                    {stageLeads.length}
                  </span>
                </div>
                <span className="text-xs text-[rgb(var(--muted-foreground))]">{formatCurrency(stageValue)}</span>
              </div>

              <div className="space-y-2 min-h-[200px] p-1.5 rounded-xl bg-[rgb(var(--muted))]/30">
                {stageLeads.map(lead => (
                  <motion.div
                    key={lead.id}
                    layout
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card p-3 cursor-grab active:cursor-grabbing hover:shadow-lg transition-shadow"
                    draggable
                    onDragStart={() => setDraggedLead(lead.id)}
                    onDragEnd={() => setDraggedLead(null)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-[10px] font-bold"
                          style={{ backgroundColor: generateAvatarColor(lead.name) }}>
                          {getInitials(lead.name)}
                        </div>
                        <div>
                          <p className="text-sm font-semibold leading-tight">{lead.name}</p>
                          <p className="text-[10px] text-[rgb(var(--muted-foreground))]">{lead.company}</p>
                        </div>
                      </div>
                      {tempIcon(lead.temperature)}
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm font-bold" style={{ color: accentPrimary }}>{formatCurrency(lead.value)}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[rgb(var(--muted))] text-[rgb(var(--muted-foreground))]">
                        {lead.source}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-2 pt-2 border-t border-[rgb(var(--border))]/50">
                      <div className="w-5 h-5 rounded-full text-[8px] font-bold flex items-center justify-center text-white"
                        style={{ backgroundColor: generateAvatarColor(lead.assignedTo) }}>
                        {lead.assignedTo[0]}
                      </div>
                      <span className="text-[10px] text-[rgb(var(--muted-foreground))]">{lead.assignedTo}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
