import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Scissors, Calendar, Instagram, MessageCircle, MapPin } from 'lucide-react';
import { SERVICES, INSTAGRAM_HANDLE, ADDRESS } from '../constants';

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden bg-white">
        <div className="absolute inset-0 z-0 opacity-10">
          <img 
            src="https://picsum.photos/seed/beauty/1920/1080" 
            alt="Background" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="w-24 h-24 bg-primary rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl">
              <Scissors className="text-white w-12 h-12" />
            </div>
            <h1 className="text-5xl md:text-7xl font-serif font-bold text-primary mb-6 tracking-tight">
              Belíssima Cosméticos
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-10 font-sans max-w-2xl mx-auto leading-relaxed">
              Elegância, feminilidade e sofisticação em cada detalhe. 
              Sua beleza em mãos de quem entende de cuidado e estilo.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/agendamento"
                className="w-full sm:w-auto px-8 py-4 bg-primary text-white rounded-full font-bold text-lg shadow-xl hover:scale-105 transition-transform flex items-center justify-center gap-2"
              >
                <Calendar className="w-5 h-5" />
                Agendar agora
              </Link>
              <a
                href={`https://instagram.com/${INSTAGRAM_HANDLE}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-8 py-4 bg-white text-primary border-2 border-primary rounded-full font-bold text-lg shadow-lg hover:bg-primary hover:text-white transition-all flex items-center justify-center gap-2"
              >
                <Instagram className="w-5 h-5" />
                Ver no Instagram
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Services Highlight */}
      <section className="py-24 bg-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-serif font-bold text-primary mb-4">Nossos Serviços</h2>
            <div className="w-20 h-1 bg-primary mx-auto mb-6 rounded-full"></div>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Oferecemos uma gama completa de serviços para realçar sua beleza natural.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {SERVICES.slice(0, 3).map((service, index) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white p-8 rounded-3xl shadow-xl hover:shadow-2xl transition-shadow border border-muted"
              >
                <div className="w-12 h-12 bg-muted rounded-2xl flex items-center justify-center mb-6">
                  <Scissors className="text-primary w-6 h-6" />
                </div>
                <h3 className="text-xl font-serif font-bold text-gray-900 mb-3">{service.name}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                  {service.description}
                </p>
                <Link to="/servicos" className="text-primary font-bold text-sm hover:underline">
                  Saiba mais &rarr;
                </Link>
              </motion.div>
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Link to="/servicos" className="text-primary font-bold hover:underline">
              Ver todos os serviços
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 bg-primary rounded-[3rem] p-12 md:p-20 text-center text-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
             <img src="https://picsum.photos/seed/pattern/800/800" alt="Pattern" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>
          <div className="relative z-10">
            <h2 className="text-3xl md:text-5xl font-serif font-bold mb-6">Pronta para brilhar?</h2>
            <p className="text-lg md:text-xl mb-10 opacity-90 max-w-2xl mx-auto">
              Agende seu horário agora mesmo e receba um atendimento exclusivo com Leila Nascimento.
            </p>
            <Link
              to="/agendamento"
              className="inline-flex items-center gap-2 px-10 py-5 bg-white text-primary rounded-full font-bold text-xl shadow-2xl hover:scale-105 transition-transform"
            >
              <Calendar className="w-6 h-6" />
              Agendar agora
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
