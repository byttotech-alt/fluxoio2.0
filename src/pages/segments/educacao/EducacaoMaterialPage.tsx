import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, BookOpen, FileText, Video, Link as LinkIcon, Download, ExternalLink, Filter } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useSegmentData } from '@/hooks/useSegmentData';
import { toast } from 'sonner';

type MaterialDidatico = {
  title: string;
  type: 'pdf' | 'video' | 'link' | 'outro';
  className: string;
  subject: string;
  url: string;
  createdAt: string;
};

type Turma = {
  name: string;
};

export function EducacaoMaterialPage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { records: materials, isLoading, addRecord, updateRecord, deleteRecord } = useSegmentData<MaterialDidatico>('educacao', 'materiais_didaticos', profile?.id);
  const { records: turmas } = useSegmentData<Turma>('educacao', 'turmas', profile?.id);

  const [formData, setFormData] = useState<MaterialDidatico>({
    title: '',
    type: 'pdf',
    className: '',
    subject: '',
    url: '',
    createdAt: new Date().toISOString()
  });

  const filtered = materials.filter(p => 
    p.data.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.data.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.data.className.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (record?: { id: string, data: MaterialDidatico }) => {
    if (record) {
      setFormData(record.data);
      setEditingId(record.id);
    } else {
      setFormData({ title: '', type: 'pdf', className: '', subject: '', url: '', createdAt: new Date().toISOString() });
      setEditingId(null);
    }
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!formData.title || !formData.url) {
      toast.error('Preencha o título e a URL do material.');
      return;
    }

    try {
      if (editingId) {
        await updateRecord({ id: editingId, newData: formData });
        toast.success('Material atualizado!');
      } else {
        await addRecord(formData);
        toast.success('Novo material didático adicionado!');
      }
      setShowModal(false);
    } catch (error) {
      toast.error('Erro ao salvar material.');
    }
  };

  const typeIcons = {
    pdf: <FileText className="w-4 h-4 text-red-500" />,
    video: <Video className="w-4 h-4 text-blue-500" />,
    link: <LinkIcon className="w-4 h-4 text-emerald-500" />,
    outro: <BookOpen className="w-4 h-4 text-slate-400" />
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Material Didático</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Repositório de arquivos, links e videoaulas complementares</p>
        </div>
        <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Novo Material
        </button>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
            <input 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar por título, turma ou disciplina..."
              className="pl-9 pr-4 py-2 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm w-64 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
            />
          </div>
        </div>

        {isLoading ? (
          <div className="py-12 flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: accentPrimary }}></div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-full bg-[rgb(var(--muted))] flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-8 h-8 text-[rgb(var(--muted-foreground))]" />
            </div>
            <h3 className="text-lg font-medium mb-2">Nenhum material encontrado</h3>
            <p className="text-[rgb(var(--muted-foreground))] mb-4">Seu repositório está vazio. Comece a disponibilizar conteúdos digitais.</p>
            <button onClick={() => handleOpenModal()} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
              <Plus className="w-4 h-4" /> Novo Material
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[rgb(var(--border))]">
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Material / Nome</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Turma</th>
                  <th className="text-left py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Disciplina</th>
                  <th className="text-center py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Tipo</th>
                  <th className="text-right py-3 px-2 text-[rgb(var(--muted-foreground))] font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => (
                  <tr key={item.id} className="border-b border-[rgb(var(--border))]/50 hover:bg-[rgb(var(--muted))]/50 transition-colors">
                    <td className="py-3 px-2">
                       <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded bg-[rgb(var(--background))] border border-[rgb(var(--border))] flex items-center justify-center">
                             {typeIcons[item.data.type]}
                          </div>
                          <div>
                             <p className="font-bold text-slate-100">{item.data.title}</p>
                             <p className="text-[10px] text-slate-500 italic">Adicionado em {new Date(item.data.createdAt).toLocaleDateString('pt-BR')}</p>
                          </div>
                       </div>
                    </td>
                    <td className="py-3 px-2">
                       <span className="text-xs px-2 py-0.5 rounded-lg bg-[rgb(var(--muted))] text-slate-300">
                          {item.data.className || 'Público / Geral'}
                       </span>
                    </td>
                    <td className="py-3 px-2 text-xs font-medium text-slate-400 uppercase tracking-widest">{item.data.subject}</td>
                    <td className="py-3 px-2 text-center capitalize text-slate-500 text-[10px] font-black">{item.data.type}</td>
                    <td className="py-3 px-2 text-right">
                       <div className="flex items-center justify-end gap-2">
                        <a href={item.data.url} target="_blank" rel="noreferrer" className="p-1.5 text-emerald-500 hover:text-emerald-400 bg-emerald-500/10 rounded-lg transition-colors">
                           <ExternalLink className="w-4 h-4" />
                        </a>
                        <button onClick={() => handleOpenModal(item)} className="p-1.5 text-slate-400 hover:text-white bg-[rgb(var(--muted))] rounded-lg transition-colors">
                           <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={async () => { if(confirm('Remover este material?')) await deleteRecord(item.id); }} className="p-1.5 text-slate-400 hover:text-red-500 bg-red-500/10 rounded-lg transition-colors">
                           <Trash2 className="w-4 h-4" />
                        </button>
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-[rgb(var(--card))] border border-[rgb(var(--border))] rounded-2xl shadow-2xl z-50 p-6 flex flex-col max-h-[90vh]">
              
              <h3 className="text-lg font-bold mb-4">{editingId ? 'Ficha do Material' : 'Disponibilizar Novo Conteúdo'}</h3>
              
              <div className="space-y-4 overflow-y-auto scrollbar-thin pr-1 pb-1">
                <div>
                  <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Título do Material Didático</label>
                  <input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                    placeholder="Ex: Resumo de Genética - Cap 04" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Tipo de Arquivo/Mídia</label>
                    <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value as any })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]">
                        <option value="pdf">📄 PDF / Documento</option>
                        <option value="video">🎥 Videoaula / Link</option>
                        <option value="link">🔗 Link Externo / Site</option>
                        <option value="outro">📁 Outros Conteúdos</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Disciplina</label>
                    <input value={formData.subject} onChange={e => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                      placeholder="Ex: Biologia" />
                  </div>
                </div>

                <div>
                   <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Turma Destinatária</label>
                   <select 
                     value={formData.className} 
                     onChange={e => setFormData({ ...formData, className: e.target.value })}
                     className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                   >
                     <option value="">Para todos os alunos (Geral)</option>
                     {turmas.map(t => (
                       <option key={t.id} value={t.data.name}>{t.data.name}</option>
                     ))}
                   </select>
                </div>

                <div>
                   <label className="block text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1">Link de Acesso (Drive / YouTube / Dropbox)</label>
                   <div className="relative">
                      <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input value={formData.url} onChange={e => setFormData({ ...formData, url: e.target.value })}
                         className="w-full pl-10 pr-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-xs focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                         placeholder="Cole a URL de download ou acesso aqui..." />
                   </div>
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t border-[rgb(var(--border))] mt-4">
                <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl text-sm border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))] transition-colors">
                  Cancelar
                </button>
                <button onClick={handleSubmit} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white accent-gradient hover:opacity-90 transition-opacity">
                  Publicar Material
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
