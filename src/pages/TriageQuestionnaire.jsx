import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowLeft, CheckCircle2, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function TriageQuestionnaire() {
    const [step, setStep] = useState(1);
    const [answers, setAnswers] = useState({});

    const handleAnswer = (questionId, value) => {
        setAnswers(prev => ({ ...prev, [questionId]: value }));
        // Auto advance after short delay if desired, but manual Next is fine
    };

    const currentStepData = () => {
        switch (step) {
            case 1:
                return {
                    title: "What is the primary focus of your legal concern?",
                    qId: "q1",
                    options: [
                        { val: "family", label: "Family / Divorce / Custody" },
                        { val: "employment", label: "Employment / Unpaid Wages" },
                        { val: "criminal", label: "Criminal Charges" },
                        { val: "other", label: "Civil Dispute / Other" }
                    ]
                };
            case 2:
                return {
                    title: "Is this matter time-sensitive or do you have an upcoming court date?",
                    qId: "q2",
                    options: [
                        { val: "yes", label: "Yes, within the next 7-14 days" },
                        { val: "no", label: "No, currently gathering information" }
                    ]
                };
            case 3:
                return {
                    title: "Have you been served with official legal documents?",
                    qId: "q3",
                    options: [
                        { val: "yes", label: "Yes, I possess official papers" },
                        { val: "no", label: "No official documentation yet" }
                    ]
                };
            default:
                return null;
        }
    };

    const stepData = currentStepData();
    const isCompleted = step > 3;

    return (
        <div className="container mt-8 min-h-[calc(100vh-200px)] flex flex-col pt-8">
            <div className="max-w-2xl mx-auto w-full flex-grow flex flex-col">
                
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-extrabold mb-2 tracking-tight">Legal Diagnostic</h1>
                    <p className="text-secondary text-sm">Secure, confidential assessment to direct your next steps.</p>
                </div>

                <div className="glass-card--strong flex-grow flex flex-col p-6 md:p-10 rounded-3xl relative overflow-hidden shadow-depth">
                    
                    {!isCompleted ? (
                        <>
                            {/* Luxury Progress Bar */}
                            <div className="mb-10 relative z-10">
                                <div className="flex justify-between text-xs font-semibold text-tertiary mb-3 uppercase tracking-wider">
                                    <span>Analysis Step {step} of 3</span>
                                    <span className="text-gold">{Math.round((step / 3) * 100)}%</span>
                                </div>
                                <div className="h-2 bg-black/40 rounded-full overflow-hidden border border-solid border-white/5">
                                    <motion.div 
                                        className="h-full bg-gradient-to-r from-green to-emerald-400"
                                        initial={{ width: `${((step - 1) / 3) * 100}%` }}
                                        animate={{ width: `${(step / 3) * 100}%` }}
                                        transition={{ duration: 0.5, ease: "easeInOut" }}
                                    ></motion.div>
                                </div>
                            </div>

                            <AnimatePresence mode="wait">
                                <motion.div 
                                    key={step}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.3 }}
                                    className="flex-grow flex flex-col relative z-10"
                                >
                                    <h2 className="text-2xl font-bold mb-8 text-primary leading-tight">{stepData?.title}</h2>

                                    <div className="flex flex-col gap-4 mb-8">
                                        {stepData?.options.map(opt => {
                                            const isSelected = answers[stepData.qId] === opt.val;
                                            return (
                                                <button
                                                    key={opt.val}
                                                    onClick={() => handleAnswer(stepData.qId, opt.val)}
                                                    className={`p-5 text-left font-medium flex justify-between items-center rounded-2xl transition-all duration-200 border border-solid ${
                                                        isSelected 
                                                        ? 'bg-green/10 border-green text-white shadow-glow-green' 
                                                        : 'bg-black/30 border-white/10 text-secondary hover:bg-white/5 hover:border-white/20 hover:text-white'
                                                    }`}
                                                >
                                                    <span className="text-base">{opt.label}</span>
                                                    <div className={`w-6 h-6 rounded-full border border-solid flex items-center justify-center transition-colors ${
                                                        isSelected ? 'border-green bg-green' : 'border-tertiary'
                                                    }`}>
                                                        {isSelected && <CheckCircle2 size={14} className="text-black" />}
                                                    </div>
                                                </button>
                                            )
                                        })}
                                    </div>

                                    <div className="flex justify-between mt-auto pt-6 border-t border-solid border-white/10">
                                        <button
                                            onClick={() => setStep(step - 1)}
                                            disabled={step === 1}
                                            className={`premium-button premium-button--ghost py-3 px-6 text-sm ${step === 1 ? 'opacity-30 cursor-not-allowed' : ''}`}
                                        >
                                            <ArrowLeft size={16} /> Previous
                                        </button>

                                        <button
                                            onClick={() => setStep(step + 1)}
                                            disabled={!answers[stepData.qId]}
                                            className={`premium-button premium-button--gold py-3 px-8 text-sm ${!answers[stepData.qId] ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        >
                                            {step === 3 ? 'Complete Analysis' : 'Next'} <ArrowRight size={16} />
                                        </button>
                                    </div>
                                </motion.div>
                            </AnimatePresence>
                        </>
                    ) : (
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.5 }}
                            className="flex flex-col items-center justify-center text-center h-full py-8 relative z-10"
                        >
                            <div className="w-24 h-24 rounded-full bg-green/10 border border-solid border-green flex items-center justify-center mb-6 shadow-glow-green relative">
                                <ShieldAlert size={40} className="text-green relative z-10" />
                                <div className="absolute inset-0 bg-green/20 blur-xl rounded-full"></div>
                            </div>
                            
                            <h2 className="text-3xl font-bold mb-4">Diagnostic Complete</h2>
                            <p className="text-secondary text-base leading-relaxed mb-10 max-w-sm mx-auto">
                                Based on your inputs, your situation has a <strong className="text-gold">Moderate Urgency</strong>. We highly recommend gathering documented communications and securing a formal consultation.
                            </p>

                            <div className="flex flex-col w-full gap-4 max-w-sm mt-auto">
                                <Link to="/directory" className="premium-button premium-button--green w-full justify-center py-4">
                                    Match with an Attorney
                                </Link>
                                <Link to="/categories" className="premium-button premium-button--ghost border border-solid border-white/20 w-full justify-center py-4">
                                    Access Related Documents
                                </Link>
                            </div>
                        </motion.div>
                    )}

                </div>
            </div>
        </div>
    );
}
