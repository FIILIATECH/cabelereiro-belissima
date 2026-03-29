export interface Appointment {
  id?: string;
  clientName: string;
  phone: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  status: 'active' | 'completed' | 'cancelled';
  createdAt: Date;
}

export interface BlockedSlot {
  id?: string;
  date: string;
  time: string;
  reason?: string;
}

export interface BusinessHours {
  open: string; // HH:mm
  close: string; // HH:mm
}

export interface Service {
  id: string;
  name: string;
  description: string;
  price?: string;
}
