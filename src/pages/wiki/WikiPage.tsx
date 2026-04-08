import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, BookOpen, FileText, Edit3, Eye, Clock, Trash2, X, AlertTriangle, Tag, Layout } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useWiki } from '@/hooks/useWiki';
import { useThemeStore } from '@/store';
import { getInitials, generateAvatarColor } from '@/lib/utils';

const categories = ['Todos', 'Processos', 'Políticas', 'Vendas', 'Financeiro', 'Geral'];

export default function WikiPage() {
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const { pages, isLoading, addPage, deletePage } = useWiki(profile?.id);
  const { accentPrimary } = useThemeStore();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [showModal, setShowModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; id: string; title: string }>({
      isOpen: false, id: '', title: ''
  });

  const [formData, setFormData] = useState({
      title: '',
      category: 'Processos',
      content: '',
      published: true
  });

  const filtered = pages.filter((p: any) => {
    const matchSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategory = activeCategory === 'Todos' || p.category === activeCategory;
    return matchSearch && matchCategory;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addPage.mutate({
      ...formData
    }, {
      onSuccess: () => {
        setShowModal(false);
        setFormData({ title: '', category: 'Processos', content: '', published: true });
      }
    });
  };

  const confirmDelete = () => {
    if (deleteConfirm.id) {
        deletePage.mutate(deleteConfirm.id, {
            onSuccess: () => {
                setDeleteConfirm({ isOpen: false, id: '', title: '' });
            }
        });
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Wiki</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Base de conhecimento da equipe</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Nova Página
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1">
          {categories.map(cat => (
            <button key={cat} onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${activeCategory === cat ? 'text-white' : 'text-[rgb(var(--muted-foreground))] hover:bg-[rgb(var(--muted))]'}`}
              style={activeCategory === cat ? { background: accentPrimary } : {}}>{cat}</button>
          ))}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
          <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
            placeholder="Buscar páginas..." className="pl-9 pr-4 py-2 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm w-full md:w-56 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" />
        </div>
      </div>

      {/* Pages */}
      {isLoading ? (
          <div className="py-20 text-center">
              <div className="w-8 h-8 border-4 border-white/10 border-t-[var(--accent-primary)] rounded-full animate-spin mx-auto mb-4" />
              <p className="text-sm text-[rgb(var(--muted-foreground))] font-black tracking-widest uppercase opacity-50">Consultando Base de Conhecimento...</p>
          </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((page: any) => (
            <motion.div key={page.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="glass-card p-5 hover:shadow-lg transition-all cursor-pointer group relative border-white/5 active:scale-[0.98]">
                
                <button 
                    onClick={(e) => { e.stopPropagation(); setDeleteConfirm({ isOpen: true, id: page.id, title: page.title }); }}
                    className="absolute top-4 right-4 p-2 text-rose-500 hover:bg-rose-500/10 rounded-xl opacity-0 group-hover:opacity-100 transition-all z-10"
                >
                    <Trash2 className="w-4 h-4" />
                </button>

                <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-[var(--accent-primary)]/10">
                    <BookOpen className="w-6 h-6" style={{ color: accentPrimary }} />
                </div>
                {!page.published && (
                    <span className="text-[10px] uppercase font-black tracking-[0.2em] px-2 py-1 rounded bg-amber-500/10 text-amber-500">Rascunho</span>
                )}
                </div>
                <h3 className="font-bold text-lg mb-2 group-hover:text-[var(--accent-primary)] transition-colors">{page.title}</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-widest mb-4 inline-block"
                style={{ backgroundColor: `${accentPrimary}15`, color: accentPrimary }}>{page.category}</span>
                
                <p className="text-xs text-[rgb(var(--muted-foreground))] line-clamp-2 mb-6 leading-relaxed">
                   {page.content || 'Nenhum conteúdo definido para esta página ainda.'}
                </p>

                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg text-[9px] font-black flex items-center justify-center text-white"
                    style={{ backgroundColor: generateAvatarColor(page.authorName) }}>{getInitials(page.authorName)}</div>
                    <span className="text-[10px] font-bold text-[rgb(var(--muted-foreground))]">{page.authorName}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[9px] font-black text-[rgb(var(--muted-foreground))] uppercase tracking-widest">
                    <Clock className="w-3.5 h-3.5" />
                    {new Date(page.updated_at || page.created_at).toLocaleDateString('pt-BR')}
                </div>
                </div>
            </motion.div>
            ))}
            {filtered.length === 0 && (
                <div className="col-span-full py-20 text-center glass-card border-dashed">
                    <FileText className="w-12 h-12 text-slate-500 mx-auto mb-4 opacity-20" />
                    <p className="text-sm text-slate-500 italic">Nenhuma página encontrada nesta categoria.</p>
                </div>
            )}
        </div>
      )}

      {/* New Page Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg glass-card p-10 shadow-2xl border-white/20">
              
              <button onClick={() => setShowModal(false)} className="absolute top-5 right-5 p-2 hover:bg-white/10 rounded-full transition-colors"><X className="w-5 h-5" /></button>

              <div className="mb-10 text-center">
                <h3 className="text-3xl font-black mb-2 tracking-tighter">Nova Página</h3>
                <p className="text-[rgb(var(--muted-foreground))] text-sm">Registre um novo artigo na base de conhecimento.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[rgb(var(--muted-foreground))] pl-1">Título do Artigo</label>
                  <input required value={formData.title} onChange={e => setFormData(p => ({ ...p, title: e.target.value }))}
                    placeholder="Ex: Guia de Boas-Vindas" className="w-full px-5 py-4 rounded-2xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] font-bold transition-all" />
                </div>

                <div className="grid grid-cols-2 gap-5">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[rgb(var(--muted-foreground))] pl-1">Categoria</label>
                      <div className="relative group">
                         <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
                         <select value={formData.category} onChange={e => setFormData(p => ({ ...p, category: e.target.value }))}
                            className="w-full pl-12 pr-4 py-4 rounded-2xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] appearance-none cursor-pointer">
                            {categories.filter(c => c !== 'Todos').map(c => <option key={c} className="bg-[rgb(var(--card))]">{c}</option>)}
                         </select>
                      </div>
                   </div>
                   <div className="flex flex-col justify-end pb-1 translate-y-[-10px]">
                      <label className="flex items-center gap-3 cursor-pointer group">
                         <input type="checkbox" checked={formData.published} onChange={e => setFormData(p => ({ ...p, published: e.target.checked }))} className="w-5 h-5 rounded-lg border-white/10 bg-white/5 text-[var(--accent-primary)] focus:ring-[var(--accent-primary)]" />
                         <span className="text-xs font-bold text-slate-400 group-hover:text-white transition-colors">Publicar Artigo</span>
                      </label>
                   </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[rgb(var(--muted-foreground))] pl-1">Conteúdo do Artigo</label>
                  <textarea rows={6} required value={formData.content} onChange={e => setFormData(p => ({ ...p, content: e.target.value }))}
                    placeholder="Escreva aqui o conteúdo informativo..." className="w-full px-5 py-4 rounded-2xl border border-white/10 bg-white/5 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] text-sm leading-relaxed resize-none transition-all scrollbar-thin" />
                </div>

                <div className="pt-4">
                  <button type="submit" disabled={addPage.isPending} className="w-full py-4 rounded-2xl text-white font-black uppercase tracking-[0.15em] accent-gradient hover:opacity-90 transition-all shadow-xl shadow-[var(--accent-primary)]/20 text-xs">
                    {addPage.isPending ? 'Sincronizando Wiki...' : 'Criar Página Estratégica'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirmação de Exclusão */}
      <AnimatePresence>
        {deleteConfirm.isOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDeleteConfirm({ isOpen: false, id: '', title: '' })} className="absolute inset-0 bg-black/70 backdrop-blur-md" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 30 }}
              className="relative w-full max-w-md glass-card p-10 shadow-2xl border-rose-500/30 text-center">
              
              <div className="w-20 h-20 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-rose-500/20 text-rose-500">
                <AlertTriangle className="w-10 h-10 animate-shake" />
              </div>

              <h2 className="text-3xl font-black mb-4">Remover Artigo?</h2>
              <p className="text-[rgb(var(--muted-foreground))] mb-10 leading-relaxed text-sm">
                Tem certeza que deseja despublicar e excluir o artigo <strong className="text-white font-bold">{deleteConfirm.title}</strong>? Esta ação é irreversível e removerá o conhecimento da base da equipe.
              </p>

              <div className="flex gap-4">
                <button type="button" onClick={() => setDeleteConfirm({ isOpen: false, id: '', title: '' })} className="flex-1 py-4 rounded-2xl border border-white/10 font-black uppercase tracking-widest text-[10px] hover:bg-white/5 transition-all">Cancelar</button>
                <button onClick={confirmDelete} disabled={deletePage.isPending} className="flex-1 py-4 rounded-2xl bg-rose-500 text-white font-bold uppercase tracking-widest text-[10px] hover:bg-rose-600 transition-all shadow-xl shadow-rose-500/30">
                  {deletePage.isPending ? 'Removendo...' : 'Sim, Excluir'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}
