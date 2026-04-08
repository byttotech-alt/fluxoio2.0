import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Search, User, FileHeart, Activity, AlertTriangle, Pill } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useSegmentData } from '@/hooks/useSegmentData';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

type ContactInfo = {
  id: string;
  name: string;
  phone: string;
};

type ProntuarioData = {
  anamnese: string;
  historico: string;
  medicamentos: string;
  alergias: string;
};

export function ClinicaProntuarioPage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const [patients, setPatients] = useState<ContactInfo[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const [isLoadingPatients, setIsLoadingPatients] = useState(true);

  // Cada registro de Prontuário será indexado com type='prontuario_<patient_id>'
  // No useSegmentData usariamos o segment_records. Onde 'segment' = 'clinica', 'type' = `prontuario_${selectedPatientId}`
  const { records, isLoading: isLoadingRecord, addRecord, updateRecord } = useSegmentData<ProntuarioData>('clinica', `prontuario_${selectedPatientId}`, profile?.id);

  const [prontuario, setProntuario] = useState<ProntuarioData>({
    anamnese: '',
    historico: '',
    medicamentos: '',
    alergias: ''
  });

  const [recordId, setRecordId] = useState<string | null>(null);

  useEffect(() => {
    const fetchPatients = async () => {
      setIsLoadingPatients(true);
      const { data, error } = await supabase.from('contacts').select('id, name, phone').order('name');
      if (!error && data) {
        setPatients(data);
      }
      setIsLoadingPatients(false);
    };
    fetchPatients();
  }, []);

  // Sync when patient changes
  useEffect(() => {
    if (selectedPatientId) {
      if (records.length > 0) {
        setProntuario(records[0].data);
        setRecordId(records[0].id);
      } else {
        setProntuario({
          anamnese: '',
          historico: '',
          medicamentos: '',
          alergias: ''
        });
        setRecordId(null);
      }
    }
  }, [records, selectedPatientId]);

  const handleSave = async () => {
    if (!selectedPatientId) {
       toast.error('Selecione um paciente primeiro.');
       return;
    }

    try {
      if (recordId) {
        await updateRecord({ id: recordId, newData: prontuario });
        toast.success('Prontuário clínico atualizado.');
      } else {
        await addRecord(prontuario);
        toast.success('Prontuário criado e salvo com sucesso!');
      }
    } catch (error) {
      toast.error('Erro ao salvar prontuário.');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 max-w-5xl mx-auto pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Prontuário Eletrônico</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Histórico, receituário e anamnese dos pacientes vinculados.</p>
        </div>
        <button 
          onClick={handleSave} 
          disabled={!selectedPatientId || isLoadingRecord}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-semibold accent-gradient hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {isLoadingRecord ? 'Gravando...' : 'Salvar Prontuário'}
        </button>
      </div>

      {/* Seleção de Paciente */}
      <div className="glass-card p-6 border-l-4" style={{ borderLeftColor: accentPrimary }}>
         <div className="flex items-center gap-3 mb-2">
           <User className="w-5 h-5 text-[var(--accent-primary)]" />
           <h2 className="text-lg font-bold">Busca de Paciente</h2>
         </div>
         <p className="text-sm text-[rgb(var(--muted-foreground))] mb-4">Selecione um contato salvo no CRM de Clientes para abrir o seu prontuário clínico.</p>
         
         <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[rgb(var(--muted-foreground))]" />
            <select 
               value={selectedPatientId} 
               onChange={(e) => setSelectedPatientId(e.target.value)}
               className="w-full pl-12 pr-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] focus:ring-2 focus:ring-[var(--accent-primary)] text-slate-100 font-medium appearance-none"
               disabled={isLoadingPatients}
            >
               <option value="" disabled>Digite ou selecione o nome do paciente...</option>
               {patients.map(p => (
                 <option key={p.id} value={p.id}>{p.name} {p.phone ? `(${p.phone})` : ''}</option>
               ))}
            </select>
         </div>
      </div>

      {/* Ficha Clínica - Only show if selected */}
      {selectedPatientId ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in slide-in-from-bottom-4 duration-500">
          
          {/* Anamnese */}
          <div className="glass-card p-6 flex flex-col">
             <div className="flex items-center gap-3 mb-4">
                <FileHeart className="w-5 h-5 text-rose-400" />
                <h3 className="font-bold text-lg">Anamnese</h3>
             </div>
             <textarea 
               value={prontuario.anamnese}
               onChange={e => setProntuario({...prontuario, anamnese: e.target.value})}
               className="flex-1 w-full min-h-[200px] p-4 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] focus:ring-2 focus:ring-[var(--accent-primary)] resize-none text-slate-200 leading-relaxed font-medium"
               placeholder="Queixa principal, história da moléstia atual, interrogatório sistemático..."
             />
          </div>

          {/* Histórico */}
          <div className="glass-card p-6 flex flex-col">
             <div className="flex items-center gap-3 mb-4">
                <Activity className="w-5 h-5 text-blue-400" />
                <h3 className="font-bold text-lg">Histórico de Consultas</h3>
             </div>
             <textarea 
               value={prontuario.historico}
               onChange={e => setProntuario({...prontuario, historico: e.target.value})}
               className="flex-1 w-full min-h-[200px] p-4 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] focus:ring-2 focus:ring-[var(--accent-primary)] resize-none text-slate-200 leading-relaxed font-medium"
               placeholder="12/03/2026 - Paciente retornou relatando melhoras...&#10;05/02/2026 - Consulta inicial..."
             />
          </div>

          {/* Medicamentos */}
          <div className="glass-card p-6">
             <div className="flex items-center gap-3 mb-4">
                <Pill className="w-5 h-5 text-purple-400" />
                <h3 className="font-bold text-lg">Medicamentos em Uso</h3>
             </div>
             <textarea 
               value={prontuario.medicamentos}
               onChange={e => setProntuario({...prontuario, medicamentos: e.target.value})}
               className="w-full min-h-[120px] p-4 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] focus:ring-2 focus:ring-[var(--accent-primary)] resize-none text-slate-200 font-medium"
               placeholder="Losartana 50mg, AAS..."
             />
          </div>

          {/* Alergias */}
          <div className="glass-card p-6 border-t-4 border-t-red-500/50">
             <div className="flex items-center gap-3 mb-4">
                <AlertTriangle className="w-5 h-5 text-red-400" />
                <h3 className="font-bold text-lg text-red-100">Alergias e Restrições</h3>
             </div>
             <textarea 
               value={prontuario.alergias}
               onChange={e => setProntuario({...prontuario, alergias: e.target.value})}
               className="w-full min-h-[120px] p-4 rounded-xl border border-red-500/30 bg-red-500/5 focus:ring-2 focus:ring-red-500/50 resize-none text-red-200 placeholder:text-red-900/40 font-bold"
               placeholder="Alergia a Dipirona, Intolerância a lactose..."
             />
          </div>

        </div>
      ) : (
        <div className="py-16 text-center animate-pulse">
           <FileHeart className="w-16 h-16 mx-auto text-[rgb(var(--muted-foreground))]/40 mb-4" />
           <h3 className="text-xl font-medium text-[rgb(var(--muted-foreground))]">Nenhum paciente selecionado</h3>
           <p className="text-[rgb(var(--muted-foreground))]/70">Use o select acima para carregar ou criar a ficha de um paciente.</p>
        </div>
      )}
    </motion.div>
  );
}
