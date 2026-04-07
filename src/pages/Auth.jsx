import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Lock, ChevronRight, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Auth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const navigate = useNavigate();

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        // Navigation is handled by ProtectedRoute automatically when session changes
        navigate('/');
      } else {
        const { data, error } = await supabase.auth.signUp({ 
            email, 
            password
        });
        if (error) throw error;
        
        // After signup, force them to the pricing page
        if (data.session) {
            navigate('/pricing');
        } else {
            setMessage({ text: 'Secure vault created. Check your email for the confirmation link.', type: 'success' });
        }
      }
    } catch (error) {
      setMessage({ text: error.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setLoading(true);
    setMessage({ text: '', type: '' });
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        // Optional: Redirect to pricing after successful signup/login
        options: {
          redirectTo: `${window.location.origin}/pricing`
        }
      });
      if (error) throw error;
      // No need to setLoading(false) here because the page will redirect to Google
    } catch (error) {
      setMessage({ text: error.message, type: 'error' });
      setLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: 'var(--bg-app)', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', position: 'relative', overflow: 'hidden' }}>
        {/* Ambient background glows */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-green/10 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-gold/5 blur-[120px] rounded-full pointer-events-none"></div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="glass-card--strong mirror-gloss"
        style={{ width: '100%', maxWidth: '28rem', padding: '2.5rem', borderRadius: '1.5rem', position: 'relative', zIndex: 10 }}
      >
        <div className="text-center mb-10">
            <div className="icon-orb mx-auto mb-6" style={{ width: '80px', height: '80px', background: 'rgba(212, 175, 55, 0.1)', borderColor: 'rgba(212, 175, 55, 0.3)' }}>
                <ShieldAlert size={40} className="text-gold" />
            </div>
            <h1 className="text-3xl font-extrabold mb-2 tracking-tight text-white drop-shadow-md">JamRights Vault</h1>
            <p className="text-secondary text-sm">Secure, encrypted access to legal intelligence.</p>
        </div>

        {message.text && (
            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`p-4 rounded-xl mb-6 text-sm flex items-center gap-3 backdrop-blur-md`} 
                style={{ 
                    backgroundColor: message.type === 'error' ? 'rgba(207, 61, 61, 0.1)' : 'rgba(26, 143, 92, 0.1)',
                    color: message.type === 'error' ? '#ff8a8a' : '#4deda8',
                    border: `1px solid ${message.type === 'error' ? 'rgba(207, 61, 61, 0.2)' : 'rgba(26, 143, 92, 0.2)'}` 
                }}
            >
                <AlertTriangle size={18} className="shrink-0" />
                <span>{message.text}</span>
            </motion.div>
        )}

        <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Email Address</label>
            <input 
              type="email" 
              className="premium-input bg-black/50"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
            />
          </div>
          <div>
            <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Password</label>
            <input 
              type="password" 
              className="premium-input bg-black/50"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
            />
          </div>
          
          <button type="submit" disabled={loading} className="premium-button premium-button--green" style={{ width: '100%', marginTop: '1.5rem', padding: '1rem', boxShadow: 'var(--glow-green)' }}>
            {loading ? 'Authenticating...' : (
                <>
                    {isLogin ? <Lock size={18} /> : <ShieldAlert size={18} />} 
                    {isLogin ? 'Secure Login' : 'Create Vault'}
                </>
            )}
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', margin: '2rem 0' }}>
            <div style={{ flex: 1, height: '1px', background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.1))' }}></div>
            <span style={{ color: 'var(--text-tertiary)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>or sign in with</span>
            <div style={{ flex: 1, height: '1px', background: 'linear-gradient(to left, transparent, rgba(255,255,255,0.1))' }}></div>
        </div>

        <button 
          type="button" 
          onClick={handleGoogleAuth} 
          disabled={loading} 
          className="premium-button premium-button--ghost" 
          style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', padding: '0.75rem', border: '1px solid rgba(255,255,255,0.1)' }}
        >
          <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" style={{ width: '20px', height: '20px' }} />
          <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>Continue with Google</span>
        </button>

        <div style={{ marginTop: '2rem', textAlign: 'center', paddingTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            <button 
                onClick={() => { setIsLogin(!isLogin); setMessage({text:'', type:''}); }} 
                className="text-gold"
                style={{ fontSize: '0.875rem', fontWeight: 600, border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem', margin: '0 auto' }}
            >
                {isLogin ? "Don't have a vault? Request Access" : "Already registered? Login"} <ChevronRight size={16} />
            </button>
        </div>
      </motion.div>
    </div>
  );
}
