import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export function useProposals(profileId?: string) {
  const queryClient = useQueryClient();

  const { data: proposals = [], isLoading } = useQuery({
    queryKey: ['proposals', profileId],
    queryFn: async () => {
      if (!profileId) return [];
      const { data, error } = await supabase
        .from('proposals')
        .select(`
          *,
          contact:contacts(name, email)
        `)
        .eq('profile_id', profileId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!profileId,
  });

  const addProposal = useMutation({
    mutationFn: async (newProposal: { 
      title: string; 
      contact_id: string; 
      total: number; 
      valid_until?: string;
    }) => {
      if (!profileId) throw new Error('Profile not found');
      
      const { data, error } = await (supabase
        .from('proposals') as any)
        .insert([{
          profile_id: profileId,
          contact_id: newProposal.contact_id,
          title: newProposal.title,
          total: newProposal.total,
          valid_until: newProposal.valid_until,
          status: 'draft',
          items: [],
          subtotal: newProposal.total,
          discount: 0
        }]);

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['proposals', profileId] });
      toast.success('Proposta criada com sucesso!');
    },
    onError: (error: Error) => {
      toast.error('Erro ao criar proposta: ' + error.message);
    },
  });

  const deleteProposal = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase
        .from('proposals') as any)
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['proposals', profileId] });
      toast.success('Proposta removida com sucesso!');
    },
    onError: (error: Error) => {
      toast.error('Erro ao remover proposta: ' + error.message);
    },
  });

  const updateProposalStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await (supabase
        .from('proposals') as any)
        .update({ status })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['proposals', profileId] });
      toast.success('Status da proposta atualizado!');
    },
  });

  return {
    proposals,
    isLoading,
    addProposal,
    deleteProposal,
    updateProposalStatus
  };
}
