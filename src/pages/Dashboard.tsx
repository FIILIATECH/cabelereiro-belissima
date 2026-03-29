import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { collection, query, where, getDocs, deleteDoc, doc, updateDoc, orderBy, Timestamp, writeBatch, addDoc, onSnapshot, getCountFromServer } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { format, startOfDay, endOfDay, isAfter, parse, addDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale/pt-BR';
import { Calendar as CalendarIcon, Trash2, CheckCircle, XCircle, Filter, LogOut, User, Phone, Clock, Search, AlertCircle, X, Ban, Plus } from 'lucide-react';
import { cn } from '../lib/utils';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";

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
      phoneNumber: auth.currentUser?.phoneNumber,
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
  createdAt: any;
  publicSlotId?: string;
}

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<'appointments' | 'blocked'>('appointments');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [blockedDates, setBlockedDates] = useState<{id: string, date: string, reason?: string}[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState<Date | null>(null); // Default to null to show all upcoming
  const [searchTerm, setSearchTerm] = useState('');
  const [showPast, setShowPast] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{ id: string, publicSlotId?: string } | null>(null);
  
  // Block date state
  const [newBlockDate, setNewBlockDate] = useState<Date | null>(null);
  const [blockReason, setBlockReason] = useState('');
  const [dbStatus, setDbStatus] = useState<'checking' | 'connected' | 'error'>('checking');
  const [stats, setStats] = useState({
    today: 0,
    week: 0,
    month: 0,
    completed: 0
  });

  // Check DB Connection
  useEffect(() => {
    const checkConnection = async () => {
      try {
        const { getDocFromServer } = await import('firebase/firestore');
        await getDocFromServer(doc(db, '_health_check', 'status')).catch(() => {});
        setDbStatus('connected');
      } catch (err) {
        console.error("DB Connection check failed:", err);
        setDbStatus('error');
      }
    };
    checkConnection();
  }, []);

  const SkeletonCard = () => (
    <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-lg border border-muted animate-pulse">
      <div className="flex items-start gap-6">
        <div className="w-16 h-16 bg-muted rounded-2xl"></div>
        <div className="flex-1 space-y-3">
          <div className="h-6 bg-muted rounded-full w-1/3"></div>
          <div className="h-4 bg-muted rounded-full w-1/2"></div>
        </div>
      </div>
    </div>
  );

  const fetchStats = async () => {
    try {
      const today = format(new Date(), 'yyyy-MM-dd');
      const weekStart = format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd');
      const monthStart = format(startOfMonth(new Date()), 'yyyy-MM-dd');

      const [todaySnap, weekSnap, monthSnap, completedSnap] = await Promise.all([
        getCountFromServer(query(collection(db, 'appointments'), where('date', '==', today))),
        getCountFromServer(query(collection(db, 'appointments'), where('date', '>=', weekStart))),
        getCountFromServer(query(collection(db, 'appointments'), where('date', '>=', monthStart))),
        getCountFromServer(query(collection(db, 'appointments'), where('status', '==', 'completed')))
      ]);

      setStats({
        today: todaySnap.data().count,
        week: weekSnap.data().count,
        month: monthSnap.data().count,
        completed: completedSnap.data().count
      });
    } catch (err) {
      console.error("Error fetching stats:", err);
    }
  };

  useEffect(() => {
    let unsubscribeAppointments: () => void;
    let unsubscribeBlocked: () => void;

    const setupListeners = () => {
      setLoading(true);
      setError(null);

      // Appointments Listener
      let q = query(
        collection(db, 'appointments'),
        orderBy('date', 'desc'),
        orderBy('time', 'desc')
      );

      if (filterDate) {
        const dateStr = format(filterDate, 'yyyy-MM-dd');
        q = query(
          collection(db, 'appointments'),
          where('date', '==', dateStr),
          orderBy('time', 'desc')
        );
      }

      unsubscribeAppointments = onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Appointment[];

        const today = format(new Date(), 'yyyy-MM-dd');
        let filtered = data;
        
        if (!showPast && !filterDate) {
          filtered = data.filter(app => app.date >= today);
        }

        setAppointments(filtered);
        setLoading(false);
      }, (err) => {
        console.error("Error in appointments listener:", err);
        if (err.message.includes('index')) {
          setError("Erro de índice no Firestore. O administrador precisa criar os índices necessários no console do Firebase.");
        } else {
          setError("Erro ao carregar agendamentos em tempo real.");
        }
        setLoading(false);
      });

      // Blocked Dates Listener
      const blockQ = query(collection(db, 'blocked_dates'), orderBy('date', 'asc'));
      unsubscribeBlocked = onSnapshot(blockQ, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
        setBlockedDates(data);
      }, (err) => {
        console.error("Error in blocked dates listener:", err);
      });
    };

    setupListeners();
    fetchStats(); // Keep stats fetch separate or optimize it

    return () => {
      if (unsubscribeAppointments) unsubscribeAppointments();
      if (unsubscribeBlocked) unsubscribeBlocked();
    };
  }, [filterDate, showPast]);

  const handleBlockDate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlockDate) return;
    
    const dateStr = format(newBlockDate, 'yyyy-MM-dd');
    try {
      await addDoc(collection(db, 'blocked_dates'), {
        date: dateStr,
        reason: blockReason,
        createdAt: Timestamp.now()
      });
      setNewBlockDate(null);
      setBlockReason('');
      toast.success("Data bloqueada com sucesso!");
    } catch (err) {
      console.error("Error blocking date:", err);
      toast.error("Erro ao bloquear data.");
    }
  };

  const handleUnblockDate = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'blocked_dates', id));
      toast.success("Data desbloqueada!");
    } catch (err) {
      console.error("Error unblocking date:", err);
      toast.error("Erro ao desbloquear data.");
    }
  };

  const handleStatusUpdate = async (id: string, newStatus: 'completed' | 'cancelled', publicSlotId?: string) => {
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'appointments', id), { status: newStatus });
      
      // If cancelled, free up the slot
      if (newStatus === 'cancelled' && publicSlotId) {
        batch.delete(doc(db, 'public_slots', publicSlotId));
      }
      
      await batch.commit().catch(err => handleFirestoreError(err, OperationType.UPDATE, `appointments/${id}`));
      toast.success(`Status atualizado para: ${newStatus === 'completed' ? 'Concluído' : 'Cancelado'}`);
    } catch (err) {
      console.error("Error updating status:", err);
      toast.error("Erro ao atualizar status.");
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    const { id, publicSlotId } = confirmDelete;
    
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'appointments', id));
      
      if (publicSlotId) {
        batch.delete(doc(db, 'public_slots', publicSlotId));
      }
      
      await batch.commit().catch(err => handleFirestoreError(err, OperationType.DELETE, `appointments/${id}`));
      setConfirmDelete(null);
      toast.success("Agendamento excluído com sucesso.");
    } catch (err) {
      console.error("Error deleting appointment:", err);
      toast.error("Erro ao excluir agendamento.");
      setConfirmDelete(null);
    }
  };

  const handleLogout = async () => {
    await auth.signOut();
    window.location.href = '/admin';
  };

  const filteredAppointments = appointments.filter(app => 
    app.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    app.phone.includes(searchTerm)
  );

  return (
    <div className="min-h-screen bg-secondary/50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
          <div>
            <h1 className="text-4xl font-serif font-bold text-primary mb-2">Painel de Controle</h1>
            <p className="text-muted-foreground">Gerencie seus agendamentos e horários.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-white p-1 rounded-2xl border border-muted flex">
              <button
                onClick={() => setActiveTab('appointments')}
                className={cn(
                  "px-6 py-2 rounded-xl font-bold text-xs transition-all",
                  activeTab === 'appointments' ? "bg-primary text-white shadow-md" : "text-gray-500 hover:text-primary"
                )}
              >
                Agendamentos
              </button>
              <button
                onClick={() => setActiveTab('blocked')}
                className={cn(
                  "px-6 py-2 rounded-xl font-bold text-xs transition-all",
                  activeTab === 'blocked' ? "bg-primary text-white shadow-md" : "text-gray-500 hover:text-primary"
                )}
              >
                Bloquear Datas
              </button>
            </div>
            <div className={cn(
              "hidden sm:flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest border",
              dbStatus === 'connected' ? "bg-green-50 text-green-600 border-green-100" : 
              dbStatus === 'error' ? "bg-red-50 text-red-600 border-red-100" : 
              "bg-gray-50 text-gray-400 border-gray-100"
            )}>
              <div className={cn(
                "w-2 h-2 rounded-full",
                dbStatus === 'connected' ? "bg-green-500 animate-pulse" : 
                dbStatus === 'error' ? "bg-red-500" : "bg-gray-300"
              )} />
              {dbStatus === 'connected' ? "Banco Online" : 
               dbStatus === 'error' ? "Erro DB" : "Verificando..."}
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-6 py-3 bg-white text-red-600 border border-red-100 rounded-full font-bold shadow-sm hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sair
            </button>
          </div>
        </div>

        {/* Stats Panel */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-[2rem] shadow-lg border border-muted flex items-center gap-4"
          >
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
              <CalendarIcon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Hoje</p>
              <h3 className="text-2xl font-serif font-bold text-gray-900">{stats.today}</h3>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white p-6 rounded-[2rem] shadow-lg border border-muted flex items-center gap-4"
          >
            <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center">
              <Filter className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Esta Semana</p>
              <h3 className="text-2xl font-serif font-bold text-gray-900">{stats.week}</h3>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white p-6 rounded-[2rem] shadow-lg border border-muted flex items-center gap-4"
          >
            <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center">
              <User className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Este Mês</p>
              <h3 className="text-2xl font-serif font-bold text-gray-900">{stats.month}</h3>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white p-6 rounded-[2rem] shadow-lg border border-muted flex items-center gap-4"
          >
            <div className="w-12 h-12 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Concluídos</p>
              <h3 className="text-2xl font-serif font-bold text-gray-900">{stats.completed}</h3>
            </div>
          </motion.div>
        </div>

        {activeTab === 'appointments' ? (
          <>
            {/* Filters */}
            <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-muted mb-12">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-end">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                    <Filter className="w-4 h-4 text-primary" />
                    Filtrar por Data
                  </label>
                  <div className="relative">
                    <DatePicker
                      selected={filterDate}
                      onChange={(date) => setFilterDate(date)}
                      dateFormat="dd/MM/yyyy"
                      className="w-full px-6 py-4 rounded-2xl border border-muted focus:ring-2 focus:ring-primary outline-none"
                      placeholderText="Todas as datas"
                      isClearable
                      locale="pt-BR"
                    />
                  </div>
                </div>
                <div className="md:col-span-2 flex flex-col md:flex-row gap-8 items-end">
                  <div className="flex-1 w-full">
                    <label className="block text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                      <Search className="w-4 h-4 text-primary" />
                      Buscar Cliente
                    </label>
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Nome ou telefone..."
                      className="w-full px-6 py-4 rounded-2xl border border-muted focus:ring-2 focus:ring-primary outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-3 pb-4">
                    <button
                      onClick={() => setShowPast(!showPast)}
                      className={cn(
                        "px-6 py-3 rounded-xl font-bold text-xs transition-all border",
                        showPast 
                          ? "bg-primary text-white border-primary" 
                          : "bg-white text-gray-500 border-muted hover:border-primary hover:text-primary"
                      )}
                    >
                      {showPast ? "Ocultar Passados" : "Mostrar Passados"}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* List */}
            <div className="space-y-6">
              {loading ? (
                <div className="grid grid-cols-1 gap-6">
                  {[1, 2, 3, 4].map(i => <SkeletonCard key={i} />)}
                </div>
              ) : error ? (
                <div className="bg-red-50 p-12 rounded-[2.5rem] text-center text-red-600 border border-red-100">
                  <AlertCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="font-bold mb-2">Ops! Algo deu errado.</p>
                  <p className="text-sm opacity-80">{error}</p>
                  <button onClick={() => window.location.reload()} className="mt-6 text-primary font-bold underline">Recarregar página</button>
                </div>
              ) : filteredAppointments.length > 0 ? (
                <div className="grid grid-cols-1 gap-6">
                  <AnimatePresence>
                    {filteredAppointments.map((app) => (
                      <motion.div
                        key={app.id}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className={cn(
                          "bg-white p-6 md:p-8 rounded-[2.5rem] shadow-lg border border-muted flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all",
                          app.status === 'completed' && "opacity-60",
                          app.status === 'cancelled' && "bg-red-50/30 border-red-100"
                        )}
                      >
                        <div className="flex items-start gap-6">
                          <div className={cn(
                            "w-16 h-16 rounded-2xl flex flex-col items-center justify-center flex-shrink-0",
                            app.status === 'active' ? "bg-primary text-white" : "bg-muted text-muted-foreground"
                          )}>
                            <span className="text-xs font-bold uppercase">{format(parse(app.date, 'yyyy-MM-dd', new Date()), 'MMM', { locale: ptBR })}</span>
                            <span className="text-xl font-serif font-bold">{format(parse(app.date, 'yyyy-MM-dd', new Date()), 'dd')}</span>
                          </div>
                          
                          <div className="space-y-2">
                            <div className="flex items-center gap-3">
                              <h3 className="text-xl font-serif font-bold text-gray-900">{app.clientName}</h3>
                              <span className={cn(
                                "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                                app.status === 'active' ? "bg-blue-100 text-blue-600" :
                                app.status === 'completed' ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
                              )}>
                                {app.status === 'active' ? 'Ativo' : app.status === 'completed' ? 'Concluído' : 'Cancelado'}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1.5">
                                <Clock className="w-4 h-4 text-primary" />
                                {app.time}
                              </span>
                              <span className="flex items-center gap-1.5">
                                <Phone className="w-4 h-4 text-primary" />
                                {app.phone}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 md:border-l md:border-muted md:pl-8">
                          {app.status === 'active' && (
                            <>
                              <button
                                onClick={() => handleStatusUpdate(app.id, 'completed', app.publicSlotId)}
                                className="p-3 bg-green-50 text-green-600 rounded-2xl hover:bg-green-600 hover:text-white transition-all shadow-sm"
                                title="Marcar como concluído"
                              >
                                <CheckCircle className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => handleStatusUpdate(app.id, 'cancelled', app.publicSlotId)}
                                className="p-3 bg-red-50 text-red-600 rounded-2xl hover:bg-red-600 hover:text-white transition-all shadow-sm"
                                title="Cancelar agendamento"
                              >
                                <XCircle className="w-5 h-5" />
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => setConfirmDelete({ id: app.id, publicSlotId: app.publicSlotId })}
                            className="p-3 bg-gray-50 text-gray-400 rounded-2xl hover:bg-gray-900 hover:text-white transition-all shadow-sm"
                            title="Excluir registro"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="bg-white p-12 md:p-24 rounded-[3rem] text-center border border-muted shadow-xl">
                  <CalendarIcon className="w-16 h-16 mx-auto mb-6 text-muted-foreground/20" />
                  <h3 className="text-2xl font-serif font-bold text-gray-900 mb-3">Nenhum agendamento encontrado</h3>
                  <p className="text-muted-foreground max-w-md mx-auto mb-8">
                    {searchTerm || filterDate || !showPast 
                      ? "Não encontramos agendamentos com os filtros atuais. Tente mudar a data ou buscar por outro nome."
                      : "Ainda não há agendamentos registrados no sistema. Divulgue seu link para começar a receber clientes!"}
                  </p>
                  {(searchTerm || filterDate || !showPast) && (
                    <button 
                      onClick={() => {
                        setSearchTerm('');
                        setFilterDate(null);
                        setShowPast(true);
                      }}
                      className="px-8 py-3 bg-primary/10 text-primary rounded-full font-bold hover:bg-primary hover:text-white transition-all"
                    >
                      Limpar todos os filtros
                    </button>
                  )}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Block Form */}
            <div className="lg:col-span-1">
              <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-muted sticky top-24">
                <h2 className="text-2xl font-serif font-bold text-primary mb-6 flex items-center gap-3">
                  <Ban className="w-6 h-6" />
                  Bloquear Nova Data
                </h2>
                <form onSubmit={handleBlockDate} className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3">Selecione a Data</label>
                    <DatePicker
                      selected={newBlockDate}
                      onChange={(date) => setNewBlockDate(date)}
                      dateFormat="dd/MM/yyyy"
                      minDate={new Date()}
                      className="w-full px-6 py-4 rounded-2xl border border-muted focus:ring-2 focus:ring-primary outline-none"
                      placeholderText="Escolha o dia"
                      required
                      locale="pt-BR"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3">Motivo (Opcional)</label>
                    <input
                      type="text"
                      value={blockReason}
                      onChange={(e) => setBlockReason(e.target.value)}
                      placeholder="Ex: Feriado, Folga..."
                      className="w-full px-6 py-4 rounded-2xl border border-muted focus:ring-2 focus:ring-primary outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-4 bg-primary text-white rounded-2xl font-bold shadow-lg hover:scale-[1.02] transition-transform flex items-center justify-center gap-2"
                  >
                    <Plus className="w-5 h-5" />
                    Bloquear Data
                  </button>
                </form>
              </div>
            </div>

            {/* Blocked Dates List */}
            <div className="lg:col-span-2 space-y-6">
              {blockedDates.length > 0 ? (
                blockedDates.map((block) => (
                  <div key={block.id} className="bg-white p-6 rounded-[2rem] shadow-md border border-muted flex items-center justify-between">
                    <div className="flex items-center gap-6">
                      <div className="w-14 h-14 bg-red-50 text-red-600 rounded-2xl flex flex-col items-center justify-center">
                        <span className="text-[10px] font-bold uppercase">{format(parse(block.date, 'yyyy-MM-dd', new Date()), 'MMM', { locale: ptBR })}</span>
                        <span className="text-lg font-serif font-bold">{format(parse(block.date, 'yyyy-MM-dd', new Date()), 'dd')}</span>
                      </div>
                      <div>
                        <h3 className="font-serif font-bold text-gray-900">
                          {format(parse(block.date, 'yyyy-MM-dd', new Date()), "EEEE, dd 'de' MMMM", { locale: ptBR })}
                        </h3>
                        {block.reason && <p className="text-sm text-muted-foreground">{block.reason}</p>}
                      </div>
                    </div>
                    <button
                      onClick={() => handleUnblockDate(block.id)}
                      className="p-3 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                      title="Desbloquear data"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="bg-white p-24 rounded-[3rem] text-center border border-muted shadow-xl">
                  <Ban className="w-16 h-16 mx-auto mb-6 text-muted opacity-20" />
                  <h3 className="text-2xl font-serif font-bold text-gray-900 mb-2">Nenhuma data bloqueada</h3>
                  <p className="text-muted-foreground">Todas as datas estão disponíveis para agendamento.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl border border-muted">
            <div className="flex items-center gap-4 text-red-600 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-red-100 flex items-center justify-center">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-serif font-bold">Confirmar Exclusão</h2>
            </div>
            <p className="text-muted-foreground mb-8">
              Tem certeza que deseja excluir este agendamento? Esta ação não pode ser desfeita e o horário ficará disponível novamente.
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 px-6 py-4 rounded-2xl font-bold bg-muted hover:bg-muted/80 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 px-6 py-4 rounded-2xl font-bold bg-red-600 text-white hover:bg-red-700 transition-colors shadow-lg shadow-red-200"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
