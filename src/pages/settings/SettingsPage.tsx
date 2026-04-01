import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Building2, User, Layers, CreditCard, Puzzle, Bell, Palette,
  Key, Shield, Database, ChevronRight, Upload, Moon, Sun,
} from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { SEGMENT_THEMES, applySegmentTheme } from '@/lib/themes';
import { toast } from 'sonner';

const tabs = [
  { id: 'company', label: 'Empresa', icon: Building2 },
  { id: 'profile', label: 'Meu Perfil', icon: User },
  { id: 'segments', label: 'Segmentos', icon: Layers },
  { id: 'billing', label: 'Planos', icon: CreditCard },
  { id: 'integrations', label: 'Integrações', icon: Puzzle },
  { id: 'notifications', label: 'Notificações', icon: Bell },
  { id: 'appearance', label: 'Aparência', icon: Palette },
  { id: 'api', label: 'API Keys', icon: Key },
  { id: 'audit', label: 'Auditoria', icon: Shield },
  { id: 'backup', label: 'Backup', icon: Database },
];

const predefinedColors = [
  '#6C63FF', '#F472B6', '#06B6D4', '#A855F7',
  '#F59E0B', '#10B981', '#3B82F6', '#EC4899',
];

const integrations = [
  { name: 'WhatsApp Business', desc: 'Mensagens automáticas e suporte', connected: true, icon: '💬' },
  { name: 'Mercado Pago', desc: 'Pagamentos e cobranças', connected: false, icon: '💳' },
  { name: 'Google Calendar', desc: 'Sincronizar agenda', connected: true, icon: '📅' },
  { name: 'Instagram', desc: 'Feed e mensagens', connected: false, icon: '📸' },
  { name: 'iFood', desc: 'Pedidos e cardápio', connected: false, icon: '🍔' },
];

