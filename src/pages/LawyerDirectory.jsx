import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Star, ShieldCheck, Filter, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function LawyerDirectory() {
    const [searchTerm, setSearchTerm] = useState('');

    const lawyers = [
        {
            id: 'l1',
            name: 'Nicola Campbell, Esq.',
            specialty: 'Family & Divorce',
            location: 'Kingston, Jamaica',
            barNo: 'JAM-4921',
            rate: '$15,000 JMD / hr',
            rating: 4.9,
            reviews: 124,
            verified: true,
            image: 'https://i.pravatar.cc/150?img=47'
        },
        {
            id: 'l2',
            name: 'Marcus Garvey Jr. Law Firm',
            specialty: 'Criminal Defense',
            location: 'Montego Bay, Jamaica',
            barNo: 'JAM-2019',
            rate: 'Flat Fee / Retainer',
            rating: 4.8,
            reviews: 89,
            verified: true,
            image: 'https://i.pravatar.cc/150?img=11'
        },
        {
            id: 'l3',
            name: 'Sarah Chen Appellants',
            specialty: 'Employment & Labor',
            location: 'Spanish Town, Jamaica',
            barNo: 'JAM-9831',
            rate: '$12,000 JMD / hr',
            rating: 4.7,
            reviews: 56,
            verified: true,
            image: 'https://i.pravatar.cc/150?img=5'
        }
    ];

    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 15 },
        show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
    };

    return (
        <div className="container mt-8 animate-fade-in pb-16">
            <div className="text-center mb-10 relative">
                <div className="absolute top-[-50%] left-1/2 -translate-x-1/2 w-64 h-64 bg-gold/10 blur-[80px] pointer-events-none rounded-full"></div>
                <h1 className="text-4xl lg:text-5xl font-extrabold mb-4 tracking-tight drop-shadow-md relative z-10">Attorney Network</h1>
                <p className="text-secondary max-w-2xl mx-auto text-lg leading-relaxed relative z-10">
                    Connect securely with elite, verified attorneys across Jamaica. All practitioners are continuously monitored for active Bar status.
                </p>
            </div>

            {/* Premium Search Console */}
            <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-card--strong p-4 mb-12 flex flex-col md:flex-row gap-4 items-center rounded-3xl mirror-gloss shadow-depth relative z-20"
            >
                <div className="relative flex-1 w-full bg-black/40 rounded-2xl border border-solid border-white/10 group focus-within:border-gold/50 transition-colors">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-tertiary group-focus-within:text-gold transition-colors" size={20} />
                    <input
                        type="text"
                        className="w-full bg-transparent text-white pl-14 pr-4 py-4 text-base outline-none min-h-[56px] placeholder-tertiary"
                        placeholder="Search by name, expertise, or parish..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                    <button className="premium-button premium-button--ghost py-4 px-6 border border-solid border-white/10 flex-1 md:flex-none">
                        <Filter size={20} />
                    </button>
                    <button className="premium-button premium-button--gold py-4 px-8 flex-1 md:flex-none font-bold text-base whitespace-nowrap">
                        Find Counsel
                    </button>
                </div>
            </motion.div>

            {/* Results Grid */}
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-primary">Available Practitioners <span className="text-tertiary font-normal ml-2">({lawyers.length})</span></h3>
                <span className="text-sm font-semibold text-secondary flex items-center gap-2 cursor-pointer hover:text-white transition-colors">
                    Sort by: Relevance <ArrowRight size={14} className="rotate-90" />
                </span>
            </div>

            <motion.div 
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6"
            >
                {lawyers.map(lawyer => (
                    <motion.div variants={itemVariants} key={lawyer.id}>
                        <Link to={`/lawyer/${lawyer.id}`} className="block glass-card h-full p-6 transition-all duration-300 hover:shadow-glow-gold hover:-translate-y-1 group border-white/5 hover:border-gold/30">
                            <div className="flex items-start gap-5 sm:gap-6">
                                
                                <div className="relative shrink-0">
                                    <img
                                        src={lawyer.image}
                                        alt={lawyer.name}
                                        className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-2 border-solid border-white/10 group-hover:border-gold/50 transition-colors shadow-depth"
                                    />
                                    {lawyer.verified && (
                                        <div className="absolute -bottom-2 -right-2 bg-black border border-solid border-gold/50 rounded-full p-1.5 shadow-glow-gold" title="Verified by JamRights">
                                            <ShieldCheck size={18} className="text-gold" />
                                        </div>
                                    )}
                                </div>

                                <div className="flex-1 min-w-0 flex flex-col h-full justify-between">
                                    <div>
                                        <h3 className="text-xl sm:text-2xl font-bold text-white mb-1 truncate leading-tight group-hover:text-gold transition-colors">{lawyer.name}</h3>
                                        <div className="text-green font-semibold text-sm sm:text-base mb-2 truncate">{lawyer.specialty}</div>
                                        <div className="flex items-center text-tertiary text-xs sm:text-sm gap-1.5 mb-4 truncate font-medium">
                                            <MapPin size={14} className="shrink-0" /> {lawyer.location}
                                        </div>
                                    </div>

                                    <div className="flex flex-col xl:flex-row justify-between xl:items-end gap-3 mt-auto">
                                        <div className="flex items-center gap-1.5 text-sm bg-black/40 px-3 py-1.5 rounded-lg w-fit border border-solid border-white/5">
                                            <Star size={14} className="text-gold fill-gold" />
                                            <span className="font-bold text-white tracking-wide">{lawyer.rating}</span>
                                            <span className="text-tertiary font-medium">({lawyer.reviews})</span>
                                        </div>
                                        <div className="text-sm font-bold text-white tracking-wide bg-white/5 px-3 py-1.5 rounded-lg border border-solid border-white/10 text-center xl:text-right w-fit sm:w-auto">
                                            {lawyer.rate}
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </Link>
                    </motion.div>
                ))}
            </motion.div>
        </div>
    );
}
