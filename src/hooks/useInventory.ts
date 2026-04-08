import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export function useInventory(profileId?: string) {
  const queryClient = useQueryClient();

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products', profileId],
    queryFn: async () => {
      if (!profileId) return [];
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('profile_id', profileId)
        .order('name', { ascending: true });
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!profileId,
  });

  const addProduct = useMutation({
    mutationFn: async (newProduct: { 
      name: string; 
      sku?: string; 
      barcode?: string;
      category?: string;
      price: number;
      cost?: number;
      stock_qty?: number;
      min_stock?: number;
      unit?: string;
    }) => {
      if (!profileId) throw new Error('Profile not found');
      
      const { data, error } = await (supabase
        .from('products') as any)
        .insert([{
          profile_id: profileId,
          ...newProduct
        }]);

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products', profileId] });
      toast.success('Produto cadastrado com sucesso!');
    },
    onError: (error: Error) => {
      toast.error('Erro ao cadastrar produto: ' + error.message);
    },
  });

  const updateStock = useMutation({
    mutationFn: async ({ id, stock_qty }: { id: string; stock_qty: number }) => {
      const { error } = await (supabase
        .from('products') as any)
        .update({ stock_qty })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products', profileId] });
    },
  });

  const deleteProduct = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase
        .from('products') as any)
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products', profileId] });
      toast.success('Produto removido com sucesso!');
    },
    onError: (error: Error) => {
      toast.error('Erro ao remover produto: ' + error.message);
    },
  });

  return {
    products,
    isLoading,
    addProduct,
    updateStock,
    deleteProduct
  };
}
