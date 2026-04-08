import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { canAddContact } from '@/lib/planUtils';

export function useContacts(profileId?: string, plan?: string | null) {
  const queryClient = useQueryClient();

  const { data: contacts = [], isLoading } = useQuery({
    queryKey: ['contacts', profileId],
    queryFn: async () => {
      if (!profileId) return [];
      const { data, error } = await supabase
        .from('contacts')
        .select('*')
        .eq('profile_id', profileId);
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!profileId,
  });

  const addContact = useMutation({
    mutationFn: async ({ name, email, phone }: { name: string; email?: string; phone?: string }) => {
      if (!profileId) throw new Error('Profile not found');
      
      // Enforce Plan Limits
      if (!canAddContact(contacts.length, plan)) {
        throw new Error(`Limite de contatos atingido para o plano ${plan || 'Free'}. Faça um upgrade para adicionar mais contatos.`);
      }

      const { data, error } = await (supabase
        .from('contacts') as any)
        .insert([{
          profile_id: profileId,
          name,
          email,
          phone,
          total_spent: 0,
          visit_count: 0
        }]);

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts', profileId] });
      toast.success('Cliente adicionado com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const deleteContact = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase
        .from('contacts')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts', profileId] });
      toast.success('Cliente removido com sucesso!');
    },
    onError: (error: Error) => {
      toast.error('Erro ao remover cliente: ' + error.message);
    },
  });

  return {
    contacts,
    isLoading,
    addContact,
    deleteContact,
  };
}
