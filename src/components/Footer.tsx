import { Instagram, MapPin, Phone, Mail } from 'lucide-react';
import { ADDRESS, INSTAGRAM_HANDLE, WHATSAPP_NUMBER } from '../constants';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-muted py-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Brand */}
          <div>
            <h3 className="text-xl font-serif font-bold text-primary mb-4">Belíssima Cosméticos</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Realçando sua beleza natural com elegância e sofisticação. 
              Especialistas em cuidados capilares e estética em Aracaju.
            </p>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-serif font-bold text-gray-900 mb-4">Contato</h4>
            <ul className="space-y-3">
              <li className="flex items-center text-sm text-muted-foreground">
                <Phone className="w-4 h-4 mr-2 text-primary" />
                (79) 9885-1465
              </li>
              <li className="flex items-center text-sm text-muted-foreground">
                <Instagram className="w-4 h-4 mr-2 text-primary" />
                @{INSTAGRAM_HANDLE}
              </li>
              <li className="flex items-start text-sm text-muted-foreground">
                <MapPin className="w-4 h-4 mr-2 mt-1 text-primary flex-shrink-0" />
                <span>{ADDRESS}</span>
              </li>
            </ul>
          </div>

          {/* Hours */}
          <div>
            <h4 className="font-serif font-bold text-gray-900 mb-4">Funcionamento</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex justify-between">
                <span>Segunda - Sexta</span>
                <span>08:00 - 19:00</span>
              </li>
              <li className="flex justify-between">
                <span>Sábado</span>
                <span>08:00 - 18:00</span>
              </li>
              <li className="flex justify-between text-primary font-medium">
                <span>Domingo</span>
                <span>Fechado</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-muted mt-12 pt-8 text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} Belíssima Cosméticos. Todos os direitos reservados.
        </div>
      </div>
    </footer>
  );
}
