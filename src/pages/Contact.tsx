import { motion } from 'motion/react';
import { Instagram, MessageCircle, MapPin, Phone, Clock } from 'lucide-react';
import { ADDRESS, INSTAGRAM_HANDLE, WHATSAPP_NUMBER, GOOGLE_MAPS_URL } from '../constants';

export default function Contact() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div className="text-center mb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="text-primary font-bold uppercase tracking-widest text-sm mb-4 block">Contato</span>
          <h1 className="text-4xl md:text-6xl font-serif font-bold text-primary mb-6">Fale Conosco</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg leading-relaxed">
            Estamos prontos para atender você. Escolha o canal de sua preferência.
          </p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-20">
        {/* WhatsApp */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-10 rounded-[2.5rem] shadow-xl border border-muted text-center flex flex-col items-center"
        >
          <div className="w-16 h-16 bg-[#25D366]/10 rounded-2xl flex items-center justify-center mb-6">
            <MessageCircle className="text-[#25D366] w-8 h-8" />
          </div>
          <h3 className="text-2xl font-serif font-bold mb-4">WhatsApp</h3>
          <p className="text-muted-foreground mb-8">Atendimento rápido e agendamento direto.</p>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-4 bg-[#25D366] text-white rounded-full font-bold shadow-lg hover:scale-105 transition-transform"
          >
            Falar no WhatsApp
          </a>
        </motion.div>

        {/* Instagram */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-10 rounded-[2.5rem] shadow-xl border border-muted text-center flex flex-col items-center"
        >
          <div className="w-16 h-16 bg-pink-50 rounded-2xl flex items-center justify-center mb-6">
            <Instagram className="text-pink-600 w-8 h-8" />
          </div>
          <h3 className="text-2xl font-serif font-bold mb-4">Instagram</h3>
          <p className="text-muted-foreground mb-8">Siga-nos para ver nossos trabalhos e novidades.</p>
          <a
            href={`https://instagram.com/${INSTAGRAM_HANDLE}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-4 bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600 text-white rounded-full font-bold shadow-lg hover:scale-105 transition-transform"
          >
            Ver no Instagram
          </a>
        </motion.div>

        {/* Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white p-10 rounded-[2.5rem] shadow-xl border border-muted"
        >
          <h3 className="text-2xl font-serif font-bold mb-8 text-center">Informações</h3>
          <ul className="space-y-6">
            <li className="flex items-start gap-4">
              <MapPin className="text-primary w-6 h-6 flex-shrink-0 mt-1" />
              <div>
                <p className="font-bold text-gray-900">Endereço</p>
                <p className="text-sm text-muted-foreground">{ADDRESS}</p>
              </div>
            </li>
            <li className="flex items-start gap-4">
              <Phone className="text-primary w-6 h-6 flex-shrink-0 mt-1" />
              <div>
                <p className="font-bold text-gray-900">Telefone</p>
                <p className="text-sm text-muted-foreground">(79) 9885-1465</p>
              </div>
            </li>
            <li className="flex items-start gap-4">
              <Clock className="text-primary w-6 h-6 flex-shrink-0 mt-1" />
              <div>
                <p className="font-bold text-gray-900">Horário</p>
                <p className="text-sm text-muted-foreground">Seg-Sex: 08h às 19h | Sáb: 08h às 18h</p>
              </div>
            </li>
          </ul>
        </motion.div>
      </div>

      {/* Map */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        className="rounded-[3rem] overflow-hidden shadow-2xl border-4 border-white h-[500px]"
      >
        <iframe
          src={GOOGLE_MAPS_URL}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title="Localização Belíssima Cosméticos"
        ></iframe>
      </motion.div>
    </div>
  );
}
