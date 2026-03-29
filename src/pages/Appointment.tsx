import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import DatePicker, { registerLocale } from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { ptBR } from 'date-fns/locale/pt-BR';
import { format, addHours, startOfDay, isBefore, isAfter, parse, getDay, setHours, setMinutes } from 'date-fns';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { collection, query, where, getDocs, addDoc, Timestamp, writeBatch, doc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { BUSINESS_HOURS, WHATSAPP_NUMBER } from '../constants';
import { Calendar as CalendarIcon, Clock, User, Phone, CheckCircle, AlertCircle, MessageCircle } from 'lucide-react';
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
      phoneNumber: auth.currentUser?.phoneNumber,
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

registerLocale('pt-BR', ptBR);

const bookingSchema = z.object({
  name: z.string().min(3, "O nome deve ter pelo menos 3 caracteres").max(50, "Nome muito longo"),
  phone: z.string().min(10, "Telefone inválido").max(15, "Telefone muito longo"),
});

type BookingFormData = z.infer<typeof bookingSchema>;

export default function Appointment() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [blockedDates, setBlockedDates] = useState<string[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [bookingMessage, setBookingMessage] = useState('');
  const [bookedName, setBookedName] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema)
  });

  // Fetch blocked dates
  useEffect(() => {
    const fetchBlockedDates = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'blocked_dates'));
        const dates = querySnapshot.docs.map(doc => doc.data().date);
        setBlockedDates(dates);
      } catch (err) {
        console.error("Error fetching blocked dates:", err);
      }
    };
    fetchBlockedDates();
  }, []);

  // Generate slots for the selected date
  useEffect(() => {
    const fetchAvailability = async () => {
      setLoading(true);
      setSelectedSlot(null);
      
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      
      // Check if date is blocked
      if (blockedDates.includes(dateStr)) {
        setAvailableSlots([]);
        setLoading(false);
        return;
      }

      const dayOfWeek = getDay(selectedDate);
      const hours = BUSINESS_HOURS[dayOfWeek];
      
      if (!hours) {
        setAvailableSlots([]);
        setLoading(false);
        return;
      }

      try {
        // Fetch existing appointments for this date via public_slots
        const q = query(
          collection(db, 'public_slots'),
          where('date', '==', dateStr)
        );
        const querySnapshot = await getDocs(q).catch(err => handleFirestoreError(err, OperationType.LIST, 'public_slots'));
        if (!querySnapshot) return;
        const bookedSlots = querySnapshot.docs.map(doc => doc.data().time);

        // Fetch manual blocks (from blocked_slots collection - legacy or specific times)
        const blockQ = query(
          collection(db, 'blocked_slots'),
          where('date', '==', dateStr)
        );
        const blockSnapshot = await getDocs(blockQ).catch(err => handleFirestoreError(err, OperationType.LIST, 'blocked_slots'));
        if (!blockSnapshot) return;
        const manualBlocks = blockSnapshot.docs.map(doc => doc.data().time);

        const allBlocked = [...bookedSlots, ...manualBlocks];

        // Generate 1-hour slots
        const slots: string[] = [];
        const [openHour, openMin] = hours.open.split(':').map(Number);
        const [closeHour, closeMin] = hours.close.split(':').map(Number);
        
        let current = setMinutes(setHours(startOfDay(selectedDate), openHour), openMin);
        const end = setMinutes(setHours(startOfDay(selectedDate), closeHour), closeMin);

        const now = new Date();

        while (isBefore(current, end)) {
          const slotTime = format(current, 'HH:mm');
          
          // Check if slot is in the past (for today)
          const isPast = isBefore(current, now) && format(selectedDate, 'yyyy-MM-dd') === format(now, 'yyyy-MM-dd');
          
          if (!allBlocked.includes(slotTime) && !isPast) {
            slots.push(slotTime);
          }
          current = addHours(current, 1);
        }

        setAvailableSlots(slots);
      } catch (err) {
        console.error("Error fetching availability:", err);
        toast.error("Erro ao carregar horários. Tente novamente.");
      } finally {
        setLoading(false);
      }
    };

    fetchAvailability();
  }, [selectedDate, blockedDates]);

  const handleBooking = async (data: BookingFormData) => {
    if (!selectedSlot) {
      toast.error("Por favor, selecione um horário.");
      return;
    }

    setLoading(true);
    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      
      // Double check availability before saving
      const q = query(
        collection(db, 'public_slots'),
        where('date', '==', dateStr),
        where('time', '==', selectedSlot)
      );
      const checkSnapshot = await getDocs(q);
      
      if (!checkSnapshot.empty) {
        toast.error("Este horário já foi reservado por outra pessoa. Escolha outro.");
        setLoading(false);
        return;
      }

      // Save to Firestore using a batch to ensure both private and public records are created
      const batch = writeBatch(db);
      
      // 1. Public slot (no PII) - create first to get ID
      const publicSlotRef = doc(collection(db, 'public_slots'));
      batch.set(publicSlotRef, {
        date: dateStr,
        time: selectedSlot
      });

      // 2. Private appointment
      const appointmentRef = doc(collection(db, 'appointments'));
      batch.set(appointmentRef, {
        clientName: data.name,
        phone: data.phone,
        date: dateStr,
        time: selectedSlot,
        status: 'active',
        createdAt: Timestamp.now(),
        publicSlotId: publicSlotRef.id, // Store reference for cleanup
        userId: auth.currentUser?.uid || null // Store user ID if logged in
      });

      await batch.commit();

      // Success!
      const message = `Olá! Meu agendamento foi confirmado para o dia ${format(selectedDate, 'dd/MM/yyyy')} às ${selectedSlot}. Nome: ${data.name}. Aguardo você 💖`;
      setBookingMessage(message);
      setBookedName(data.name);
      setStep(3);
      toast.success("Agendamento confirmado com sucesso!");
    } catch (err) {
      console.error("Error booking appointment:", err);
      toast.error("Erro ao confirmar agendamento. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-serif font-bold text-primary mb-4">Agendamento Online</h1>
        <p className="text-muted-foreground">Escolha a melhor data e horário para seu atendimento.</p>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-2xl border border-muted overflow-hidden">
        {/* Progress Bar */}
        <div className="flex border-b border-muted">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={cn(
                "flex-1 py-4 text-center text-sm font-bold transition-colors",
                step === s ? "bg-primary text-white" : "text-muted-foreground bg-muted/30"
              )}
            >
              Passo {s}
            </div>
          ))}
        </div>

        <div className="p-8 md:p-12">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  {/* Calendar */}
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                      <CalendarIcon className="w-4 h-4 text-primary" />
                      1. Selecione uma data
                    </label>
                    <DatePicker
                      selected={selectedDate}
                      onChange={(date) => setSelectedDate(date || new Date())}
                      inline
                      minDate={new Date()}
                      locale="pt-BR"
                      filterDate={(date) => {
                        const dateStr = format(date, 'yyyy-MM-dd');
                        return getDay(date) !== 0 && !blockedDates.includes(dateStr);
                      }} // Block Sundays and manually blocked dates
                    />
                  </div>

                  {/* Slots */}
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-primary" />
                      2. Escolha um horário disponível
                    </label>
                    
                    {loading ? (
                      <div className="flex items-center justify-center h-48">
                        <LoadingSpinner size="md" />
                      </div>
                    ) : availableSlots.length > 0 ? (
                      <div className="grid grid-cols-3 gap-3">
                        {availableSlots.map((slot) => (
                          <button
                            key={slot}
                            onClick={() => setSelectedSlot(slot)}
                            className={cn(
                              "py-4 rounded-2xl text-sm font-bold transition-all border-2",
                              selectedSlot === slot
                                ? "bg-primary text-white border-primary shadow-xl scale-110 z-10"
                                : "bg-white text-gray-700 border-muted hover:border-primary hover:text-primary hover:scale-105"
                            )}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-48 text-center text-muted-foreground bg-muted/20 rounded-2xl p-6">
                        <AlertCircle className="w-8 h-8 mb-2 opacity-50" />
                        <p>Nenhum horário disponível para esta data.</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end pt-8">
                  <button
                    disabled={!selectedSlot}
                    onClick={() => setStep(2)}
                    className="px-10 py-4 bg-primary text-white rounded-full font-bold shadow-xl disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 transition-transform"
                  >
                    Próximo Passo
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-md mx-auto"
              >
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-serif font-bold text-primary">Seus Dados</h3>
                  <p className="text-muted-foreground">Preencha para confirmar seu agendamento.</p>
                  <div className="mt-4 p-4 bg-muted rounded-2xl inline-block">
                    <p className="text-sm font-bold text-primary">
                      {format(selectedDate, "dd 'de' MMMM", { locale: ptBR })} às {selectedSlot}
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSubmit(handleBooking)} className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                      <User className="w-4 h-4 text-primary" />
                      Nome Completo
                    </label>
                    <input
                      {...register('name')}
                      type="text"
                      className={cn(
                        "w-full px-6 py-4 rounded-2xl border bg-white focus:ring-2 focus:ring-primary outline-none transition-all",
                        errors.name ? "border-red-500 focus:ring-red-200" : "border-muted"
                      )}
                      placeholder="Como podemos te chamar?"
                    />
                    {errors.name && <p className="mt-1 text-xs text-red-500 font-medium">{errors.name.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                      <Phone className="w-4 h-4 text-primary" />
                      Telefone / WhatsApp
                    </label>
                    <input
                      {...register('phone')}
                      type="tel"
                      className={cn(
                        "w-full px-6 py-4 rounded-2xl border bg-white focus:ring-2 focus:ring-primary outline-none transition-all",
                        errors.phone ? "border-red-500 focus:ring-red-200" : "border-muted"
                      )}
                      placeholder="(79) 00000-0000"
                    />
                    {errors.phone && <p className="mt-1 text-xs text-red-500 font-medium">{errors.phone.message}</p>}
                  </div>

                  <div className="flex gap-4 pt-4">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="flex-1 py-4 bg-muted text-gray-700 rounded-full font-bold hover:bg-gray-200 transition-colors"
                    >
                      Voltar
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-[2] py-4 bg-primary text-white rounded-full font-bold shadow-xl hover:scale-105 transition-transform disabled:opacity-50"
                    >
                      {loading ? "Confirmando..." : "Confirmar Agendamento"}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12"
              >
                <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8">
                  <CheckCircle className="text-green-600 w-12 h-12" />
                </div>
                <h2 className="text-3xl font-serif font-bold text-primary mb-4">Agendamento Confirmado!</h2>
                <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
                  Tudo certo, {bookedName.split(' ')[0]}! Seu horário para o dia {format(selectedDate, 'dd/MM')} às {selectedSlot} foi reservado.
                </p>
                <div className="bg-muted p-6 rounded-[2rem] mb-10 max-w-sm mx-auto text-sm text-muted-foreground">
                  <p className="font-bold text-primary mb-2">Lembrete:</p>
                  <p>Por favor, chegue com 10 minutos de antecedência. Aguardamos você 💖</p>
                </div>
                <div className="flex flex-col gap-4 max-w-sm mx-auto">
                  <button
                    onClick={() => window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(bookingMessage)}`, '_blank')}
                    className="w-full py-5 bg-[#25D366] text-white rounded-2xl font-bold shadow-xl flex items-center justify-center gap-3 scale-105 transition-transform hover:scale-110 active:scale-95"
                  >
                    <MessageCircle className="w-6 h-6" />
                    Confirmar no WhatsApp
                  </button>
                  <p className="text-xs text-muted-foreground">
                    * Clique no botão acima para enviar os detalhes do seu agendamento.
                  </p>
                  <button
                    onClick={() => window.location.href = '/'}
                    className="w-full py-4 bg-white text-primary border-2 border-primary rounded-full font-bold"
                  >
                    Voltar para o Início
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
