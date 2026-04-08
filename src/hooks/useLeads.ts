import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export function useLeads(profileId?: string) {
  const queryClient = useQueryClient();

  const { data: leads = [], isLoading } = useQuery({
    queryKey: ['leads', profileId],
    queryFn: async () => {
      if (!profileId) return [];
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .eq('profile_id', profileId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!profileId,
  });

  const addLead = useMutation({
    mutationFn: async (newLead: { 
      name: string; 
      company?: string; 
      value?: number; 
      source?: string;
      stage?: string;
    }) => {
      if (!profileId) throw new Error('Profile not found');
      
      const { data, error } = await (supabase
        .from('leads') as any)
        .insert([{
          profile_id: profileId,
          name: newLead.name,
          company: newLead.company,
          value: newLead.value || 0,
          source: newLead.source,
          stage: newLead.stage || 'prospecting'
        }]);

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads', profileId] });
      toast.success('Lead criado com sucesso!');
    },
    onError: (error: Error) => {
      toast.error('Erro ao criar lead: ' + error.message);
    },
  });

  const updateLeadStage = useMutation({
    mutationFn: async ({ id, stage }: { id: string; stage: string }) => {
      const { error } = await (supabase
        .from('leads') as any)
        .update({ 
          stage,
          won_at: stage === 'won' ? new Date().toISOString() : null
        })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads', profileId] });
    },
    onError: (error: Error) => {
      toast.error('Erro ao mover lead: ' + error.message);
    },
  });

  const deleteLead = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase
        .from('leads') as any)
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads', profileId] });
      toast.success('Lead removido com sucesso!');
    },
    onError: (error: Error) => {
      toast.error('Erro ao remover lead: ' + error.message);
    },
  });

  return {
    leads,
    isLoading,
    addLead,
    updateLeadStage,
    deleteLead
  };
}
