import { motion } from 'framer-motion';

export default function GlassCard({ children, className = '', hover = false, ...props }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={hover ? { y: -2 } : undefined}
      className={`glass rounded-3xl p-5 shadow-[0_8px_40px_rgba(0,0,0,0.25)] ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
}
