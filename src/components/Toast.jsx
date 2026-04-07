import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Info } from 'lucide-react';

export default function Toast() {
    const [toasts, setToasts] = useState([]);

    useEffect(() => {
        const handleToast = (e) => {
            const newToast = {
                id: Date.now(),
                message: e.detail.message,
                type: e.detail.type || 'info', // 'success', 'error', 'info'
            };
            setToasts(prev => [...prev, newToast]);

            setTimeout(() => {
                setToasts(prev => prev.filter(t => t.id !== newToast.id));
            }, 4000);
        };

        window.addEventListener('app-toast', handleToast);
        return () => window.removeEventListener('app-toast', handleToast);
    }, []);

    return (
        <div className="fixed bottom-safe top-safe right-0 p-4 sm:p-6 md:p-8 z-[9999] pointer-events-none flex flex-col justify-end lg:justify-start gap-3 w-full sm:max-w-md ml-auto">
            <AnimatePresence>
                {toasts.map(toast => (
                    <motion.div
                        key={toast.id}
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                        className={`pointer-events-auto flex items-center gap-3 px-5 py-4 rounded-2xl shadow-depth backdrop-blur-xl border border-solid ${
                            toast.type === 'success' ? 'bg-green/10 border-green/30 text-white' :
                            toast.type === 'error' ? 'bg-danger/10 border-danger/30 text-white' :
                            'bg-black/60 border-white/10 text-white'
                        }`}
                    >
                        {toast.type === 'success' && <CheckCircle2 className="text-green shrink-0" size={20} />}
                        {toast.type === 'error' && <AlertTriangle className="text-danger shrink-0" size={20} />}
                        {toast.type === 'info' && <Info className="text-gold shrink-0" size={20} />}
                        <p className="m-0 text-sm font-medium">{toast.message}</p>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
}

// Helper to trigger toast globally
export const showToast = (message, type = 'info') => {
    window.dispatchEvent(new CustomEvent('app-toast', { detail: { message, type } }));
};
