import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { collection, query, where, getDocs, orderBy, Timestamp, onSnapshot } from 'firebase/firestore';
import { toast } from 'sonner';
import { db, auth, googleProvider } from '../firebase';
import { signInWithPopup } from 'firebase/auth';
import { useAuth } from '../contexts/AuthContext';
import { format, parse, isAfter } from 'date-fns';
import { ptBR } from 'date-fns/locale/pt-BR';
import { Calendar as CalendarIcon, Clock, Scissors, LogOut, User, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { cn } from '../lib/utils';
import LoadingSpinner from '../components/LoadingSpinner';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: any;
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

interface Appointment {
  id: string;
  clientName: string;
  phone: string;
  date: string;
  time: string;
  status: 'active' | 'completed' | 'cancelled';
  serviceId: string;
  serviceName: string;
}

export default function CustomerDashboard() {
  const { user, loading: authLoading } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let unsubscribe: () => void;

    if (user) {
      setLoading(true);
      setError(null);

      const q = query(
        collection(db, 'appointments'),
        where('userId', '==', user.uid),
        orderBy('date', 'desc'),
        orderBy('time', 'desc')
      );

      unsubscribe = onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Appointment[];
        setAppointments(data);
        setLoading(false);
      }, (err) => {
        console.error("Error in customer appointments listener:", err);
        if (err.message.includes('index')) {
          setError("Erro de índice no Firestore. Por favor, entre em contato com o suporte.");
        } else {
          setError("Erro ao carregar seu histórico.");
        }
        setLoading(false);
      });
    }

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [user]);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      toast.success("Bem-vinda de volta!");
    } catch (err) {
      console.error("Login error:", err);
      toast.error("Erro ao realizar login.");
    }
  };

  const handleLogout = async () => {
    await auth.signOut();
    toast.info("Você saiu da sua conta.");
  };

  const SkeletonItem = () => (
    <div className="p-6 rounded-3xl border border-muted bg-white animate-pulse">
      <div className="flex items-center gap-5">
        <div className="w-14 h-14 bg-muted rounded-2xl"></div>
        <div className="flex-1 space-y-2">
          <div className="h-5 bg-muted rounded-full w-1/2"></div>
          <div className="h-4 bg-muted rounded-full w-1/3"></div>
        </div>
      </div>
    </div>
  );

  if (authLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white rounded-[2.5rem] shadow-2xl border border-muted p-10 text-center"
        >
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-8">
            <User className="text-primary w-10 h-10" />
          </div>
          <h1 className="text-3xl font-serif font-bold text-primary mb-4">Minha Conta</h1>
          <p className="text-muted-foreground mb-10 leading-relaxed">
            Acesse seu histórico de agendamentos e gerencie seus horários de forma simples.
          </p>
          <button
            onClick={handleLogin}
            className="w-full py-4 bg-white text-gray-700 border border-muted rounded-2xl font-bold text-sm shadow-sm hover:border-primary hover:text-primary transition-all flex items-center justify-center gap-3"
          >
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-4 h-4" />
            Entrar com Google
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full border-2 border-primary p-1">
            <img 
              src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} 
              alt={user.displayName || 'Usuário'} 
              className="w-full h-full rounded-full object-cover"
            />
          </div>
          <div>
            <h1 className="text-3xl font-serif font-bold text-primary">Olá, {user.displayName?.split(' ')[0]}!</h1>
            <p className="text-muted-foreground">Bem-vinda à sua área exclusiva.</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-6 py-3 bg-white text-red-600 border border-red-100 rounded-full font-bold shadow-sm hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sair
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <div className="bg-white rounded-[2.5rem] shadow-xl border border-muted overflow-hidden">
          <div className="p-8 border-b border-muted bg-muted/30">
            <h2 className="text-xl font-serif font-bold text-primary flex items-center gap-3">
              <CalendarIcon className="w-5 h-5" />
              Seus Agendamentos
            </h2>
          </div>

          <div className="p-8">
            {loading ? (
              <div className="space-y-6">
                {[1, 2, 3].map(i => <SkeletonItem key={i} />)}
              </div>
            ) : appointments.length > 0 ? (
              <div className="space-y-6">
                {appointments.map((app) => (
                  <div 
                    key={app.id}
                    className={cn(
                      "p-6 rounded-3xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4",
                      app.status === 'active' ? "bg-white border-muted shadow-sm" : "bg-muted/20 border-transparent opacity-70"
                    )}
                  >
                    <div className="flex items-center gap-5">
                      <div className={cn(
                        "w-14 h-14 rounded-2xl flex flex-col items-center justify-center flex-shrink-0",
                        app.status === 'active' ? "bg-primary text-white" : "bg-muted text-muted-foreground"
                      )}>
                        <span className="text-[10px] font-bold uppercase">{format(parse(app.date, 'yyyy-MM-dd', new Date()), 'MMM', { locale: ptBR })}</span>
                        <span className="text-lg font-serif font-bold">{format(parse(app.date, 'yyyy-MM-dd', new Date()), 'dd')}</span>
                      </div>
                      <div>
                        <h3 className="font-serif font-bold text-gray-900">{app.serviceName}</h3>
                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-primary" />
                            {app.time}
                          </span>
                          <span className={cn(
                            "flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase",
                            app.status === 'active' ? "bg-blue-50 text-blue-600" :
                            app.status === 'completed' ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
                          )}>
                            {app.status === 'active' ? 'Agendado' : app.status === 'completed' ? 'Realizado' : 'Cancelado'}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {app.status === 'active' && (
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span className="text-xs font-bold text-green-600">Confirmado</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Scissors className="w-12 h-12 mx-auto mb-4 text-muted opacity-30" />
                <p className="text-muted-foreground mb-6">Você ainda não possui agendamentos.</p>
                <a 
                  href="/agendamento" 
                  className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-white rounded-2xl font-bold shadow-lg hover:scale-105 transition-transform"
                >
                  Agendar Agora
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <div className="mt-12 text-center">
        <p className="text-xs text-muted-foreground uppercase tracking-widest flex items-center justify-center gap-2">
          <Scissors className="w-3 h-3" />
          Belíssima Cosméticos
        </p>
      </div>
    </div>
  );
}
