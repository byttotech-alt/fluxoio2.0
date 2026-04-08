import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ShoppingCart, Trash2, Plus, Minus, CreditCard, Banknote, QrCode, ScanLine, X } from 'lucide-react';
import { useThemeStore } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { formatCurrency } from '@/lib/utils';
import { useSegmentData } from '@/hooks/useSegmentData';
import { toast } from 'sonner';

type VarejoProduto = {
  name: string;
  sku: string;
  price: number;
  stock: number;
  imageUrl: string;
};

type CartItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
};

export function VarejoPdvPage() {
  const { accentPrimary } = useThemeStore();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'dinheiro' | 'cartao' | 'pix' | null>(null);

  const { records: products, isLoading } = useSegmentData<VarejoProduto>('varejo', 'produtos', profile?.id);

  const filteredProducts = products.filter(p => 
    p.data.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.data.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const cartTotal = useMemo(() => cart.reduce((acc, item) => acc + (item.price * item.quantity), 0), [cart]);

  const addToCart = (product: { id: string, data: VarejoProduto }) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        return prev.map(item => item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { productId: product.id, name: product.data.name, price: product.data.price, quantity: 1 }];
    });
    toast.success(`${product.data.name} adicionado!`, { duration: 800, position: 'bottom-right' });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.productId !== productId));
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.productId === productId) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const handleFinalizeSale = () => {
    if (cart.length === 0) return toast.error('O carrinho está vazio.');
    if (!paymentMethod) return toast.error('Selecione uma forma de pagamento.');

    toast.promise(new Promise(resolve => setTimeout(resolve, 1500)), {
      loading: 'Processando venda...',
      success: 'Venda realizada com sucesso!',
      error: 'Erro ao processar venda.'
    });
    setCart([]);
    setPaymentMethod(null);
  };

  return (
    <div className="h-[calc(100vh-120px)] flex gap-6 overflow-hidden">
      
      {/* Lado Esquerdo: Busca e Lista de Produtos */}
      <div className="flex-1 flex flex-col gap-4 overflow-hidden">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
          <input 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Escaneie o código ou digite o nome do produto..."
            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] text-lg focus:ring-2 focus:ring-[var(--accent-primary)] focus:outline-none"
          />
          <div className="absolute right-4 top-1/2 -translate-y-1/2 px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-lg text-xs font-black uppercase flex items-center gap-1.5">
            <ScanLine className="w-3 h-3" /> Scanner Ativo
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-1 scrollbar-thin">
          {isLoading ? (
            <div className="h-full flex items-center justify-center">
               <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: accentPrimary }}></div>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-50">
               <ShoppingCart className="w-16 h-16 mb-4" />
               <p className="text-xl font-bold">Nenhum produto encontrado</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-12">
               {filteredProducts.map(p => (
                 <motion.button 
                   whileTap={{ scale: 0.95 }}
                   key={p.id} 
                   onClick={() => addToCart(p)}
                   className="glass-card p-3 text-left group hover:border-[var(--accent-primary)] transition-all"
                 >
                    <div className="aspect-square rounded-xl bg-[rgb(var(--muted))] mb-3 overflow-hidden border border-[rgb(var(--border))]">
                       {p.data.imageUrl ? <img src={p.data.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" /> : <div className="h-full w-full flex items-center justify-center font-black text-slate-700 text-2xl uppercase">{p.data.name.charAt(0)}</div>}
                    </div>
                    <p className="font-bold text-sm truncate leading-tight mb-1 text-slate-200">{p.data.name}</p>
                    <p className="text-xs text-slate-500 mb-2 truncate uppercase tracking-tighter">SKU: {p.data.sku || '---'}</p>
                    <div className="flex items-center justify-between">
                       <p className="text-sm font-black text-emerald-400">{formatCurrency(p.data.price)}</p>
                       <span className={`text-[9px] px-1.5 py-0.5 rounded ${p.data.stock > 10 ? 'bg-blue-500/10 text-blue-500' : 'bg-red-500/10 text-red-500 animate-pulse'}`}>Qtd: {p.data.stock}</span>
                    </div>
                 </motion.button>
               ))}
            </div>
          )}
        </div>
      </div>

      {/* Lado Direito: Carrinho de Compras */}
      <div className="w-[380px] flex flex-col gap-4">
        <div className="glass-card flex-1 flex flex-col overflow-hidden bg-[rgb(var(--card))]/40">
           <div className="p-5 border-b border-[rgb(var(--border))]/50 flex items-center justify-between">
              <h2 className="text-lg font-black flex items-center gap-2">
                 <ShoppingCart className="w-5 h-5 text-[var(--accent-primary)]" />
                 Checkout
              </h2>
              <span className="text-xs px-2 py-1 bg-[rgb(var(--muted))] rounded-lg font-bold text-slate-400">
                 {cart.length} ite{cart.length === 1 ? 'm' : 'ns'}
              </span>
           </div>

           <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
              <AnimatePresence>
                 {cart.length === 0 ? (
                   <div className="h-full flex flex-col items-center justify-center text-slate-600 opacity-30 text-center px-6">
                      <ShoppingCart className="w-12 h-12 mb-4" />
                      <p className="text-sm font-bold leading-tight">Adicione produtos para iniciar a venda</p>
                   </div>
                 ) : (
                   cart.map(item => (
                     <motion.div 
                        initial={{ opacity: 0, x: 20 }} 
                        animate={{ opacity: 1, x: 0 }} 
                        exit={{ opacity: 0, x: -20 }}
                        key={item.productId} 
                        className="flex items-center justify-between p-3 rounded-xl bg-[rgb(var(--background))]/50 border border-[rgb(var(--border))]/50"
                     >
                        <div className="flex-1 min-w-0 pr-2">
                           <p className="text-xs font-bold text-slate-200 truncate">{item.name}</p>
                           <p className="text-[10px] text-emerald-400 font-black">{formatCurrency(item.price)}</p>
                        </div>
                        <div className="flex items-center gap-2">
                           <div className="flex items-center bg-[rgb(var(--muted))] rounded-lg px-2 py-1">
                              <button onClick={() => updateQuantity(item.productId, -1)} className="p-0.5 hover:text-[var(--accent-primary)]"><Minus className="w-3 h-3" /></button>
                              <span className="w-6 text-center text-xs font-black">{item.quantity}</span>
                              <button onClick={() => updateQuantity(item.productId, 1)} className="p-0.5 hover:text-[var(--accent-primary)]"><Plus className="w-3 h-3" /></button>
                           </div>
                           <button onClick={() => removeFromCart(item.productId)} className="p-1.5 text-red-500/50 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors">
                              <X className="w-4 h-4" />
                           </button>
                        </div>
                     </motion.div>
                   ))
                 )}
              </AnimatePresence>
           </div>

           <div className="p-5 bg-[rgb(var(--muted))]/30 border-t border-[rgb(var(--border))]/50 space-y-4">
              <div className="space-y-2">
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Pagamento</p>
                 <div className="grid grid-cols-3 gap-2">
                    <button 
                      onClick={() => setPaymentMethod('dinheiro')}
                      className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${paymentMethod === 'dinheiro' ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)] shadow-lg shadow-[var(--accent-primary)]/20' : 'bg-[rgb(var(--card))] border-[rgb(var(--border))] text-slate-400 hover:border-slate-500'}`}
                    >
                       <Banknote className="w-4 h-4 mb-1" />
                       <span className="text-[9px] font-bold">Dinheiro</span>
                    </button>
                    <button 
                      onClick={() => setPaymentMethod('cartao')}
                      className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${paymentMethod === 'cartao' ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)] shadow-lg shadow-[var(--accent-primary)]/20' : 'bg-[rgb(var(--card))] border-[rgb(var(--border))] text-slate-400 hover:border-slate-500'}`}
                    >
                       <CreditCard className="w-4 h-4 mb-1" />
                       <span className="text-[9px] font-bold">Cartão</span>
                    </button>
                    <button 
                      onClick={() => setPaymentMethod('pix')}
                      className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${paymentMethod === 'pix' ? 'bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-500/20' : 'bg-[rgb(var(--card))] border-[rgb(var(--border))] text-slate-400 hover:border-slate-500'}`}
                    >
                       <QrCode className="w-4 h-4 mb-1" />
                       <span className="text-[9px] font-bold">Pix</span>
                    </button>
                 </div>
              </div>

              <div className="flex items-center justify-between border-t border-[rgb(var(--border))]/30 pt-4">
                 <p className="text-xs font-bold text-slate-400 uppercase">Subtotal</p>
                 <p className="text-2xl font-black text-slate-100">{formatCurrency(cartTotal)}</p>
              </div>

              <button 
                 onClick={handleFinalizeSale}
                 disabled={cart.length === 0}
                 className="w-full py-4 rounded-2xl accent-gradient text-white font-black text-lg shadow-xl shadow-[var(--accent-primary)]/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:grayscale disabled:scale-100"
              >
                 FINALIZAR COMPRA
              </button>
           </div>
        </div>
      </div>
    </div>
  );
}
