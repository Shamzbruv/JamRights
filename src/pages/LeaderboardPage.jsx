import React, { useState, useEffect } from 'react';
import { motion as Motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Loader2, ArrowLeft, Trophy, Medal } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function LeaderboardPage() {
    const [leaders, setLeaders] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            setIsLoading(true);
            try {
                // By default the edge function returns the top 10 all-time or currently active period.
                const { data, error } = await supabase.functions.invoke('jamrights-api', {
                    method: 'POST',
                    body: { action: 'leaderboard' }
                });

                if (error) throw error;
                if (data?.leaderboard) {
                    setLeaders(data.leaderboard);
                }
            } catch {
                setFailed(true);
            } finally {
                setIsLoading(false);
            }
        };
        fetchLeaderboard();
    }, []);

    const getRankIcon = (index) => {
        if (index === 0) return <Trophy className="text-gold w-6 h-6" />;
        if (index === 1) return <Medal className="text-gray-300 w-6 h-6" />;
        if (index === 2) return <Medal className="text-amber-700 w-6 h-6" />;
        return <span className="font-bold text-secondary w-6 text-center">{index + 1}</span>;
    };

    return (
        <div className="container mt-8 animate-fade-in pb-20 max-w-4xl">
            <div className="flex justify-between items-center mb-10">
                <Link to="/daily-quiz" className="flex items-center gap-2 text-secondary hover:text-white transition-colors text-sm font-semibold uppercase tracking-wider">
                    <ArrowLeft size={16} /> Back to Quiz
                </Link>
            </div>

            <div className="text-center mb-12">
                <div className="inline-flex justify-center items-center w-20 h-20 rounded-full bg-gold/10 border border-gold/30 mb-6 shadow-glow-gold">
                    <Trophy size={40} className="text-gold" />
                </div>
                <h1 className="text-4xl lg:text-5xl font-extrabold mb-4 tracking-tight">Top Legal Minds</h1>
                <p className="text-secondary text-lg">Jamaica’s daily hall of fame for constitutional knowledge.</p>
            </div>

            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20 text-gold">
                    <Loader2 className="w-10 h-10 animate-spin mb-4" />
                    <p className="font-semibold tracking-wider text-sm uppercase">Loading Rankings...</p>
                </div>
            ) : failed ? (
                <p role="alert">The leaderboard couldn’t load. Reload the page to try again.</p>
            ) : leaders.length === 0 ? (
                <div className="text-center p-10 bg-black/30 border border-white/5 rounded-2xl">
                    <p className="text-secondary">No one has placed on the leaderboard yet. Be the first!</p>
                </div>
            ) : (
                <div className="flex flex-col gap-4">
                    {leaders.map((leader, index) => (
                        <Motion.div
                            key={index}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className={`flex items-center justify-between p-6 rounded-2xl border transition-all ${
                                index === 0 
                                ? 'bg-gold/10 border-gold/40 shadow-glow-gold'
                                : 'bg-black/40 border-white/5 hover:bg-white/5'
                            }`}
                        >
                            <div className="flex items-center gap-6">
                                <div className="w-12 flex justify-center">{getRankIcon(index)}</div>
                                <div>
                                    <h3 className="text-xl font-bold text-white mb-1">
                                        Anonymous User
                                    </h3>
                                    <span className="text-xs font-semibold text-tertiary uppercase tracking-widest">{leader.period} Score</span>
                                </div>
                            </div>
                            <div className="text-right">
                                <span className={`text-3xl font-black ${index === 0 ? 'text-gold' : 'text-white'}`}>
                                    {leader.points}
                                </span>
                                <span className="text-sm font-semibold text-secondary ml-2 uppercase">pts</span>
                            </div>
                        </Motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}
