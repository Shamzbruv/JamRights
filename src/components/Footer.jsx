import { PhoneCall, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="mt-8 px-4 py-8 border-t border-solid" style={{ borderColor: 'var(--line-soft)', backgroundColor: 'var(--glass-dark)' }}>
            <div className="container flex flex-col items-center justify-center text-center gap-8">
                
                <div className="glass-card--strong p-8 text-center relative overflow-hidden" style={{ width: '100%', maxWidth: '900px', borderRadius: '24px' }}>
                    {/* Subtle warning glow */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-24 bg-gold/10 blur-[50px] pointer-events-none"></div>
                    
                    <div className="flex items-center justify-center gap-3 text-gold mb-4 relative z-10">
                        <AlertTriangle size={28} />
                        <h3 className="m-0 text-2xl font-bold tracking-tight">Emergency Assistance</h3>
                    </div>
                    <p className="text-secondary mx-auto mb-8 max-w-2xl text-base leading-relaxed relative z-10">
                        If you are in immediate physical danger, contact the appropriate authorities. JamRights provides legal intelligence, not emergency dispatch.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
                        <div className="glass-card flex flex-col items-center justify-center p-6 border-gold/10 hover:border-gold/30">
                            <div className="icon-orb mb-4" style={{ background: 'rgba(212, 175, 55, 0.1)' }}>
                                <PhoneCall size={24} className="text-gold" />
                            </div>
                            <div className="text-primary font-semibold text-base mb-1">Police</div>
                            <div className="text-white text-2xl font-bold tracking-widest">119</div>
                        </div>

                        <div className="glass-card flex flex-col items-center justify-center p-6 border-danger/10 hover:border-danger/30">
                            <div className="icon-orb mb-4" style={{ background: 'rgba(207, 61, 61, 0.1)' }}>
                                <PhoneCall size={24} className="text-danger" />
                            </div>
                            <div className="text-primary font-semibold text-base mb-1">Ambulance & Fire</div>
                            <div className="text-white text-2xl font-bold tracking-widest">110</div>
                        </div>

                        <div className="glass-card flex flex-col items-center justify-center p-6 border-green/10 hover:border-green/30">
                            <div className="icon-orb mb-4" style={{ background: 'rgba(11, 112, 66, 0.1)' }}>
                                <PhoneCall size={24} className="text-green" />
                            </div>
                            <div className="text-primary font-semibold text-base mb-1">Domestic Abuse</div>
                            <div className="text-white text-lg font-bold tracking-wider">876-929-2997</div>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col items-center gap-3 text-tertiary text-sm mt-4">
                    <div className="flex items-center gap-2">
                        <ShieldCheck size={16} />
                        <span className="font-medium tracking-wide">Secure Legal Intelligence</span>
                    </div>
                    <div>&copy; {new Date().getFullYear()} JamRights. For informational purposes only. Do not interpret as formal legal counsel.</div>
                </div>
            </div>
        </footer>
    );
}
