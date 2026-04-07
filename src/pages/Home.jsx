import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, Users, Briefcase, ShieldAlert, Home as HomeIcon, Flag, Scale, ChevronRight, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Home() {
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchTerm.trim()) {
            navigate(`/categories?q=${encodeURIComponent(searchTerm)}`);
        }
    };

    const categories = [
        { id: 'family', name: 'Family Law', icon: Users, desc: 'Divorce, custody, domestic violence' },
        { id: 'employment', name: 'Employment Law', icon: Briefcase, desc: 'Dismissal, unpaid wages, contracts' },
        { id: 'criminal', name: 'Criminal Law', icon: ShieldAlert, desc: 'DUI, theft charges, bail information' },
        { id: 'property', name: 'Property / Tenant', icon: HomeIcon, desc: 'Eviction, rent disputes, title sales' },
        { id: 'accidents', name: 'Traffic / Accidents', icon: Flag, desc: 'Collisions, fines, personal injury' },
        { id: 'general', name: 'Other / General', icon: Scale, desc: 'Debt, contracts, consumer protection' }
    ];

    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
    };

    return (
        <div className="container mt-8 animate-fade-in">
            {/* Hero Section */}
            <motion.section 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="hero-panel mirror-gloss mb-12"
            >
                <div className="relative z-10 flex flex-col items-center">
                    <div className="status-chip mb-6 border-highlight bg-white/5">
                        <ShieldCheck className="inline-block mr-2 text-green" size={14} /> JamRights Premium
                    </div>
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-4 tracking-tight drop-shadow-lg">
                        Know Your Rights. <br className="hidden md:block"/> <span className="text-green text-glow-green">Protect Your Future.</span>
                    </h1>
                    <p className="text-secondary text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
                        The luxury legal intelligence platform for Jamaicans. Access secure legal tools, understand the law, and connect with verified attorneys.
                    </p>

                    <form onSubmit={handleSearch} className="w-full max-w-2xl mx-auto mb-10 relative">
                        <div className="relative w-full flex items-center">
                            <Search className="absolute left-5 text-tertiary" size={20} />
                            <input
                                type="text"
                                className="premium-input w-full pl-14 pr-32 py-4 text-lg rounded-2xl shadow-depth bg-black/40 backdrop-blur-md"
                                placeholder="Describe your legal issue..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <button type="submit" className="premium-button premium-button--gold absolute right-2 py-2 px-6 rounded-xl">
                                Search
                            </button>
                        </div>
                    </form>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center w-full sm:w-auto">
                        <Link to="/can-i-sue" className="premium-button premium-button--ghost border border-solid border-white/20">
                            <Scale size={20} /> Can I Sue?
                        </Link>
                        <Link to="/triage" className="premium-button premium-button--green shadow-glow-green">
                            Interactive Triage
                        </Link>
                    </div>
                </div>
            </motion.section>

            {/* Category Grid */}
            <section className="mb-16">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-3xl m-0 tracking-tight">Curated Legal Library</h2>
                    <Link to="/categories" className="text-gold text-sm font-semibold flex items-center gap-1 hover:text-white transition-colors">
                        View All <ChevronRight size={16} />
                    </Link>
                </div>
                <motion.div 
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                    {categories.map((cat) => {
                        const Icon = cat.icon;
                        return (
                            <motion.div variants={itemVariants} key={cat.id} className="h-full">
                                <Link to={`/categories?type=${cat.id}`} className="glass-card flex flex-col h-full group p-6">
                                    <div className="icon-orb mb-5 group-hover:scale-110 group-hover:shadow-[0_0_15px_rgba(11,112,66,0.5)] transition-all duration-300">
                                        <Icon size={24} className="text-green" />
                                    </div>
                                    <h3 className="text-primary text-xl mb-2 font-bold">{cat.name}</h3>
                                    <p className="text-secondary text-sm flex-grow m-0 leading-relaxed">{cat.desc}</p>
                                    <div className="mt-6 text-gold text-sm font-semibold flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                                        Explore <ChevronRight size={14} />
                                    </div>
                                </Link>
                            </motion.div>
                        )
                    })}
                </motion.div>
            </section>

            {/* Lawyer Finder Banner */}
            <motion.section 
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="glass-card--strong p-8 md:p-12 mb-12 flex flex-col md:flex-row items-center justify-between gap-8 rounded-3xl mirror-gloss overflow-hidden"
            >
                {/* Background glow accent */}
                <div className="absolute top-1/2 left-0 w-64 h-64 bg-gold/5 blur-[80px] -translate-y-1/2 pointer-events-none"></div>

                <div className="relative z-10 max-w-2xl text-center md:text-left">
                    <h2 className="text-3xl lg:text-4xl font-extrabold mb-4 text-white tracking-tight">Need professional representation?</h2>
                    <p className="text-secondary text-lg mb-0 leading-relaxed">
                        Browse our exclusive directory of verified Jamaican attorneys. Filter by specialty, read reviews, and book premium consultations securely.
                    </p>
                </div>
                <div className="relative z-10 w-full md:w-auto flex justify-center mt-6 md:mt-0">
                    <Link to="/directory" className="premium-button premium-button--gold py-4 px-8 text-lg w-full md:w-auto text-center shadow-glow-gold">
                        <Briefcase size={20} /> Find a Lawyer
                    </Link>
                </div>
            </motion.section>
        </div>
    );
}
