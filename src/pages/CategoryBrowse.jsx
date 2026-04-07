import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, FileText, Scale, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { motion } from 'framer-motion';
import { legalCategories } from '../data/legalCategories';

export default function CategoryBrowse() {
    const [searchParams] = useSearchParams();
    const categoryId = searchParams.get('type');
    
    const [categories, setCategories] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchCategories() {
            setIsLoading(true);
            try {
                let query = supabase
                    .from('legal_categories')
                    .select('id, slug, title, description, sort_order, legal_issues(id, slug, title, summary, is_urgent)')
                    .order('sort_order', { ascending: true });
                
                if (categoryId) {
                    const isUUID = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(categoryId);
                    if (isUUID) {
                        query = query.eq('id', categoryId);
                    } else {
                        query = query.eq('slug', categoryId);
                    }
                }

                const { data, error } = await query;
                
                if (error) throw error;
                
                // Sort the nested issues locally since foreign table ordering can be tricky in older Supabase clients without explicit configuration
                // Map description for backward compatibility
                const sortedData = data.map(cat => ({
                    ...cat,
                    desc: cat.description,
                    issues: cat.legal_issues || []
                }));

                setCategories(sortedData);
            } catch (err) {
                console.warn("Supabase fetch failed, falling back to local JSON data...", err);
                const localData = categoryId && legalCategories[categoryId]
                    ? [legalCategories[categoryId]]
                    : Object.values(legalCategories);
                setCategories(localData);
            } finally {
                setIsLoading(false);
            }
        }
        fetchCategories();
    }, [categoryId]);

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
        <div className="container mt-8 animate-fade-in">
            <Link to="/" className="flex items-center gap-2 text-secondary mb-8 hover:text-white w-fit transition-colors text-sm font-semibold uppercase tracking-wider">
                <ArrowLeft size={16} /> Back to Home
            </Link>

            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-32 text-gold">
                    <Loader2 className="w-12 h-12 animate-spin mb-4" />
                    <p className="font-semibold tracking-wider text-sm uppercase">Loading Legal Database...</p>
                </div>
            ) : (
                <>
                {categories.map((data, idx) => (
                    <div key={idx} className="mb-16">
                    <div className="mb-8 border-b border-solid border-white/10 pb-4">
                        <h1 className={categories.length === 1 ? "text-4xl font-bold text-primary mb-3 tracking-tight" : "text-3xl font-bold text-primary mb-2 tracking-tight"}>
                            {data.title}
                        </h1>
                        <p className="text-secondary text-lg max-w-3xl leading-relaxed">{data.desc}</p>
                    </div>

                    <motion.div 
                        variants={containerVariants}
                        initial="hidden"
                        animate="show"
                        className="grid grid-cols-1 md:grid-cols-2 gap-6"
                    >
                        {data.issues.map((issue) => (
                            <motion.div variants={itemVariants} key={issue.id} className="h-full">
                                <div className="glass-card flex flex-col justify-between h-full p-6 relative overflow-hidden group">
                                    {issue.isUrgent && (
                                        <div className="absolute top-0 left-0 w-1 h-full bg-danger"></div>
                                    )}
                                    {!issue.isUrgent && (
                                        <div className="absolute top-0 left-0 w-1 h-full bg-green"></div>
                                    )}

                                    <div className="mb-6 pl-3">
                                        <div className="flex justify-between items-start mb-3 gap-4">
                                            <h3 className="text-xl font-bold text-primary leading-tight">{issue.title}</h3>
                                            {issue.isUrgent && (
                                                <span className="status-chip urgent shrink-0 shadow-glow-danger font-bold">URGENT</span>
                                            )}
                                        </div>
                                        <p className="text-secondary leading-relaxed text-sm">{issue.summary}</p>
                                    </div>

                                    <div className="flex flex-col sm:flex-row gap-3 mt-auto pl-3">
                                        <Link to={`/issue/${issue.slug || issue.id}`} className="premium-button premium-button--ghost border border-solid border-white/10 flex-1 text-sm bg-white/5 hover:bg-white/10">
                                            <FileText size={16} /> Read Rights
                                        </Link>
                                        <Link to="/triage" className="premium-button premium-button--green flex-1 text-sm">
                                            <Scale size={16} /> Get Help
                                        </Link>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            ))}
            </>
            )}

            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-16 glass-card--strong text-center p-10 mirror-gloss rounded-3xl"
            >
                <div className="relative z-10">
                    <h3 className="text-2xl font-bold mb-3">Don't see your issue listed?</h3>
                    <p className="text-secondary mb-8 max-w-2xl mx-auto text-lg">
                        Take our interactive triage questionnaire to diagnose your situation, or consult with a verified attorney directly.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <Link to="/triage" className="premium-button premium-button--gold py-3 px-8 text-base shadow-glow-gold">
                            Start Diagnostics
                        </Link>
                        <Link to="/directory" className="premium-button premium-button--ghost border border-solid border-white/20 py-3 px-8 text-base">
                            Find a Lawyer
                        </Link>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
