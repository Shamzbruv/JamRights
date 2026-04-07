import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Scale, Globe, ChevronRight } from 'lucide-react';

export default function Landing() {
  return (
    <div style={{ backgroundColor: '#030507', color: 'white', minHeight: '100vh', overflowX: 'hidden', fontFamily: 'var(--font-family, sans-serif)' }}>
      
      {/* Navbar */}
      <nav style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 50, padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(10px)' }}>
            <Scale size={20} className="text-gold" />
          </div>
          <span style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.02em' }}>JamRights</span>
        </div>
        <Link to="/login" className="premium-button premium-button--ghost" style={{ border: '1px solid rgba(255,255,255,0.2)', padding: '0.5rem 1.5rem', fontSize: '0.875rem' }}>
          Sign In
        </Link>
      </nav>

      {/* Hero Section */}
      <section style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '6rem 1.5rem 3rem' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 0 }}>
          <img 
            src="/images/luxury_scales_hero_1773957882487.png" 
            alt="Hero Background" 
            style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.4, mixBlendMode: 'screen' }}
          />
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(to top, #030507 5%, transparent 60%, rgba(3,5,7,0.7) 100%)' }}></div>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(to right, rgba(3,5,7,0.6) 0%, transparent 100%)' }}></div>
        </div>

        <div style={{ position: 'relative', zIndex: 10, maxWidth: '800px', margin: '0 auto', textAlign: 'center', marginTop: '3rem' }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', borderRadius: '999px', border: '1px solid rgba(212,175,55,0.3)', background: 'rgba(212,175,55,0.05)', marginBottom: '2rem', backdropFilter: 'blur(10px)' }}>
              <span style={{ color: 'var(--accent-secondary)', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>The Future of Legal Power</span>
            </div>
            
            <h1 style={{ fontSize: 'clamp(2.5rem, 5vw, 4.5rem)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '1.5rem', textShadow: '0 10px 30px rgba(0,0,0,0.5)', lineHeight: 1.1 }}>
              Justice, Redefined<br/>For The Modern Era.
            </h1>
            
            <p style={{ fontSize: 'clamp(1rem, 2vw, 1.25rem)', color: 'var(--text-secondary)', marginBottom: '2.5rem', maxWidth: '600px', margin: '0 auto 2.5rem', lineHeight: 1.6 }}>
              JamRights is the exclusive mobile command center for your legal disputes. Unprecedented access to elite counsel, military-grade encrypted evidence vaults, and AI-driven case triage.
            </p>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              <Link to="/login" className="premium-button premium-button--gold" style={{ padding: '1rem 2rem', fontSize: '1.125rem' }}>
                Enter The Vault <ChevronRight size={20} />
              </Link>
              <a href="#features" className="premium-button premium-button--ghost" style={{ padding: '1rem 2rem', fontSize: '1.125rem', border: '1px solid rgba(255,255,255,0.2)' }}>
                Explore Platform
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Feature 1: The Vault */}
      <section id="features" style={{ padding: '6rem 1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', position: 'relative' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', alignItems: 'center', gap: '4rem', flexWrap: 'wrap' }}>
          
          <motion.div 
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            style={{ flex: '1 1 400px' }}
          >
            <div className="icon-orb" style={{ marginBottom: '1.5rem' }}>
              <Shield size={24} className="text-green" />
            </div>
            <h2 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 700, marginBottom: '1.5rem' }}>Bank-Grade Secure Vault.</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', lineHeight: 1.6, marginBottom: '2rem' }}>
              Your legal documents, evidence, and conversations are locked behind advanced encryption algorithms. Build your case with complete peace of mind knowing your data is impenetrable.
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, color: 'var(--text-secondary)', fontWeight: 500, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><ChevronRight size={16} className="text-green"/> Zero-Knowledge Architecture</li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><ChevronRight size={16} className="text-green"/> Immutable Evidence Timestamps</li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><ChevronRight size={16} className="text-green"/> Private Cloud Infrastructure</li>
            </ul>
          </motion.div>

          <div style={{ flex: '1 1 400px' }}>
            <div style={{ position: 'relative', borderRadius: '2rem', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)', boxShadow: 'var(--shadow-depth)', transform: 'rotate(2deg)' }}>
              <img src="/images/secure_vault_feature_1773957894396.png" alt="Secure Vault" style={{ width: '100%', height: 'auto', display: 'block' }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top right, rgba(11,112,66,0.2), transparent)', mixBlendMode: 'overlay', pointerEvents: 'none' }}></div>
            </div>
          </div>
          
        </div>
      </section>

      {/* Feature 2: Elite Network */}
      <section style={{ padding: '6rem 1.5rem', position: 'relative', background: 'linear-gradient(to bottom, transparent, rgba(255,255,255,0.02))' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', alignItems: 'center', gap: '4rem', flexWrap: 'wrap-reverse' }}>
          
          <div style={{ flex: '1 1 400px' }}>
            <div style={{ position: 'relative', borderRadius: '2rem', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)', boxShadow: 'var(--shadow-depth)', transform: 'rotate(-2deg)' }}>
              <img src="/images/lawyer_network_feature_1773957907761.png" alt="Lawyer Network" style={{ width: '100%', height: 'auto', display: 'block' }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top right, rgba(212,175,55,0.2), transparent)', mixBlendMode: 'overlay', pointerEvents: 'none' }}></div>
            </div>
          </div>

          <motion.div 
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            style={{ flex: '1 1 400px' }}
          >
            <div className="icon-orb" style={{ borderColor: 'rgba(212,175,55,0.3)', marginBottom: '1.5rem' }}>
              <Globe size={24} className="text-gold" />
            </div>
            <h2 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 700, marginBottom: '1.5rem' }}>Elite Counsel, Globally.</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', lineHeight: 1.6, marginBottom: '2rem' }}>
              Gain exclusive access to a curated network of top-tier legal professionals. From corporate litigation to personal defense, find exactly who you need, right when you need it.
            </p>
            <Link to="/login" className="text-gold" style={{ fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              Discover Attorneys <ChevronRight size={18} />
            </Link>
          </motion.div>

        </div>
      </section>

      {/* Final CTA */}
      <section style={{ padding: '8rem 1.5rem', textAlign: 'center', position: 'relative', borderTop: '1px solid rgba(255,255,255,0.05)', backgroundColor: '#030507' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at center, rgba(212,175,55,0.05) 0%, transparent 50%)', pointerEvents: 'none' }}></div>
        <div style={{ maxWidth: '800px', margin: '0 auto', position: 'relative', zIndex: 10 }}>
          <Scale size={48} className="text-gold" style={{ margin: '0 auto 2rem', opacity: 0.8, display: 'block' }} />
          <h2 style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: 800, marginBottom: '2rem', letterSpacing: '-0.02em', lineHeight: 1.1 }}>Step into the future.</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', marginBottom: '3rem' }}>
            Join thousands of citizens empowered by JamRights to take command of their legal destiny.
          </p>
          <Link to="/login" className="premium-button premium-button--gold" style={{ padding: '1.25rem 2.5rem', fontSize: '1.125rem', display: 'inline-flex', boxShadow: 'var(--glow-gold)' }}>
            Create Your Vault Access
          </Link>
        </div>
      </section>
      
    </div>
  );
}
