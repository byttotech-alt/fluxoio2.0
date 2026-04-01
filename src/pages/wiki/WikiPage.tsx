import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, BookOpen, FileText, Edit3, Eye, Clock } from 'lucide-react';
import { useThemeStore } from '@/store';
import { getInitials, generateAvatarColor } from '@/lib/utils';

const wikiPages = [
  { id: '1', title: 'Manual de Atendimento ao Cliente', category: 'Processos', author: 'Ana Paula', updatedAt: '2026-03-28', published: true, content: 'Guia completo de atendimento...' },
  { id: '2', title: 'Política de Devoluções', category: 'Políticas', author: 'Pedro Henrique', updatedAt: '2026-03-25', published: true, content: 'Regras para devoluções...' },
  { id: '3', title: 'Guia de Vendas Consultivas', category: 'Vendas', author: 'Ana Paula', updatedAt: '2026-03-20', published: true, content: 'Técnicas de vendas...' },
  { id: '4', title: 'Procedimentos de Estoque', category: 'Processos', author: 'Lucas', updatedAt: '2026-03-15', published: false, content: 'Como gerenciar o estoque...' },
  { id: '5', title: 'FAQ Interno', category: 'Geral', author: 'Camila Rocha', updatedAt: '2026-03-10', published: true, content: 'Perguntas frequentes...' },
  { id: '6', title: 'Script de Cobrança', category: 'Financeiro', author: 'Pedro Henrique', updatedAt: '2026-03-05', published: true, content: 'Como cobrar clientes...' },
];

const categories = ['Todos', 'Processos', 'Políticas', 'Vendas', 'Financeiro', 'Geral'];

export default function WikiPage() {
  const { accentPrimary } = useThemeStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('Todos');

  const filtered = wikiPages.filter(p => {
    const matchSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategory = activeCategory === 'Todos' || p.category === activeCategory;
    return matchSearch && matchCategory;
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Wiki</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Base de conhecimento da equipe</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Nova Página
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1">
          {categories.map(cat => (
            <button key={cat} onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${activeCategory === cat ? 'text-white' : 'text-[rgb(var(--muted-foreground))] hover:bg-[rgb(var(--muted))]'}`}
              style={activeCategory === cat ? { background: accentPrimary } : {}}>{cat}</button>
          ))}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
          <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
            placeholder="Buscar páginas..." className="pl-9 pr-4 py-2 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm w-56 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
        </div>
      </div>

      {/* Pages */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(page => (
          <motion.div key={page.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="glass-card p-5 hover:shadow-lg transition-shadow cursor-pointer group">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${accentPrimary}15` }}>
                <BookOpen className="w-5 h-5" style={{ color: accentPrimary }} />
              </div>
              {!page.published && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 font-medium">Rascunho</span>
              )}
            </div>
            <h3 className="font-semibold text-sm mb-1">{page.title}</h3>
            <span className="text-[10px] px-2 py-0.5 rounded-full font-medium mb-3 inline-block"
              style={{ backgroundColor: `${accentPrimary}15`, color: accentPrimary }}>{page.category}</span>
            <div className="flex items-center justify-between pt-3 border-t border-[rgb(var(--border))]/50">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full text-[8px] font-bold flex items-center justify-center text-white"
                  style={{ backgroundColor: generateAvatarColor(page.author) }}>{page.author[0]}</div>
                <span className="text-[10px] text-[rgb(var(--muted-foreground))]">{page.author}</span>
              </div>
              <div className="flex items-center gap-1 text-[10px] text-[rgb(var(--muted-foreground))]">
                <Clock className="w-3 h-3" />
                {new Date(page.updatedAt).toLocaleDateString('pt-BR')}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
