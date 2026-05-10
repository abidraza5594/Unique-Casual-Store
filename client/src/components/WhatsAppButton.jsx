import { motion } from 'framer-motion';
import { useSettings } from '../store/settings';

export default function WhatsAppButton() {
  const settings = useSettings(s => s.data);
  const number = (settings.whatsappNumber || '918828155875').replace(/\D/g, '');
  const text = encodeURIComponent(settings.whatsappMessage || "Hi! I'm interested in your products at Unique Casual");
  return (
    <motion.a
      href={`https://wa.me/${number}?text=${text}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1, type: 'spring' }}
      whileHover={{ scale: 1.08 }}
      className="fixed bottom-24 md:bottom-6 right-5 z-40 w-14 h-14 rounded-full bg-[#25D366] shadow-2xl shadow-[#25D366]/30 flex items-center justify-center"
    >
      <svg viewBox="0 0 32 32" className="w-7 h-7 fill-white">
        <path d="M19.11 17.205c-.372 0-1.088 1.39-1.518 1.39a.63.63 0 0 1-.315-.1c-.802-.402-1.504-.817-2.163-1.447-.545-.523-1.124-1.09-1.487-1.81-.087-.16-.014-.241.07-.341.21-.243.456-.394.557-.752.07-.207.084-.305.084-.495 0-.255-.27-.957-.385-1.226-.157-.342-.314-.4-.514-.4-.115 0-.43.045-.6.245-.487.555-.741.962-.741 1.532 0 .817.357 1.71 1.345 2.972.515.66 1.092 1.252 1.728 1.78.7.578 2.041 1.336 2.94 1.617.358.114.756.214 1.183.214 1.012 0 1.74-.583 2.063-1.06.214-.314.358-.643.358-.957 0-.114-.07-.243-.214-.314-.443-.214-.872-.443-1.273-.658zM16 4.16C9.486 4.16 4.16 9.486 4.16 16c0 2.066.527 4.05 1.51 5.798L4.16 27.84l6.215-1.486A11.79 11.79 0 0 0 16 27.84c6.514 0 11.84-5.326 11.84-11.84S22.514 4.16 16 4.16z"/>
      </svg>
      <span className="absolute inset-0 rounded-full animate-ping bg-[#25D366]/30" />
    </motion.a>
  );
}