export default function SettingsPage() {
  const { accentPrimary, mode, toggleMode, setAccentColors, segments, setSegments, activeSegment, setActiveSegment } = useThemeStore();
  const { user } = useAuth();
  const { profile, updateProfile } = useProfile(user?.id);
  const [activeTab, setActiveTab] = useState('company');

  // Form states
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    company_name: '',
    cnpj: '',
    phone: '',
    address: '',
    full_name: '',
  });

  // Sync profile to formData
  useEffect(() => {
    if (profile) {
      setFormData({
        company_name: profile.company_name || '',
        cnpj: profile.cnpj || '',
        phone: profile.phone || '',
        address: profile.address || '',
        full_name: profile.full_name || '',
      });
    }
  }, [profile]);

  const handleSaveCompany = async () => {
    if (!profile) return;
    setIsSaving(true);
    try {
      await updateProfile.mutateAsync({
        company_name: formData.company_name,
        cnpj: formData.cnpj,
        phone: formData.phone,
        address: formData.address,
      });
      toast.success('Salvo com sucesso!');
    } catch (e) {
      toast.error('Erro ao salvar');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSegmentToggle = async (segId: string) => {
    if (!profile) return;
    const isActive = segments.includes(segId);
    
    // Save current states for potential rollback
    const prevSegments = [...segments];
    const prevActive = activeSegment;
    const prevAccentPrimary = useThemeStore.getState().accentPrimary;
    const prevAccentSecondary = useThemeStore.getState().accentSecondary;

    // 1. Update segments list
    const newSegments = isActive 
      ? segments.filter(s => s !== segId)
      : [...segments, segId];
    
    // Ensure at least one segment
    const finalSegments = newSegments.length > 0 ? newSegments : ['empresarial'];

    try {
      // 1. Update in-place
      setSegments(finalSegments);
      
      // 2. Set as active segment
      setActiveSegment(segId);
      
      // 3. Change colors immediately
      const theme = SEGMENT_THEMES[segId] || SEGMENT_THEMES.empresarial;
      setAccentColors(theme.primaryColor, theme.secondaryColor);
      applySegmentTheme(segId);

      // 4. Update Profile in Supabase
      await updateProfile.mutateAsync({
        segments: finalSegments
      });
      
      toast.success(`Segmento ${isActive ? 'desativado' : 'ativado'}!`);
    } catch (e) {
      // 5. Rollback on failure
      setSegments(prevSegments);
      setActiveSegment(prevActive);
      setAccentColors(prevAccentPrimary, prevAccentSecondary);
      applySegmentTheme(prevActive);
      toast.error('Erro ao atualizar segmento. Revertendo...');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-6 min-h-[calc(100vh-8rem)]">
      {/* Left: Tabs */}
      <div className="w-56 flex-shrink-0">
        <h1 className="text-2xl font-bold mb-6">Configurações</h1>
        <nav className="space-y-0.5">
          {tabs.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all text-left ${
                  isActive ? 'font-semibold text-white' : 'text-[rgb(var(--muted-foreground))] hover:text-[rgb(var(--foreground))] hover:bg-[rgb(var(--muted))]'
                }`}
                style={isActive ? { background: accentPrimary } : {}}>
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Right: Content */}
      <div className="flex-1 max-w-2xl">
        {activeTab === 'company' && (
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <h2 className="text-lg font-bold">Perfil da Empresa</h2>
            <div className="glass-card p-6 space-y-4">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl accent-gradient text-white font-bold">
                  {formData.company_name?.[0] || 'F'}
                </div>
                <div>
                  <h3 className="font-semibold">{formData.company_name || 'Minha Empresa'}</h3>
                  <button className="text-xs mt-1 hover:underline" style={{ color: accentPrimary }}>Alterar logo</button>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Nome da empresa</label>
                <input 
                  value={formData.company_name} 
                  onChange={e => setFormData(prev => ({ ...prev, company_name: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">CNPJ</label>
                  <input 
                    value={formData.cnpj} 
                    onChange={e => setFormData(prev => ({ ...prev, cnpj: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Telefone</label>
                  <input 
                    value={formData.phone} 
                    onChange={e => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Endereço</label>
                <input 
                  value={formData.address} 
                  onChange={e => setFormData(prev => ({ ...prev, address: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                />
              </div>
              <button 
                onClick={handleSaveCompany}
                disabled={isSaving}
                className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {isSaving ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </motion.div>
        )}

        {activeTab === 'profile' && (
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <h2 className="text-lg font-bold">Meu Perfil</h2>
            <div className="glass-card p-6 space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Nome completo</label>
                <input 
                  value={formData.full_name} 
                  onChange={e => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]" 
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">E-mail</label>
                <input value={user?.email || ''} disabled className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--muted))] text-sm opacity-60" /></div>
              <button 
                onClick={handleSaveCompany}
                disabled={isSaving}
                className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {isSaving ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </motion.div>
        )}

        {activeTab === 'segments' && (
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <h2 className="text-lg font-bold">Segmentos Ativos</h2>
            <div className="space-y-3">
              {Object.values(SEGMENT_THEMES).map(seg => {
                const isActive = segments.includes(seg.id);
                return (
                  <div key={seg.id} className="glass-card p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{seg.emoji}</span>
                      <div>
                        <p className="font-semibold text-sm">{seg.name}</p>
                        <p className="text-xs text-[rgb(var(--muted-foreground))]">{seg.description}</p>
                      </div>
                    </div>
                    <button onClick={() => handleSegmentToggle(seg.id)}
                      className={`w-12 h-6 rounded-full transition-all relative ${isActive ? '' : 'bg-[rgb(var(--muted))]'}`}
                      style={isActive ? { background: seg.primaryColor } : {}}>
                      <div className={`w-5 h-5 bg-[rgb(var(--card))] rounded-full absolute top-0.5 transition-all shadow ${isActive ? 'left-6' : 'left-0.5'}`} />
                    </button>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {activeTab === 'appearance' && (
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <h2 className="text-lg font-bold">Aparência</h2>
            <div className="glass-card p-6 space-y-6">
              <div>
                <label className="text-sm font-medium mb-3 block">Tema</label>
                <div className="flex gap-3">
                  <button onClick={() => { if (mode === 'dark') toggleMode(); }}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl border transition-all ${mode === 'light' ? 'border-2' : 'border-[rgb(var(--border))]'}`}
                    style={mode === 'light' ? { borderColor: accentPrimary } : {}}>
                    <Sun className="w-5 h-5" /> Claro
                  </button>
                  <button onClick={() => { if (mode === 'light') toggleMode(); }}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl border transition-all ${mode === 'dark' ? 'border-2' : 'border-[rgb(var(--border))]'}`}
                    style={mode === 'dark' ? { borderColor: accentPrimary } : {}}>
                    <Moon className="w-5 h-5" /> Escuro
                  </button>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-3 block">Cor principal</label>
                <div className="flex items-center gap-3 flex-wrap">
                  {predefinedColors.map(color => (
                    <button key={color} onClick={() => setAccentColors(color, color)}
                      className={`w-10 h-10 rounded-xl transition-all ${accentPrimary === color ? 'ring-2 ring-offset-2 ring-offset-[rgb(var(--background))] scale-110' : 'hover:scale-105'}`}
                      style={{ backgroundColor: color }} />
                  ))}
                  <input type="color" value={accentPrimary} onChange={e => setAccentColors(e.target.value, e.target.value)}
                    className="w-10 h-10 rounded-xl cursor-pointer border-0 p-0" />
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ... remaining tabs (integrations, billing, notifications, etc.) keep consistent style */}
        {activeTab === 'integrations' && (
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <h2 className="text-lg font-bold">Integrações</h2>
            <div className="space-y-3">
              {integrations.map(int => (
                <div key={int.name} className="glass-card p-4 flex items-center justify-between">
                  {/* ... int content ... */}
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{int.icon}</span>
                    <div>
                      <p className="font-semibold text-sm">{int.name}</p>
                      <p className="text-xs text-[rgb(var(--muted-foreground))]">{int.desc}</p>
                    </div>
                  </div>
                  <button className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    int.connected ? 'bg-emerald-500/10 text-emerald-500' : 'border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))]'
                  }`}>
                    {int.connected ? '✓ Conectado' : 'Conectar'}
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'billing' && (
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <h2 className="text-lg font-bold">Planos & Faturamento</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { name: 'Free', price: 'R$ 0', features: ['3 usuários', '100 clientes', '1 segmento', 'Dashboard básico'] },
                { name: 'Pro', price: 'R$ 97/mês', features: ['10 usuários', 'Ilimitado', 'Todos segmentos', 'BI avançado', 'Integrações'], popular: true },
                { name: 'Enterprise', price: 'Sob consulta', features: ['Ilimitado', 'API dedicada', 'SLA', 'Suporte premium', 'White-label'] },
              ].map(plan => (
                <div key={plan.name} className={`glass-card p-6 ${plan.popular ? 'ring-2' : ''}`}
                  style={plan.popular ? { '--tw-ring-color': accentPrimary } as React.CSSProperties : {}}>
                  {plan.popular && (
                    <span className="text-[10px] font-bold px-3 py-1 rounded-full text-white mb-3 inline-block accent-gradient">
                      Mais Popular
                    </span>
                  )}
                  <h3 className="text-lg font-bold">{plan.name}</h3>
                  <p className="text-2xl font-bold mt-2 mb-4">{plan.price}</p>
                  <ul className="space-y-2 mb-6">
                    {plan.features.map(f => (
                      <li key={f} className="text-sm flex items-center gap-2">
                        <div className="w-4 h-4 rounded-full flex items-center justify-center text-white text-[8px]"
                          style={{ background: accentPrimary }}>✓</div>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <button className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-opacity ${
                    plan.popular ? 'text-white accent-gradient hover:opacity-90' : 'border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))]'
                  }`}>{profile?.plan === plan.name.toLowerCase() ? 'Plano Atual' : 'Escolher'}</button>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'notifications' && (
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <h2 className="text-lg font-bold">Notificações</h2>
            <div className="glass-card p-6 space-y-4">
              {['E-mail', 'Push', 'In-App'].map(channel => (
                <div key={channel} className="flex items-center justify-between py-3 border-b border-[rgb(var(--border))]/50 last:border-0">
                  <div>
                    <p className="font-medium text-sm">{channel}</p>
                    <p className="text-xs text-[rgb(var(--muted-foreground))]">Receber notificações via {channel.toLowerCase()}</p>
                  </div>
                  <button className="w-12 h-6 rounded-full transition-all relative" style={{ background: accentPrimary }}>
                    <div className="w-5 h-5 bg-[rgb(var(--card))] rounded-full absolute top-0.5 left-6 shadow" />
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {['api', 'audit', 'backup'].includes(activeTab) && (
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <h2 className="text-lg font-bold">{tabs.find(t => t.id === activeTab)?.label}</h2>
            <div className="glass-card p-8 text-center">
              <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ backgroundColor: `${accentPrimary}15` }}>
                {activeTab === 'api' && <Key className="w-8 h-8" style={{ color: accentPrimary }} />}
                {activeTab === 'audit' && <Shield className="w-8 h-8" style={{ color: accentPrimary }} />}
                {activeTab === 'backup' && <Database className="w-8 h-8" style={{ color: accentPrimary }} />}
              </div>
              <h3 className="font-semibold text-lg mb-2">
                {activeTab === 'api' ? 'API Keys' : activeTab === 'audit' ? 'Log de Auditoria' : 'Backup de Dados'}
              </h3>
              <p className="text-sm text-[rgb(var(--muted-foreground))] mb-4">
                {activeTab === 'api' ? 'Gerencie suas chaves de API para integrações externas.' : activeTab === 'audit' ? 'Visualize todas as ações realizadas no sistema.' : 'Exporte todos os dados da sua conta em JSON.'}
              </p>
              <button className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold accent-gradient hover:opacity-90 transition-opacity">
                {activeTab === 'api' ? 'Gerar Nova Chave' : activeTab === 'audit' ? 'Ver Logs' : 'Exportar Dados'}
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
