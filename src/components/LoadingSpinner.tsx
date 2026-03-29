import * as React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Scissors, Wind, Sparkles, Heart } from 'lucide-react';

const icons = [
  { Icon: Scissors, color: 'text-primary' },
  { Icon: Wind, color: 'text-blue-500' },
  { Icon: Sparkles, color: 'text-yellow-500' },
  { Icon: Heart, color: 'text-rose-500' },
];

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function LoadingSpinner({ size = 'md', className = '' }: LoadingSpinnerProps) {
  const [index, setIndex] = React.useState(0);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % icons.length);
    }, 800);
    return () => clearInterval(timer);
  }, []);

  const sizeClasses = {
    sm: 'h-6 w-6',
    md: 'h-12 w-12',
    lg: 'h-20 w-20',
  };

  const CurrentIcon = icons[index].Icon;

  return (
    <div className={`flex flex-col items-center justify-center gap-4 ${className}`}>
      <div className={`relative ${sizeClasses[size]}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.5, rotate: -45 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 1.5, rotate: 45 }}
            transition={{ duration: 0.4, ease: "backOut" }}
            className={`absolute inset-0 flex items-center justify-center ${icons[index].color}`}
          >
            <CurrentIcon size={size === 'lg' ? 48 : size === 'md' ? 32 : 20} strokeWidth={1.5} />
          </motion.div>
        </AnimatePresence>
        
        {/* Spinning ring around the icon */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className={`absolute inset-0 border-2 border-dashed border-primary/30 rounded-full`}
        />
      </div>
      
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="text-xs font-medium tracking-widest uppercase text-muted-foreground"
      >
        Carregando...
      </motion.p>
    </div>
  );
}
