import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Scale, Menu, User, LogOut, CreditCard, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';

export default function Navigation() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef(null);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        setIsMenuOpen(false);
    }, [location.pathname]);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        setIsMenuOpen(false);
        navigate('/login');
    };

    return (
        <nav className="nav-app-bar shadow-depth">
            <div className="container flex justify-between items-center py-3 px-4">
                <Link to="/" className="flex items-center gap-3 group">
                    <div className="icon-orb" style={{ width: '40px', height: '40px' }}>
                        <Scale size={20} className="text-gold group-hover:scale-110 transition-transform" />
                    </div>
                    <span className="text-xl font-bold tracking-tight text-primary">JamRights</span>
                </Link>

                <div className="flex items-center gap-6">
                    <div className="hidden md:flex items-center gap-6">
                        <Link to="/categories" className={clsx("text-sm font-medium transition-colors", location.pathname.includes('/categories') ? "text-primary" : "text-secondary hover:text-primary")}>Legal Topics</Link>
                        <Link to="/daily-quiz" className={clsx("text-sm font-medium flex items-center gap-1 transition-colors", location.pathname.includes('/daily-quiz') ? "text-gold" : "text-secondary hover:text-gold")}><span className="w-2 h-2 rounded-full bg-gold animate-pulse"></span> Daily Quiz</Link>
                        <Link to="/directory" className={clsx("text-sm font-medium transition-colors", location.pathname.includes('/directory') ? "text-primary" : "text-secondary hover:text-primary")}>Directory</Link>
                        <Link to="/can-i-sue" className="text-sm font-medium text-gold hover:text-white transition-colors">Can I Sue?</Link>
                        <Link to="/triage" className="premium-button premium-button--green px-4 py-2 text-sm">
                            Talk to Lawyer
                        </Link>
                    </div>

                    <div className="relative md:hidden" ref={menuRef}>
                        <button 
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="premium-button premium-button--ghost p-2"
                            aria-label="Menu"
                        >
                            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>

                        <AnimatePresence>
                            {isMenuOpen && (
                                <motion.div 
                                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                                    transition={{ duration: 0.2 }}
                                    className="absolute top-12 right-0 w-64 glass-card p-2 z-50 origin-top-right shadow-depth"
                                >
                                    <div className="px-3 py-2 text-xs font-semibold text-tertiary uppercase tracking-wider">Menu</div>
                                    <div className="flex flex-col gap-1">
                                        <Link to="/profile" className="flex items-center gap-4 p-3 rounded-lg text-sm text-primary transition-colors hover:bg-white/5">
                                            <User size={18} className="text-gold" /> <span className="font-medium">Profile</span>
                                        </Link>
                                        <Link to="/pricing" className="flex items-center gap-4 p-3 rounded-lg text-sm text-primary transition-colors hover:bg-white/5">
                                            <CreditCard size={18} className="text-gold" /> <span className="font-medium">Pricing</span>
                                        </Link>
                                        <div className="my-2 h-px bg-white/10 mx-2" />
                                        <Link to="/categories" className="flex items-center p-3 rounded-lg text-sm text-primary transition-colors hover:bg-white/5 font-medium">Legal Topics</Link>
                                        <Link to="/daily-quiz" className="flex items-center gap-2 p-3 rounded-lg text-sm transition-colors hover:bg-gold/10 text-gold font-bold"><span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse"></span> Daily Quiz</Link>
                                        <Link to="/directory" className="flex items-center p-3 rounded-lg text-sm text-primary transition-colors hover:bg-white/5 font-medium">Directory</Link>
                                        <Link to="/can-i-sue" className="flex items-center p-3 rounded-lg text-sm text-gold transition-colors hover:bg-white/5 font-bold">Can I Sue?</Link>
                                        <Link to="/triage" className="flex items-center p-3 rounded-lg text-sm text-success transition-colors hover:bg-green/10 font-bold">Talk to Lawyer</Link>
                                        <div className="my-2 h-px bg-white/10 mx-2" />
                                        <button 
                                            onClick={handleLogout} 
                                            className="flex items-center gap-4 p-3 rounded-lg text-sm text-danger text-left w-full transition-colors hover:bg-danger/10 cursor-pointer"
                                            style={{ background: 'transparent', border: 'none', outline: 'none' }}
                                        >
                                            <LogOut size={18} className="text-danger" /> <span className="font-medium">Log Out</span>
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Desktop user menu */}
                    <div className="hidden md:block relative" ref={menuRef}>
                         <button 
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="premium-button premium-button--ghost p-2"
                        >
                            <User size={20} />
                        </button>
                        <AnimatePresence>
                            {isMenuOpen && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                    className="absolute top-12 right-0 glass-card p-2 z-50 origin-top-right shadow-depth"
                                    style={{ width: '220px' }}
                                >
                                    <div className="flex flex-col gap-1">
                                        <Link to="/profile" className="flex items-center gap-4 p-3 rounded-lg text-sm text-primary transition-colors hover:bg-white/5">
                                            <User size={18} className="text-gold" /> 
                                            <span className="font-medium whitespace-nowrap">Profile Settings</span>
                                        </Link>
                                        <Link to="/pricing" className="flex items-center gap-4 p-3 rounded-lg text-sm text-primary transition-colors hover:bg-white/5">
                                            <CreditCard size={18} className="text-gold" /> 
                                            <span className="font-medium">Subscription</span>
                                        </Link>
                                        <div className="my-2 h-px bg-white/10 mx-2" />
                                        <button 
                                            onClick={handleLogout} 
                                            className="flex items-center gap-4 p-3 rounded-lg text-sm text-danger text-left w-full transition-colors hover:bg-danger/10 cursor-pointer"
                                            style={{ background: 'transparent', border: 'none', outline: 'none' }}
                                        >
                                            <LogOut size={18} className="text-danger" /> 
                                            <span className="font-medium">Log Out</span>
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </nav>
    );
}
