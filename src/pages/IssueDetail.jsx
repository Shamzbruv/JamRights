import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, ShieldAlert, MessageCircle, FileCheck, CheckCircle, Scale, ChevronRight, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { Chatbot } from '../components/Chatbot';
import { supabase } from '../lib/supabase';
import { getIssueById, getCategoryByIssueId } from '../data/legalCategories';

export default function IssueDetail() {
    const { id } = useParams();
    const [issue, setIssue] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchIssue() {
            setIsLoading(true);
            try {
                const { data, error } = await supabase.from('legal_issues')
                    .select('*, legal_categories(slug), legal_chunks(*)')
                    .eq('slug', id)
                    .single();
                
                if (error || !data) throw error;
                
                // Map chunks back to expected shape
                const chunks = data.legal_chunks || [];
                const formattedIssue = {
                    ...data,
                    category_id: data.legal_categories?.slug || data.category_id,
                    overview: chunks.find(c => c.chunk_type === 'overview')?.content || '',
                    bullets: chunks.filter(c => c.chunk_type === 'bullet').sort((a,b) => a.position - b.position).map(c => c.content),
                    faqs: chunks.filter(c => c.chunk_type === 'faq_q').sort((a,b) => a.position - b.position).map(c => ({ q: c.content, a: c.answer })),
                    resources: chunks.filter(c => c.chunk_type === 'resource').sort((a,b) => a.position - b.position).map(c => ({ name: c.title, link: c.source_url }))
                };
                setIssue(formattedIssue);
            } catch (err) {
                console.warn("Error fetching issue from DB, falling back to local JS data:", err);
                const localFallback = getIssueById(id);
                if (localFallback) {
                    localFallback.category_id = getCategoryByIssueId(id);
                }
                setIssue(localFallback || null);
            } finally {
                setIsLoading(false);
            }
        }
        fetchIssue();
    }, [id]);

    const backLink = issue?.category_id ? `/categories?type=${issue.category_id}` : '/categories';

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-32 text-gold">
                <Loader2 className="w-12 h-12 animate-spin mb-4" />
                <p className="font-semibold tracking-wider text-sm uppercase">Reading Case File...</p>
            </div>
        );
    }

    if (!issue) {
        return (
            <div className="container mt-16 text-center">
                <ShieldAlert size={48} className="mx-auto text-danger mb-4 opacity-50" />
                <h2 className="text-3xl font-bold mb-4">Case File Not Found</h2>
                <p className="text-secondary mb-8 text-lg">The legal issue you are looking for does not exist or has been archived.</p>
                <Link to="/categories" className="premium-button premium-button--green">Access Categories</Link>
            </div>
        );
    }

    return (
        <div className="container mt-8 pb-20">
            <Link to={backLink} className="flex items-center gap-2 text-secondary mb-8 hover:text-white w-fit transition-colors text-sm font-semibold uppercase tracking-wider">
                <ArrowLeft size={16} /> Back to Library
            </Link>

            <div className="flex flex-col-reverse lg:flex-row gap-8 lg:gap-12 items-start lg:mt-4">

                {/* Main Content Area: Legal Case Brief */}
                <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex-1 w-full lg:w-2/3"
                >
                    <div className="mb-10 lg:mb-12">
                        <div className="flex items-center gap-3 mb-4 flex-wrap">
                            <span className="status-chip border-green/30 text-green bg-green/10 flex items-center gap-1.5"><ShieldAlert size={14}/> Verified Intelligence</span>
                            {issue.isUrgent && <span className="status-chip urgent shadow-glow-danger font-bold flex items-center gap-1.5"><Scale size={14}/> Time-Sensitive</span>}
                        </div>
                        <h1 className="text-4xl lg:text-5xl font-extrabold mb-4 tracking-tight">{issue.title}</h1>
                        <p className="text-tertiary font-medium text-sm flex items-center gap-2">
                            <CheckCircle size={14} className="text-green" /> Last verified: March 2026. For informational purposes only.
                        </p>
                    </div>

                    <div className="glass-card p-6 md:p-10 mb-8 border-t-2 border-t-green border-solid shadow-depth">
                        <h2 className="text-2xl font-bold mb-8 text-white">Overview of Your Rights</h2>
                        <p className="text-secondary text-lg leading-relaxed mb-8">{issue.overview}</p>
                        
                        <div className="bg-black/30 p-6 md:p-8 rounded-2xl mb-12 border border-solid border-white/5">
                            <h3 className="text-white text-xs font-bold uppercase tracking-widest mb-6 border-b border-solid border-white/10 pb-3 opacity-90">Key Provisions</h3>
                            <div className="flex flex-col gap-5">
                                {issue.bullets.map((bullet, idx) => (
                                    <div key={idx} className="flex items-start gap-4 group">
                                        <div className="mt-0.5 shrink-0 transition-opacity">
                                            <div className="w-5 h-5 rounded-full bg-green/10 flex items-center justify-center border border-solid border-green/30 text-green group-hover:bg-green/20">
                                                <ChevronRight size={12} style={{marginLeft: '1px'}} />
                                            </div>
                                        </div>
                                        <p className="text-secondary text-base leading-relaxed m-0">{bullet}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <h2 className="text-2xl font-bold mb-8 text-white mt-4">Frequently Asked Questions</h2>
                        <div className="flex flex-col gap-4">
                            {issue.faqs.map((faq, idx) => (
                                <div key={idx} className="bg-black/40 rounded-xl p-6 md:p-8 border border-solid border-white/5 transition-colors hover:border-white/10">
                                    <div className="flex items-start gap-4 mb-4">
                                        <span className="text-gold text-lg font-bold shrink-0 mt-0.5 opacity-80">Q.</span>
                                        <h4 className="text-white text-lg font-semibold leading-relaxed m-0">{faq.q}</h4>
                                    </div>
                                    <div className="flex items-start gap-4">
                                        <span className="text-tertiary text-xl font-bold shrink-0 opacity-40">A.</span>
                                        <p className="text-secondary text-base leading-relaxed m-0">{faq.a}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>

                {/* Action Sidebar */}
                <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="w-full lg:w-1/3 flex flex-col gap-6 lg:sticky lg:top-[120px]"
                >
                    <Chatbot issueSlug={id} categorySlug={issue.category_id} issueTitle={issue.title} />

                    <div className="glass-card--strong p-6 md:p-8 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-gold/10 blur-[40px] rounded-full pointer-events-none transition-all duration-500 group-hover:bg-gold/20"></div>
                        <h3 className="text-xl font-bold mb-4 flex items-center gap-3 relative z-10 text-white">
                            <MessageCircle size={22} className="text-gold shrink-0" /> Consult a Lawyer
                        </h3>
                        <p className="text-sm text-secondary mb-8 leading-relaxed relative z-10">Complex legal matters require professional representation. Browse vetted Jamaican attorneys available to take your case.</p>
                        <Link to="/directory" className="premium-button premium-button--gold w-full flex justify-center py-4 relative z-10 shadow-glow-gold rounded-xl">
                            Find Representation
                        </Link>
                    </div>

                    <div className="glass-card p-6 md:p-8 hover:bg-white/5 transition-colors">
                        <h3 className="text-xl font-bold mb-4 flex items-center gap-3 text-white">
                            <ShieldAlert size={22} className="text-green shrink-0" /> Free Case Triage
                        </h3>
                        <p className="text-sm text-secondary mb-8 leading-relaxed">Unsure where you stand? Take our interactive diagnostic to assess the strength and urgency of your situation.</p>
                        <Link to="/triage" className="premium-button premium-button--ghost w-full flex justify-center py-4 border border-solid border-green/30 text-green hover:bg-green/10 font-semibold rounded-xl">
                            Start Diagnostic Check
                        </Link>
                    </div>

                    <div className="glass-card p-6 md:p-8 bg-black/40 border-white/5">
                        <h3 className="text-lg font-bold mb-6 flex items-center gap-3 text-white opacity-90 m-0">
                            <FileCheck size={20} className="text-tertiary shrink-0" /> Official Resources
                        </h3>
                        <div className="flex flex-col gap-3">
                            {issue.resources.map((res, idx) => (
                                <a key={idx} href={res.link} download target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-solid border-transparent hover:border-gold/20 hover:bg-white/10 transition-all duration-300 group">
                                    <span className="text-sm font-medium text-secondary group-hover:text-white transition-colors truncate pr-4">{res.name}</span>
                                    <div className="text-tertiary group-hover:text-gold transition-colors shrink-0 bg-black/50 p-2.5 rounded-lg border border-solid border-transparent group-hover:border-gold/20 flex items-center justify-center">
                                        <Download size={16} />
                                    </div>
                                </a>
                            ))}
                        </div>
                    </div>
                </motion.div>

            </div>
        </div>
    );
}
