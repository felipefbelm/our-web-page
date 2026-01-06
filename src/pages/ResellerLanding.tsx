import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ResellerAppLayout } from '@/components/reseller/ResellerAppLayout';
import { useResellerBotContext } from '@/hooks/useResellerBot';

/**
 * Página de landing para revendedores
 * URL: /r/:username
 * 
 * Salva o username do revendedor no sessionStorage e renderiza o MiniApp
 */
const ResellerLanding = () => {
  const { username } = useParams<{ username: string }>();
  const { isLoading, botConfig, error } = useResellerBotContext();

  useEffect(() => {
    if (username) {
      // Salva o username do revendedor no sessionStorage
      sessionStorage.setItem('reseller_bot_username', username);
      console.log('Reseller bot username saved:', username);
    }
  }, [username]);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-4">
        <div className="relative">
          <div className="w-12 h-12 rounded-full border-2 border-white/10 border-t-blue-500 animate-spin" />
          <div className="absolute inset-0 w-12 h-12 rounded-full bg-blue-500/20 blur-xl" />
        </div>
        <p className="text-white/40 text-sm">Carregando...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-4 p-6">
        <div className="text-red-400 text-center">
          <p className="text-lg font-medium">Erro ao carregar</p>
          <p className="text-sm text-white/40 mt-2">{error}</p>
        </div>
      </div>
    );
  }

  // Bot not found
  if (!botConfig && !isLoading) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-4 p-6">
        <div className="text-white/60 text-center">
          <p className="text-lg font-medium">Bot não encontrado</p>
          <p className="text-sm text-white/40 mt-2">
            O bot @{username} não está disponível ou não foi aprovado.
          </p>
        </div>
      </div>
    );
  }

  // Render the reseller MiniApp
  return <ResellerAppLayout />;
};

export default ResellerLanding;
