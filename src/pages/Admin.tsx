import React, { useState, useEffect } from 'react';
import { 
  signInWithPopup, 
  GoogleAuthProvider,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ADMIN_EMAILS } from '../constants';
import { motion } from 'motion/react';
import { Lock, AlertCircle, Scissors } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Admin() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const from = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (!authLoading && user && isAdmin) {
      navigate(from, { replace: true });
    }
  }, [user, isAdmin, authLoading, navigate, from]);

  if (authLoading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const checkAdminAndNavigate = async (user: any) => {
    const isEmailAdmin = user.email && ADMIN_EMAILS.includes(user.email);

    if (isEmailAdmin) {
      navigate(from, { replace: true });
    } else {
      await auth.signOut();
      setError("Acesso restrito. Este usuário não tem permissão de administrador.");
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await checkAdminAndNavigate(result.user);
    } catch (err) {
      console.error("Google login error:", err);
      setError("Erro ao realizar login com Google.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white rounded-[2.5rem] shadow-2xl border border-muted p-8 md:p-12 text-center"
      >
        <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl">
          <Lock className="text-white w-8 h-8" />
        </div>
        
        <h1 className="text-2xl font-serif font-bold text-primary mb-2 tracking-tight">Painel Administrativo</h1>
        <p className="text-muted-foreground mb-8 text-sm">
          Acesso exclusivo para administradores autorizados.
        </p>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-2xl text-xs flex items-center gap-2 text-left">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}

        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full py-4 bg-white text-gray-700 border border-muted rounded-2xl font-bold text-sm shadow-sm hover:border-primary hover:text-primary transition-all flex items-center justify-center gap-3"
        >
          <img src="https://www.google.com/favicon.ico" alt="Google" className="w-4 h-4" />
          {loading ? "Entrando..." : "Entrar com Google"}
        </button>
        
        <div className="mt-10 pt-6 border-t border-muted flex items-center justify-center gap-2 text-[10px] text-muted-foreground uppercase tracking-widest">
          <Scissors className="w-3 h-3" />
          <span>Belíssima Cosméticos</span>
        </div>
      </motion.div>
    </div>
  );
}
