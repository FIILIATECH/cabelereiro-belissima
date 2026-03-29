import { motion } from 'motion/react';
import { Scissors, Heart, Sparkles } from 'lucide-react';

export default function About() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="relative">
            <img 
              src="https://picsum.photos/seed/leila/600/800" 
              alt="Leila Nascimento" 
              className="rounded-[3rem] shadow-2xl w-full object-cover aspect-[3/4]"
              referrerPolicy="no-referrer"
            />
            <div className="absolute -bottom-8 -right-8 bg-white p-8 rounded-3xl shadow-xl border border-muted hidden md:block">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                  <Heart className="text-white w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Especialista</p>
                  <p className="text-lg font-serif font-bold text-primary">Leila Nascimento</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <span className="text-primary font-bold uppercase tracking-widest text-sm mb-4 block">Nossa História</span>
          <h1 className="text-4xl md:text-6xl font-serif font-bold text-primary mb-8 leading-tight">
            Beleza que vem de dentro, realçada por fora.
          </h1>
          
          <div className="space-y-6 text-muted-foreground leading-relaxed">
            <p>
              A Belíssima Cosméticos nasceu do sonho de Leila Nascimento em criar um espaço onde cada mulher pudesse se sentir única, valorizada e verdadeiramente belíssima.
            </p>
            <p>
              Localizada no coração de Aracaju, nossa loja e salão combinam os melhores produtos do mercado com técnicas exclusivas de cabeleireira e estética. Nosso compromisso vai além da estética; buscamos proporcionar uma experiência de bem-estar e renovação da autoestima.
            </p>
            <p>
              Com anos de experiência no mercado da beleza, Leila Nascimento lidera nossa equipe com paixão e dedicação, garantindo que cada atendimento seja personalizado para as necessidades e desejos de nossas clientes.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 mt-12">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center flex-shrink-0">
                <Sparkles className="text-primary w-5 h-5" />
              </div>
              <div>
                <h4 className="font-serif font-bold text-gray-900">Qualidade</h4>
                <p className="text-xs text-muted-foreground">Produtos premium e técnicas modernas.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center flex-shrink-0">
                <Scissors className="text-primary w-5 h-5" />
              </div>
              <div>
                <h4 className="font-serif font-bold text-gray-900">Expertise</h4>
                <p className="text-xs text-muted-foreground">Profissionais altamente qualificados.</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
