import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export function useTransactions(profileId?: string) {
  const queryClient = useQueryClient();

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ['transactions', profileId],
    queryFn: async () => {
      if (!profileId) return [];
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('profile_id', profileId)
        .order('date', { ascending: false });
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!profileId,
  });

  const addTransaction = useMutation({
    mutationFn: async (newTx: { 
      type: 'receita' | 'despesa';
      description: string;
      amount: number;
      date: string;
      category?: string;
      payment_method?: string;
      status?: string;
    }) => {
      if (!profileId) throw new Error('Profile not found');
      
      const { data, error } = await (supabase
        .from('transactions') as any)
        .insert([{
          profile_id: profileId,
          type: newTx.type,
          description: newTx.description,
          amount: newTx.amount,
          date: newTx.date,
          category: newTx.category,
          payment_method: newTx.payment_method,
          status: newTx.status || 'pago'
        }]);

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions', profileId] });
      toast.success('Lançamento realizado com sucesso!');
    },
    onError: (error: Error) => {
      toast.error('Erro ao realizar lançamento: ' + error.message);
    },
  });

  const deleteTransaction = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase
        .from('transactions') as any)
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions', profileId] });
      toast.success('Lançamento removido com sucesso!');
    },
    onError: (error: Error) => {
      toast.error('Erro ao remover lançamento: ' + error.message);
    },
  });

  return {
    transactions,
    isLoading,
    addTransaction,
    deleteTransaction
  };
}
