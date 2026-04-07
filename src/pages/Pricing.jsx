import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Star, Shield, Zap, Loader2 } from 'lucide-react';
import { purchasePlan } from '../services/SubscriptionService';
import { motion } from 'framer-motion';

export default function Pricing() {
    const navigate = useNavigate();
    const [isProcessing, setIsProcessing] = useState(false);

    const handleSelectPlan = async (plan) => {
        if (isProcessing) return;
        
        if (plan === 'free') {
            navigate('/');
        } else {
            setIsProcessing(true);
            const success = await purchasePlan(plan);
            setIsProcessing(false);
            if (success) {
                console.log('Purchase flow completed or initialized.');
            }
        }
    };

    return (
        <div className="container mt-12 animate-fade-in relative pb-16">
            <div className="absolute top-[-100px] left-1/2 -translate-x-1/2 w-full max-w-2xl h-96 bg-gold/10 blur-[120px] pointer-events-none rounded-full -z-10"></div>

            <div className="text-center mb-16">
                <span className="status-chip border-gold/30 text-gold bg-gold/10 font-bold px-4 py-1.5 mb-6 shadow-glow-gold inline-flex">JamRights Memberships</span>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-6 tracking-tight text-white drop-shadow-md">Select Your Access Tier</h1>
                <p className="text-secondary max-w-2xl mx-auto text-lg leading-relaxed">
                    Gain exclusive access to Jamaica's premier legal intelligence platform. Upgrade to Legal Pro to harness the power of our advanced reasoning AI.
                </p>
            </div>

            <div className="flex flex-col lg:flex-row justify-center gap-8 max-w-5xl mx-auto">
                
                {/* Free Tier */}
                <motion.div 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="glass-card p-8 md:p-10 flex flex-col flex-1 w-full max-w-lg mx-auto lg:max-w-none border border-solid border-white/5 relative z-10"
                >
                    <div className="mb-8">
                        <div className="flex items-center gap-3 mb-2">
                            <Shield size={24} className="text-tertiary" />
                            <h2 className="text-xl font-bold text-primary">Basic Citizen</h2>
                        </div>
                        <div className="flex items-end gap-2 mb-3">
                            <span className="text-4xl lg:text-5xl font-extrabold text-white leading-none">Free</span>
                        </div>
                        <p className="text-secondary text-sm leading-relaxed h-10">Perfect for foundational legal discovery and locating verified attorneys.</p>
                    </div>
                    
                    <div className="w-full h-px bg-white/10 mb-8"></div>

                    <ul className="flex flex-col gap-5 mb-10 flex-grow">
                        <li className="flex items-start gap-3">
                            <Check className="text-green shrink-0 mt-0.5" size={20}/> 
                            <span className="text-secondary">Full Access to Legal Category Database</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <Check className="text-green shrink-0 mt-0.5" size={20}/> 
                            <span className="text-secondary">Standard Triage Questionnaire</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <Check className="text-green shrink-0 mt-0.5" size={20}/> 
                            <span className="text-secondary">Access to Attorney Directory</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <Check className="text-tertiary shrink-0 mt-0.5" size={20}/> 
                            <span className="text-tertiary">Basic Contextual Chatbot (Rate-limited)</span>
                        </li>
                    </ul>

                    <button 
                        onClick={() => handleSelectPlan('free')} 
                        disabled={isProcessing}
                        className="premium-button premium-button--ghost w-full py-4 text-base mt-auto border border-solid border-white/10 hover:border-white/30 disabled:opacity-50"
                    >
                        Current Plan
                    </button>
                </motion.div>

                {/* Pro Tier */}
                <motion.div 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="glass-card--strong p-8 md:p-10 flex flex-col flex-1 w-full max-w-lg mx-auto lg:max-w-none border-2 border-solid border-gold mirror-gloss shadow-glow-gold relative overflow-hidden transform lg:-translate-y-4 z-20"
                >
                    <div className="absolute top-0 right-0 w-64 h-64 bg-gold/20 blur-[60px] pointer-events-none rounded-full -z-10"></div>
                    
                    <div className="absolute top-0 right-0 bg-gold text-black font-extrabold px-6 py-2 text-[10px] sm:text-xs uppercase tracking-widest rounded-bl-2xl z-20 shadow-glow-gold">
                        Most Popular
                    </div>
                    
                    <div className="mb-8 relative z-20">
                        <div className="flex items-center gap-3 mb-2">
                            <Zap size={24} className="text-gold fill-gold/20" />
                            <h2 className="text-xl font-bold text-gold">Legal Pro</h2>
                        </div>
                        <div className="flex items-end gap-2 mb-3">
                            <span className="text-4xl lg:text-5xl font-extrabold text-white leading-none">$9.99<span className="text-lg lg:text-xl font-normal text-tertiary">/mo</span></span>
                        </div>
                        <p className="text-secondary text-sm leading-relaxed h-10">Unleash the full power of our autonomous legal analyst AI.</p>
                    </div>
                    
                    <div className="w-full h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent mb-8 relative z-20"></div>

                    <ul className="flex flex-col gap-5 mb-10 flex-grow relative z-20">
                        <li className="flex items-start gap-3">
                            <Check className="text-gold shrink-0 mt-0.5" size={20}/> 
                            <strong className="text-white font-semibold">Everything in Basic, plus:</strong>
                        </li>
                        <li className="flex items-start gap-3">
                            <Star className="text-gold fill-gold/50 shrink-0 mt-0.5" size={20}/> 
                            <span className="text-white font-semibold">Unlimited Advanced Legal AI Access</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <Check className="text-gold/80 shrink-0 mt-0.5" size={20}/> 
                            <span className="text-primary hover:text-white transition-colors">Deep Statutory Analysis & Drafting</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <Check className="text-gold/80 shrink-0 mt-0.5" size={20}/> 
                            <span className="text-primary hover:text-white transition-colors">Early Access to New Laws & Precedents</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <Check className="text-gold/80 shrink-0 mt-0.5" size={20}/> 
                            <span className="text-primary hover:text-white transition-colors">Priority Attorney Routing</span>
                        </li>
                    </ul>

                    <button 
                        onClick={() => handleSelectPlan('pro')} 
                        disabled={isProcessing}
                        className="premium-button premium-button--gold w-full py-4 text-base mt-auto shadow-glow-gold relative z-20 disabled:opacity-50 flex justify-center items-center"
                    >
                        {isProcessing ? <Loader2 className="animate-spin" size={24} /> : 'Activate Legal Pro'}
                    </button>
                </motion.div>

            </div>
        </div>
    );
}
