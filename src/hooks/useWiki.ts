import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export function useWiki(profileId?: string) {
  const queryClient = useQueryClient();

  const { data: pages = [], isLoading } = useQuery({
    queryKey: ['wiki_pages', profileId],
    queryFn: async () => {
      if (!profileId) return [];
      const { data, error } = await supabase
        .from('wiki_pages')
        .select(`
          *,
          author:profiles(full_name)
        `)
        .eq('profile_id', profileId)
        .order('updated_at', { ascending: false });
      
      if (error) throw error;
      return (data || []).map((p: any) => ({
        ...p,
        authorName: p.author?.full_name || 'Autor Desconhecido'
      }));
    },
    enabled: !!profileId,
  });

  const addPage = useMutation({
    mutationFn: async (newPage: { 
      title: string; 
      content?: string; 
      category?: string;
      published?: boolean;
    }) => {
      if (!profileId) throw new Error('Profile not found');
      
      const { data, error } = await (supabase
        .from('wiki_pages' as any) as any)
        .insert([{
          profile_id: profileId,
          ...newPage,
          updated_at: new Date().toISOString()
        }]);

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wiki_pages', profileId] });
      toast.success('Página da Wiki criada com sucesso!');
    },
    onError: (error: Error) => {
      toast.error('Erro ao criar página: ' + error.message);
    },
  });

  const deletePage = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase
        .from('wiki_pages' as any) as any)
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wiki_pages', profileId] });
      toast.success('Página removida da Wiki!');
    },
    onError: (error: Error) => {
      toast.error('Erro ao remover página: ' + error.message);
    },
  });

  return {
    pages,
    isLoading,
    addPage,
    deletePage
  };
}
