import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Star, MapPin, Calendar, Clock, Lock, CheckCircle2, ChevronRight, FileCheck } from 'lucide-react';
import { motion } from 'framer-motion';

export default function LawyerProfile() {
    const { id } = useParams();

    const lawyer = {
        id: id,
        name: 'Nicola Campbell, Esq.',
        title: 'Senior Partner, Campbell & Associates',
        specialty: ['Family Law', 'Divorce & Custody', 'Domestic Violence'],
        location: 'Kingston, Jamaica',
        barNo: 'JAM-4921',
        rate: '$15,000 JMD / hr',
        rating: 4.9,
        reviews: 124,
        verified: true,
        bio: 'Nicola Campbell has over 15 years of experience practicing Family Law in the Supreme Court of Jamaica. She is deeply committed to helping clients navigate the emotional and legal complexities of matrimonial cases including divorces, child custody disputes, and protection orders. As a recognized authority, she handles sensitive matters with ultimate discretion and aggressive advocacy when necessary.',
        languages: ['English', 'Jamaican Patois'],
        image: 'https://i.pravatar.cc/300?img=47'
    };

    return (
        <div className="container mt-6 mb-20 animate-fade-in relative">
            
            {/* Ambient Background Glow matching profile image vibe implicitly */}
            <div className="absolute top-0 right-0 w-[50%] h-[500px] bg-gradient-to-bl from-gold/10 via-transparent to-transparent blur-[100px] pointer-events-none -z-10"></div>

            <Link to="/directory" className="flex items-center gap-2 text-secondary mb-8 hover:text-white w-fit transition-colors text-sm font-semibold uppercase tracking-wider">
                <ArrowLeft size={16} /> Back to Network
            </Link>

            <div className="flex flex-col lg:flex-row gap-8 items-start">

                {/* Main Profile Info */}
                <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="flex-1 w-full lg:min-w-[60%]"
                >
                    {/* Hero Header */}
                    <div className="flex flex-col sm:flex-row gap-6 sm:gap-8 items-start mb-10 relative">
                        <div className="relative shrink-0 z-10">
                            <img
                                src={lawyer.image}
                                alt={lawyer.name}
                                className="w-32 h-32 sm:w-40 sm:h-40 rounded-3xl object-cover border-4 border-solid border-black shadow-glow-gold"
                            />
                            {lawyer.verified && (
                                <div className="absolute -bottom-3 -right-3 bg-black border-2 border-solid border-gold rounded-full p-2 shadow-glow-gold" title="Verified Credentials">
                                    <ShieldCheck size={24} className="text-gold" />
                                </div>
                            )}
                        </div>

                        <div className="pt-2">
                            <div className="flex flex-wrap gap-2 mb-3">
                                {lawyer.specialty.map(s => (
                                    <span key={s} className="status-chip border-green/30 text-green bg-green/10 font-bold px-3 py-1">
                                        {s}
                                    </span>
                                ))}
                            </div>
                            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mb-2 tracking-tight leading-tight">{lawyer.name}</h1>
                            <div className="text-secondary text-base lg:text-lg mb-4 font-medium">{lawyer.title}</div>

                            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-semibold">
                                <div className="flex items-center gap-2 text-tertiary">
                                    <MapPin size={16} className="text-secondary" /> {lawyer.location}
                                </div>
                                <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-lg border border-solid border-white/5">
                                    <Star size={16} className="text-gold fill-gold" />
                                    <span className="text-white">{lawyer.rating} Ratings</span>
                                    <span className="text-tertiary">({lawyer.reviews} verified)</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Executive Summary */}
                    <div className="glass-card p-8 md:p-10 mb-8">
                        <h2 className="text-2xl font-bold mb-6 text-white flex items-center gap-3">
                            Executive Bio
                        </h2>
                        <p className="text-secondary text-lg leading-relaxed">{lawyer.bio}</p>

                        <div className="mt-8 pt-8 border-t border-solid border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div className="bg-black/30 p-5 rounded-2xl border border-solid border-white/5">
                                <h4 className="text-tertiary text-xs uppercase font-bold tracking-widest mb-2 flex items-center gap-2"><FileCheck size={14}/> Accreditations</h4>
                                <div className="text-primary font-medium">{lawyer.languages.join(', ')} Fluency</div>
                                <div className="text-secondary text-sm mt-1">Supreme Court of Jamaica</div>
                            </div>
                            <div className="bg-black/30 p-5 rounded-2xl border border-solid border-white/5">
                                <h4 className="text-tertiary text-xs uppercase font-bold tracking-widest mb-2 flex items-center gap-2"><ShieldCheck size={14}/> Credential Verification</h4>
                                <div className="text-green font-medium flex items-center gap-2"><CheckCircle2 size={16}/> Active & Good Standing</div>
                                <div className="text-secondary text-sm mt-1 font-mono">{lawyer.barNo}</div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Booking Widget Floating Panel */}
                <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="w-full lg:w-[35%] xl:w-[30%] shrink-0"
                >
                    <div className="glass-card--strong p-6 md:p-8 lg:sticky lg:top-[120px] rounded-3xl mirror-gloss border-gold/30 shadow-glow-gold">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-gold/10 blur-[40px] pointer-events-none rounded-full"></div>
                        
                        <h2 className="text-xl font-bold mb-2 text-white relative z-10">Secure Retainer</h2>
                        <p className="text-secondary text-sm mb-6 relative z-10">Book a confidential, encrypted session.</p>

                        <div className="flex justify-between items-center bg-black/50 p-4 rounded-2xl mb-6 border border-solid border-white/5 relative z-10">
                            <div className="flex items-center gap-2 text-tertiary font-bold uppercase tracking-wider text-xs"><Clock size={16} /> Billable Rate</div>
                            <div className="font-bold text-green text-lg">{lawyer.rate}</div>
                        </div>

                        <div className="mb-6 relative z-10">
                            <label className="block text-secondary text-xs uppercase font-bold tracking-wider mb-3">Priority Scheduling</label>
                            <div className="flex flex-col gap-3">
                                <label className="premium-input bg-black/60 p-4 flex justify-between items-center cursor-pointer hover:border-gold/50 transition-colors group rounded-xl border border-solid border-white/10 m-0">
                                    <div className="flex items-center gap-3">
                                        <input type="radio" name="schedule" className="accent-gold focus:ring-gold size-4" defaultChecked />
                                        <span className="text-secondary font-medium group-hover:text-white transition-colors flex items-center gap-2"><Calendar size={16} /> Tomorrow</span>
                                    </div>
                                    <span className="text-primary font-bold">10:00 AM</span>
                                </label>
                                <label className="premium-input bg-black/60 p-4 flex justify-between items-center cursor-pointer hover:border-gold/50 transition-colors group rounded-xl border border-solid border-white/10 m-0">
                                    <div className="flex items-center gap-3">
                                        <input type="radio" name="schedule" className="accent-gold focus:ring-gold size-4" />
                                        <span className="text-secondary font-medium group-hover:text-white transition-colors flex items-center gap-2"><Calendar size={16} /> Wed, Mar 5</span>
                                    </div>
                                    <span className="text-primary font-bold">2:30 PM</span>
                                </label>
                            </div>
                        </div>

                        <div className="bg-green/10 border border-solid border-green/20 p-4 rounded-xl mb-6 text-xs text-secondary flex items-start gap-3 relative z-10">
                            <Lock size={18} className="text-green shrink-0 mt-0.5" />
                            <span className="leading-relaxed">Funds are held securely in escrow by JamRights until the consultation concludes successfully.</span>
                        </div>

                        <button className="premium-button premium-button--gold w-full flex justify-center py-4 text-base relative z-10 shadow-glow-gold">
                            Confirm Consultation <ChevronRight size={18} />
                        </button>
                    </div>
                </motion.div>

            </div>
        </div>
    );
}
