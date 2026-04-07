import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthProvider';
import { supabase } from '../lib/supabase';
import { Link } from 'react-router-dom';
import { 
  User, Shield, CreditCard, History, Settings, LogOut, 
  Save, AlertTriangle, FileText, Upload, Trash2, 
  Bookmark, ArrowRight, CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Profile() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('personal');

  // Personal Info State
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [isSavingPersonal, setIsSavingPersonal] = useState(false);
  const [personalMsg, setPersonalMsg] = useState('');
  const [personalErr, setPersonalErr] = useState('');

  // Security State
  const [newPassword, setNewPassword] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [securityMsg, setSecurityMsg] = useState('');
  const [securityErr, setSecurityErr] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  // Preferences State
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [smsNotifs, setSmsNotifs] = useState(false);
  const [marketingNotifs, setMarketingNotifs] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.user_metadata?.full_name || '');
      setPhone(user.user_metadata?.phone || '');
    }
  }, [user]);

  // --- Handlers ---
  const handleUpdatePersonal = async (e) => {
    e.preventDefault();
    setIsSavingPersonal(true);
    setPersonalMsg(''); setPersonalErr('');
    try {
      const { error } = await supabase.auth.updateUser({
        data: { full_name: fullName, phone: phone }
      });
      if (error) throw error;
      setPersonalMsg('Profile updated successfully!');
    } catch (err) {
      setPersonalErr(err.message || 'Failed to update profile.');
    } finally {
      setIsSavingPersonal(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      setSecurityErr('Password must be at least 6 characters.');
      return;
    }
    setIsUpdatingPassword(true);
    setSecurityMsg(''); setSecurityErr('');
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setSecurityMsg('Password updated successfully!');
      setNewPassword('');
    } catch (err) {
      setSecurityErr(err.message || 'Failed to update password.');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm("Are you sure you want to delete your account? This action cannot be undone.")) return;
    setIsDeleting(true);
    setSecurityErr('');
    try {
      const { error } = await supabase.rpc('delete_user');
      if (error) throw error;
      await supabase.auth.signOut();
    } catch (err) {
      console.error(err);
      setSecurityErr('Failed to delete account. Please ensure the backend function is configured or contact support.');
      setIsDeleting(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  // --- Mock Data ---
  const mockDocuments = [
    { id: 1, name: 'Employment_Contract_2023.pdf', size: '2.4 MB', date: 'Oct 12, 2025' },
    { id: 2, name: 'Notice_of_Eviction_Scan.jpg', size: '1.1 MB', date: 'Nov 05, 2025' }
  ];

  const mockTriageHistory = [
    { id: 1, issue: 'Unfair Dismissal', date: 'Jan 15, 2026', status: 'Reviewed', recommended: 'Employment Law' },
    { id: 2, issue: 'Landlord Dispute', date: 'Nov 08, 2025', status: 'Pending', recommended: 'Property Law' }
  ];

  const mockSavedLawyers = [
    { id: 'l2', name: 'Althea Anderson, KC', specialty: 'Criminal Defense' },
    { id: 'l1', name: 'Nicola Campbell, Esq.', specialty: 'Family & Divorce' }
  ];

  const mockSavedTopics = [
    { id: '1', title: 'Workplace Discrimination Rights', path: '/categories' },
    { id: '2', title: 'Tenant Eviction Process in Jamaica', path: '/categories' }
  ];

  // --- Render Tabs ---
  const renderTabContent = () => {
    switch(activeTab) {
      case 'personal':
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 md:p-8">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3 text-white border-b border-solid border-white/10 pb-4">
              <User className="text-gold" size={24} /> Identification Identity
            </h2>

            {personalMsg && <div className="bg-green/10 border border-solid border-green/30 text-green p-4 rounded-xl mb-6 flex items-center gap-3"><CheckCircle2 size={18}/> {personalMsg}</div>}
            {personalErr && <div className="bg-danger/10 border border-solid border-danger/30 text-danger p-4 rounded-xl mb-6 flex items-center gap-3"><AlertTriangle size={18}/> {personalErr}</div>}

            <form onSubmit={handleUpdatePersonal} className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-tertiary text-xs uppercase font-bold tracking-wider">Email Address (Read Only)</label>
                <input type="email" value={user?.email || 'user@example.com'} disabled className="premium-input bg-black/30 opacity-70 cursor-not-allowed" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-secondary text-xs uppercase font-bold tracking-wider">Full Legal Name</label>
                <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Enter exact name" className="premium-input bg-black/50" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-secondary text-xs uppercase font-bold tracking-wider">Contact Number</label>
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. 876-000-0000" className="premium-input bg-black/50" />
              </div>
              <div className="flex justify-end mt-2">
                <button type="submit" disabled={isSavingPersonal} className="premium-button premium-button--gold py-3 px-8 flex items-center gap-2">
                  <Save size={18} /> {isSavingPersonal ? 'Committing...' : 'Commit Changes'}
                </button>
              </div>
            </form>

            <div className="my-12 w-full h-px bg-white/10"></div>

            <h2 className="text-2xl font-bold mb-3 flex items-center gap-3 text-white">
              <FileText className="text-gold" size={24} /> Encrypted Vault
            </h2>
            <p className="text-secondary mb-6 text-sm">Upload evidence or notices to securely attach to your active files.</p>
            
            <div className="border border-dashed border-white/20 bg-black/30 rounded-2xl p-8 text-center mb-8 hover:border-gold/50 transition-colors group cursor-pointer">
              <Upload size={36} className="text-tertiary mx-auto mb-4 group-hover:text-gold transition-colors group-hover:scale-110" />
              <p className="font-semibold text-white mb-1">Click to browse or drag and drop</p>
              <p className="text-tertiary text-xs">PDF, JPG, PNG up to 10MB (E2E Encrypted)</p>
            </div>

            <div className="flex flex-col gap-3">
              {mockDocuments.map(doc => (
                <div key={doc.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-solid border-white/5 hover:bg-white/10 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className="bg-black/50 p-3 rounded-lg"><FileText size={20} className="text-gold" /></div>
                    <div>
                      <p className="font-semibold text-white text-sm mb-0.5">{doc.name}</p>
                      <p className="text-tertiary text-xs m-0">{doc.size} • Captured {doc.date}</p>
                    </div>
                  </div>
                  <button className="text-tertiary hover:text-danger p-2 transition-colors bg-black/20 hover:bg-danger/10 rounded-lg group-hover:opacity-100 opacity-50">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        );

      case 'security':
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 md:p-8">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3 text-white border-b border-solid border-white/10 pb-4">
              <Shield className="text-gold" size={24}/> Credential Security
            </h2>

            {securityMsg && <div className="bg-green/10 border border-solid border-green/30 text-green p-4 rounded-xl mb-6 flex items-center gap-3"><CheckCircle2 size={18}/> {securityMsg}</div>}
            {securityErr && <div className="bg-danger/10 border border-solid border-danger/30 text-danger p-4 rounded-xl mb-6 flex items-center gap-3"><AlertTriangle size={18}/> {securityErr}</div>}

            <div className="mb-12">
              <h3 className="text-lg font-bold mb-4 text-white">Access Key Renewal</h3>
              <form onSubmit={handleUpdatePassword} className="flex flex-col sm:flex-row items-end gap-4">
                <div className="flex-1 w-full flex flex-col gap-2">
                  <label className="text-secondary text-xs uppercase font-bold tracking-wider">New Password</label>
                  <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Minimum 6 characters required" className="premium-input bg-black/50" />
                </div>
                <button type="submit" disabled={isUpdatingPassword} className="premium-button premium-button--ghost py-3.5 px-6 border border-solid border-white/20 whitespace-nowrap w-full sm:w-auto">
                  {isUpdatingPassword ? 'Processing...' : 'Update Key'}
                </button>
              </form>
            </div>

            <div className="bg-danger/5 border border-solid border-danger/20 rounded-2xl p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-danger/10 blur-[40px] pointer-events-none rounded-full"></div>
                <h3 className="text-xl text-danger font-bold flex items-center gap-3 mb-3 relative z-10"><AlertTriangle size={20} /> Permanent Erasure</h3>
                <p className="text-secondary text-sm leading-relaxed mb-6 relative z-10 max-w-xl">
                    Deploying this action permanently annihilates your profile, active case files, stored vault evidence, and communication history. This cannot be reversed.
                </p>
                <button type="button" onClick={handleDeleteAccount} disabled={isDeleting} className="premium-button bg-danger/10 text-danger border border-solid border-danger/30 hover:bg-danger/20 py-3 px-6 relative z-10 font-bold transition-colors">
                    {isDeleting ? 'Executing Erasure...' : 'Annihilate Account'}
                </button>
            </div>
          </motion.div>
        );

      case 'subscription':
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 md:p-8">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3 text-white border-b border-solid border-white/10 pb-4">
              <CreditCard className="text-gold" size={24}/> Membership Tier
            </h2>
            
            <div className="glass-card--strong bg-black/40 border-gold/30 p-8 rounded-3xl mb-8 relative overflow-hidden shadow-glow-gold">
                <div className="absolute top-0 right-0 w-48 h-48 bg-gold/10 blur-[50px] pointer-events-none rounded-full"></div>
                
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-6 relative z-10">
                    <div>
                        <p className="text-tertiary text-xs uppercase font-bold tracking-widest mb-2">Active Authorization</p>
                        <h3 className="text-3xl font-extrabold text-gold mb-2">Basic Citizen</h3>
                        <p className="text-secondary text-sm">Standard platform access and directory discovery.</p>
                    </div>
                    <div className="shrink-0">
                        <span className="status-chip border-green/30 text-green bg-green/10 font-bold px-4 py-1.5 shadow-glow-green">Active Status</span>
                    </div>
                </div>
            </div>

            <div className="bg-black/30 border border-solid border-white/10 p-6 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-6">
                <div>
                    <h4 className="font-bold text-white mb-2 text-lg">Elevate to Legal Pro</h4>
                    <p className="text-secondary text-sm m-0">Unlock advanced AI analysis, priority routing, and unlimited secure vault storage.</p>
                </div>
                <Link to="/pricing" className="premium-button premium-button--gold py-3 px-8 shrink-0 shadow-glow-gold">
                    View Upgrade Tiers
                </Link>
            </div>
          </motion.div>
        );

      case 'history':
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 md:p-8">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3 text-white border-b border-solid border-white/10 pb-4">
              <History className="text-gold" size={24}/> Activity Log
            </h2>

            <div className="mb-10">
              <h3 className="text-lg font-bold text-white mb-4">Triage Submissions</h3>
              {mockTriageHistory.length === 0 ? (
                <p className="text-secondary text-sm">No analysis submissions on record.</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {mockTriageHistory.map(item => (
                    <div key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white/5 rounded-xl border border-solid border-white/5 gap-4">
                      <div>
                        <p className="font-bold text-white text-base mb-1">{item.issue}</p>
                        <p className="text-tertiary text-xs m-0">{item.date} • Routed: {item.recommended}</p>
                      </div>
                      <div className="shrink-0">
                          <span className={`status-chip font-bold px-3 py-1 text-xs ${item.status === 'Reviewed' ? 'border-green/30 text-green bg-green/10 shadow-glow-green' : 'border-gold/30 text-gold bg-gold/10'}`}>
                            {item.status}
                          </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mb-10">
              <h3 className="text-lg font-bold text-white mb-4">Network Bookmarks</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {mockSavedLawyers.map(lawyer => (
                  <div key={lawyer.id} className="p-5 bg-black/40 rounded-2xl border border-solid border-white/10 hover:border-white/30 transition-colors group">
                    <p className="font-bold text-white text-base mb-1">{lawyer.name}</p>
                    <p className="text-tertiary text-xs mb-4">{lawyer.specialty}</p>
                    <Link to={`/lawyer/${lawyer.id}`} className="text-gold text-xs font-bold uppercase tracking-wider flex items-center gap-1 group-hover:gap-2 transition-all">
                      Access Profile <ArrowRight size={14} />
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold text-white mb-4">Tracked Library Nodes</h3>
              <div className="flex flex-col gap-2">
                {mockSavedTopics.map(topic => (
                  <Link key={topic.id} to={topic.path} className="flex items-center gap-3 p-4 bg-white/5 rounded-xl border border-solid border-white/5 hover:bg-white/10 transition-colors text-white font-medium text-sm">
                    <Bookmark size={18} className="text-gold" />
                    {topic.title}
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        );

      case 'preferences':
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 md:p-8">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3 text-white border-b border-solid border-white/10 pb-4">
              <Settings className="text-gold" size={24}/> System Configurations
            </h2>

            <div className="flex flex-col gap-6">
              
              <div className="flex justify-between items-center pb-6 border-b border-solid border-white/10">
                <div className="pr-4">
                  <h4 className="font-bold text-white text-base mb-1">Encrypted Email Comm.</h4>
                  <p className="text-secondary text-sm m-0">Route case status alerts to verified inbox.</p>
                </div>
                <button 
                  onClick={() => setEmailNotifs(!emailNotifs)}
                  className={`w-12 h-6 rounded-full relative transition-colors duration-300 shrink-0 ${emailNotifs ? 'bg-gold' : 'bg-white/20'}`}
                >
                  <div className={`w-5 h-5 bg-black rounded-full absolute top-0.5 transition-all duration-300 shadow-sm ${emailNotifs ? 'left-[26px]' : 'left-0.5'}`} />
                </button>
              </div>

              <div className="flex justify-between items-center pb-6 border-b border-solid border-white/10">
                <div className="pr-4">
                  <h4 className="font-bold text-white text-base mb-1">Critical SMS Alerts</h4>
                  <p className="text-secondary text-sm m-0">Push urgent routing pulses to mobile device.</p>
                </div>
                <button 
                  onClick={() => setSmsNotifs(!smsNotifs)}
                  className={`w-12 h-6 rounded-full relative transition-colors duration-300 shrink-0 ${smsNotifs ? 'bg-gold' : 'bg-white/20'}`}
                >
                  <div className={`w-5 h-5 bg-black rounded-full absolute top-0.5 transition-all duration-300 shadow-sm ${smsNotifs ? 'left-[26px]' : 'left-0.5'}`} />
                </button>
              </div>

              <div className="flex justify-between items-center">
                <div className="pr-4">
                  <h4 className="font-bold text-white text-base mb-1">Ecosystem Broadcasts</h4>
                  <p className="text-secondary text-sm m-0">Receive JamRights infrastructure updates.</p>
                </div>
                <button 
                  onClick={() => setMarketingNotifs(!marketingNotifs)}
                  className={`w-12 h-6 rounded-full relative transition-colors duration-300 shrink-0 ${marketingNotifs ? 'bg-gold' : 'bg-white/20'}`}
                >
                  <div className={`w-5 h-5 bg-black rounded-full absolute top-0.5 transition-all duration-300 shadow-sm ${marketingNotifs ? 'left-[26px]' : 'left-0.5'}`} />
                </button>
              </div>

            </div>
          </motion.div>
        );

      default:
        return null;
    }
  };

  const navItems = [
      { id: 'personal', icon: User, label: 'Identity' },
      { id: 'security', icon: Shield, label: 'Security' },
      { id: 'subscription', icon: CreditCard, label: 'Authorization' },
      { id: 'history', icon: History, label: 'Activity Log' },
      { id: 'preferences', icon: Settings, label: 'Config' }
  ];

  return (
    <div className="container mt-8 animate-fade-in pb-16">
      <div className="mb-10 text-center md:text-left">
        <h1 className="text-4xl lg:text-5xl font-extrabold mb-3 tracking-tight text-white drop-shadow-md">Command Center</h1>
        <p className="text-secondary text-lg max-w-2xl mx-auto md:mx-0">Securely manage credentials, case artifacts, and system preferences.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Sidebar Nav */}
        <div className="flex flex-row overflow-x-auto md:flex-col gap-2 w-full md:w-64 shrink-0 no-scrollbar pb-4 md:pb-0">
          
          {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                  <button 
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`flex items-center gap-3 px-5 py-3.5 rounded-xl border border-solid transition-all duration-200 whitespace-nowrap md:whitespace-normal text-left font-semibold text-sm ${
                          isActive 
                          ? 'bg-gold/10 border-gold/30 text-gold shadow-glow-gold pointer-events-none' 
                          : 'bg-black/30 border-white/5 text-secondary hover:bg-white/10 hover:text-white hover:border-white/20'
                      }`}
                  >
                      <Icon size={18} /> {item.label}
                  </button>
              )
          })}

          <div className="hidden md:block w-full h-px bg-white/10 my-4"></div>

          <button 
            onClick={handleSignOut}
            className="flex items-center gap-3 px-5 py-3.5 rounded-xl border border-solid border-transparent text-secondary hover:bg-danger/10 hover:text-danger hover:border-danger/30 transition-all duration-200 text-left font-semibold text-sm whitespace-nowrap md:whitespace-normal"
          >
            <LogOut size={18} /> Terminate Session
          </button>

        </div>

        {/* Main Content Area */}
        <div className="flex-1 w-full min-w-0">
          <AnimatePresence mode="wait">
            {renderTabContent()}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
