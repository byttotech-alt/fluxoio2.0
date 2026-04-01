import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, ArrowLeft, Sparkles, Loader2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

const forgotSchema = z.object({
  email: z.string().email('E-mail inválido'),
});

type ForgotForm = z.infer<typeof forgotSchema>;

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const { resetPassword } = useAuth();

  const { register, handleSubmit, formState: { errors } } = useForm<ForgotForm>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (data: ForgotForm) => {
    setIsLoading(true);
    const { error } = await resetPassword(data.email);
    setIsLoading(false);
    if (error) {
      toast.error('Erro', { description: error.message });
    } else {
      setSent(true);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-[rgb(var(--background))]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center accent-gradient">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="text-2xl font-bold accent-text">Fluxio</span>
        </div>

        {sent ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-8">
            <CheckCircle2 className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--accent-primary)' }} />
            <h2 className="text-2xl font-bold mb-2">E-mail enviado!</h2>
            <p className="text-[rgb(var(--muted-foreground))] mb-6">
              Verifique sua caixa de entrada e siga as instruções para redefinir sua senha.
            </p>
            <Link to="/auth/login" className="inline-flex items-center gap-2 text-sm font-semibold hover:underline" style={{ color: 'var(--accent-primary)' }}>
              <ArrowLeft className="w-4 h-4" /> Voltar para o login
            </Link>
          </motion.div>
        ) : (
          <>
            <h2 className="text-2xl font-bold mb-2">Esqueceu sua senha?</h2>
            <p className="text-[rgb(var(--muted-foreground))] mb-8">
              Informe seu e-mail e enviaremos um link para redefinir sua senha.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">E-mail</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
                  <input
                    {...register('email')}
                    type="email"
                    placeholder="seu@email.com"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] transition-all"
                  />
                </div>
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
              </div>

              <button type="submit" disabled={isLoading}
                className="w-full py-3 rounded-xl text-white font-semibold text-sm accent-gradient hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2">
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                {isLoading ? 'Enviando...' : 'Enviar link de redefinição'}
              </button>
            </form>

            <p className="text-sm text-center mt-6">
              <Link to="/auth/login" className="inline-flex items-center gap-1 text-[rgb(var(--muted-foreground))] hover:text-[rgb(var(--foreground))]">
                <ArrowLeft className="w-3 h-3" /> Voltar para o login
              </Link>
            </p>
          </>
        )}
      </motion.div>
    </div>
  );
}
