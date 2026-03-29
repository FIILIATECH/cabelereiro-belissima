import { motion } from 'motion/react';
import { Scissors, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SERVICES } from '../constants';

export default function Services() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div className="text-center mb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="text-primary font-bold uppercase tracking-widest text-sm mb-4 block">Nossos Serviços</span>
          <h1 className="text-4xl md:text-6xl font-serif font-bold text-primary mb-6">Cuidados Exclusivos</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg leading-relaxed">
            Explore nossa lista de serviços profissionais e encontre o tratamento perfeito para você.
          </p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {SERVICES.map((service, index) => (
          <motion.div
            key={service.id}
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            whileHover={{ 
              scale: 1.05, 
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.15)",
              borderColor: "var(--color-primary)"
            }}
            transition={{ 
              delay: index * 0.1,
              type: "spring",
              stiffness: 300,
              damping: 20
            }}
            viewport={{ once: true }}
            className="group bg-white rounded-[2.5rem] p-10 shadow-xl transition-all border border-muted relative overflow-hidden cursor-default"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -mr-10 -mt-10 transition-transform group-hover:scale-110"></div>
            
            <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mb-8 group-hover:bg-primary transition-colors">
              <Scissors className="text-primary w-8 h-8 group-hover:text-white transition-colors" />
            </div>
            
            <h3 className="text-2xl font-serif font-bold text-gray-900 mb-4">{service.name}</h3>
            <p className="text-muted-foreground leading-relaxed mb-8">
              {service.description}
            </p>
            
            <div className="flex items-center justify-between mt-auto">
              <span className="text-primary font-serif font-bold text-lg">Sob consulta</span>
              <Link
                to="/agendamento"
                className="p-3 bg-primary text-white rounded-full shadow-lg hover:scale-110 transition-transform"
              >
                <Calendar className="w-5 h-5" />
              </Link>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Specialty Banner */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mt-32 bg-primary p-12 md:p-20 rounded-[3rem] text-white flex flex-col md:flex-row items-center gap-12 shadow-2xl"
      >
        <div className="flex-1 text-center md:text-left">
          <h2 className="text-3xl md:text-5xl font-serif font-bold mb-6">Tratamentos Personalizados</h2>
          <p className="text-lg opacity-90 mb-8 leading-relaxed">
            Cada cliente é única. Leila Nascimento realiza uma avaliação detalhada para recomendar os melhores tratamentos para o seu tipo de cabelo e estilo de vida.
          </p>
          <Link
            to="/agendamento"
            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-primary rounded-full font-bold shadow-xl hover:scale-105 transition-transform"
          >
            Agendar Avaliação
          </Link>
        </div>
        <div className="flex-shrink-0 w-full md:w-1/3">
          <img 
            src="https://picsum.photos/seed/hair/400/400" 
            alt="Hair Treatment" 
            className="rounded-3xl shadow-2xl w-full object-cover aspect-square"
            referrerPolicy="no-referrer"
          />
        </div>
      </motion.div>
    </div>
  );
}
