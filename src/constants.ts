import { BusinessHours, Service } from './types';

export const BUSINESS_HOURS: Record<number, BusinessHours | null> = {
  0: null, // Sunday: Closed
  1: { open: '08:00', close: '19:00' }, // Monday
  2: { open: '08:00', close: '19:00' }, // Tuesday
  3: { open: '08:00', close: '19:00' }, // Wednesday
  4: { open: '08:00', close: '19:00' }, // Thursday
  5: { open: '08:00', close: '19:00' }, // Friday
  6: { open: '08:00', close: '18:00' }, // Saturday
};

export const SERVICES: Service[] = [
  { id: '1', name: 'Corte Feminino', description: 'Corte moderno e personalizado para realçar sua beleza.' },
  { id: '2', name: 'Escova e Hidratação', description: 'Tratamento completo para fios sedosos e brilhantes.' },
  { id: '3', name: 'Coloração', description: 'Técnicas avançadas de cor para um visual renovado.' },
  { id: '4', name: 'Penteados', description: 'Penteados elegantes para ocasiões especiais.' },
  { id: '5', name: 'Manicure e Pedicure', description: 'Cuidado completo para suas mãos e pés.' },
];

export const WHATSAPP_NUMBER = '5579998851465';
export const INSTAGRAM_HANDLE = 'belissimacosmeticos.aju';
export const GOOGLE_MAPS_URL = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3916.484218324424!2d-37.0784439!3d-10.9946859!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x71ab3792067713d%3A0x867828779838089c!2sAv.%20Jos%C3%A9%20Rodrigues%20Sobrinho%2C%201%20-%2017%20de%20Mar%C3%A7o%2C%20Aracaju%20-%20SE%2C%2049044-512!5e0!3m2!1spt-BR!2sbr!4v1711500000000!5m2!1spt-BR!2sbr';
export const ADDRESS = 'Av. José Rodrigues Sobrinho, (Bloco 2), N°1, 17 de Março, Aracaju, Brazil 49003160';

export const ADMIN_EMAILS = [
  'luanvinisilva93@gmail.com',
  'balissimacosmeticos.aju@gmail.com',
  'belissimacosmeticos.aju@gmail.com'
];
