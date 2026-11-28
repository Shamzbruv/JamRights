import React, { useState, useEffect } from 'react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Loader2, ArrowLeft, Award, CheckCircle, XCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function DailyQuizPage() {
    const [questions, setQuestions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentDate, setCurrentDate] = useState('');
    const [answers, setAnswers] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [result, setResult] = useState(null);

    useEffect(() => {
        const fetchQuiz = async () => {
            setIsLoading(true);
            try {
                // Determine local jamaica date (fallback logic if standard offset doesn't hit server exactly)
                const dateObj = new Date(new Date().toLocaleString("en-US", {timeZone: "America/Jamaica"}));
                const localDate = dateObj.toISOString().split('T')[0];
                setCurrentDate(localDate);

                const { data, error } = await supabase.functions.invoke('jamrights-api', {
                    method: 'POST',
                    body: { action: 'quiz_daily', date: localDate }
                });

                if (error) throw error;
                if (data?.questions) {
                    setQuestions(data.questions);
                }
            } catch (err) {
                console.error("Error fetching quiz:", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchQuiz();
    }, []);

    const handleSelectOption = (questionId, opt) => {
        if(result) return; // Prevent change after submit
        setAnswers(prev => ({
            ...prev,
            [questionId]: opt
        }));
    };

    const handleSubmit = async () => {
        if (Object.keys(answers).length !== questions.length) {
            alert("Please answer all questions before submitting.");
            return;
        }

        setIsSubmitting(true);
        try {
            const formattedAnswers = Object.entries(answers).map(([qId, opt]) => ({
                question_id: qId,
                selected_option: opt
            }));

            const { data, error } = await supabase.functions.invoke('jamrights-api', {
                method: 'POST',
                body: {
                    action: 'quiz_submit',
                    quiz_date: currentDate,
                    answers: formattedAnswers
                }
            });

            if (error) throw error;
            setResult(data.results);
            
            // To show explanations, we need the correct answers (returned by API ideally)
            // But we don't have explanations from the server yet.
            // A more complete implementation would return the full result object with correct_option.
        } catch (err) {
            console.error("Submission failed:", err);
            alert("Couldn't submit the quiz. You might have already taken it today!");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-32 text-gold">
                <Loader2 className="w-12 h-12 animate-spin mb-4" />
                <p className="font-semibold tracking-wider text-sm uppercase">Loading Today's Challenge...</p>
            </div>
        );
    }

    if (questions.length === 0) {
        return (
            <div className="container mt-16 text-center">
                <Award size={48} className="mx-auto text-gold mb-4 opacity-50" />
                <h2 className="text-3xl font-bold mb-4">No Quiz Today</h2>
                <p className="text-secondary mb-8 text-lg">Check back tomorrow for a new legal challenge.</p>
                <Link to="/" className="premium-button premium-button--gold">Back Home</Link>
            </div>
        );
    }

    return (
        <div className="container mt-8 animate-fade-in pb-20 max-w-3xl">
            <div className="flex justify-between items-center mb-8">
                <Link to="/" className="flex items-center gap-2 text-secondary hover:text-white transition-colors text-sm font-semibold uppercase tracking-wider">
                    <ArrowLeft size={16} /> Back Home
                </Link>
                <Link to="/leaderboard" className="flex items-center gap-2 text-gold hover:text-white transition-colors text-sm font-semibold uppercase tracking-wider">
                    <Award size={16} /> Leaderboard
                </Link>
            </div>

            <div className="text-center mb-10">
                <h1 className="text-4xl font-extrabold mb-4 tracking-tight">Daily Legal Challenge</h1>
                <p className="text-tertiary">Date: {currentDate} • {questions.length} Questions</p>
                {result && (
                    <Motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-6 inline-block bg-gold/10 border border-gold/30 rounded-2xl p-6 shadow-glow-gold">
                        <h2 className="text-3xl font-bold text-gold flex items-center gap-3 justify-center mb-2">
                            <Award size={28} /> {result.total_earned} Points Earned!
                        </h2>
                        <p className="text-white text-lg">You got {result.correct_count} out of {questions.length} correct.</p>
                        {result.bonus_awarded > 0 && <p className="text-green text-sm font-bold mt-2">+{result.bonus_awarded} Flawless Bonus!</p>}
                    </Motion.div>
                )}
            </div>

            <div className="flex flex-col gap-6">
                {questions.map((q, i) => (
                    <div key={q.id} className="glass-card p-6 md:p-8">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-bold text-gold uppercase tracking-widest">Question {i + 1}</span>
                            <span className="status-chip border-white/20 text-secondary bg-white/5 text-[0.6rem] px-2 py-0.5">{q.difficulty}</span>
                        </div>
                        <h3 className="text-xl font-semibold text-white mb-6 leading-relaxed">{q.question_text}</h3>
                        
                        <div className="flex flex-col gap-3">
                            {['A', 'B', 'C', 'D'].map(opt => {
                                const optKey = `option_${opt.toLowerCase()}`;
                                if (!q[optKey]) return null;
                                
                                const isSelected = answers[q.id] === opt;
                                const isLocked = result != null;
                                
                                return (
                                    <button
                                        key={opt}
                                        disabled={isLocked}
                                        onClick={() => handleSelectOption(q.id, opt)}
                                        className={`w-full text-left p-4 rounded-xl border transition-all duration-300 ${
                                            isSelected
                                            ? 'bg-gold/20 border-gold/50 text-white'
                                            : 'bg-black/30 border-white/10 text-secondary hover:bg-white/5 hover:border-white/20'
                                        } ${isLocked ? 'cursor-default opacity-80' : ''}`}
                                    >
                                        <span className="font-bold mr-3 text-gold opacity-80">{opt}.</span>
                                        {q[optKey]}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            {!result && (
                <div className="mt-10 flex justify-center">
                    <button 
                        onClick={handleSubmit} 
                        disabled={isSubmitting || Object.keys(answers).length !== questions.length}
                        className="premium-button premium-button--gold disabled:opacity-50 disabled:cursor-not-allowed shadow-glow-gold px-12 py-4"
                    >
                        {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Submit Answers'}
                    </button>
                </div>
            )}
        </div>
    );
}
