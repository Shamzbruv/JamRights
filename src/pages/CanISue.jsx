import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Circle, ChevronDown, Send, Scale, FileText, Building2, User, Sparkles, AlertCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const legalPhases = [
  {
    id: 'phase-1',
    title: 'Phase 1: Your Evidence Gathering Toolkit',
    description: 'We need to build a flawless paper trail. Let\'s gather everything that proves your side of the story.',
    items: [
      { id: '1-1', label: 'Locate Contractual Evidence', desc: 'How to obtain: Check your email inbox for keywords like "receipt", "agreement", or "terms". If it was a physical contract, find your copy. If you lost it, formally email the target requesting a duplicate copy immediately.' },
      { id: '1-2', label: 'Compile Communication Records', desc: 'How to obtain: Take screenshots of all WhatsApp/text messages. Export emails as PDFs. If you made phone calls to them, take a screenshot of your call logs showing the duration and time of the call.' },
      { id: '1-3', label: 'Gather Financial Proof', desc: 'How to obtain: Log into your banking app and download the exact statement highlighting empty payments or losses. Keep every single physical receipt safe in a folder; they are required to quantify your monetary damages.' },
      { id: '1-4', label: 'Secure Physical & Digital Evidence', desc: 'How to obtain: Take clear, well-lit photos of any physical damage right now. If it happened online, record your screen showing the digital error or misuse before it gets deleted.' },
      { id: '1-5', label: 'Commission Expert Reports (If Applicable)', desc: 'How to obtain: For medical issues, request your docket from the hospital. For structural/mechanical damage, hire an independent valuer or engineer to assess the damage and write a report.' },
      { id: '1-6', label: 'Record Witness Statements', desc: 'How to obtain: Call anyone who saw what happened. Ask them to write down exactly what they saw while their memory is fresh. Have them sign and date it. We will format it legally later.' }
    ]
  },
  {
    id: 'phase-2',
    title: 'Phase 2: The "Demand" Protocol (Pre-Action)',
    description: 'Before the courtroom, we give them one final chance. The Jamaican legal system requires us to attempt a settlement.',
    items: [
      { id: '2-1', label: 'Draft the Letter Before Claim', desc: 'How to obtain: You can draft a formal letter stating exactly what happened, what you want (the remedy), and giving them 14-30 days to respond. Keep the language professional and objective. A lawyer will review this later.' },
      { id: '2-2', label: 'Attach the Enclosures', desc: 'How to obtain: Print out the best 2 or 3 pieces of evidence you gathered in Phase 1 (like the receipt and a photo). Attach these copies to your Letter Before Claim. Never send originals.' },
      { id: '2-3', label: 'Consider Alternative Dispute Resolution (ADR)', desc: 'How to obtain: If they reply offering mediation or negotiation, you MUST consider it. Ignoring a fair offer to talk can result in you paying their legal costs even if you win the ultimate lawsuit.' }
    ]
  },
  {
    id: 'phase-3',
    title: 'Phase 3: Determining Your Court (Jurisdiction)',
    description: 'We must figure out which court to file in based on how much money you are claiming.',
    items: [
      { id: '3-1', label: 'Parish Court Selection (Under $1M JMD)', desc: 'How to obtain: Calculate your absolute total loss. If it is under $1,000,000 JMD, we will focus on your local Parish Court. It is faster and slightly less formal.' },
      { id: '3-2', label: 'Supreme Court Selection (Over $1M JMD)', desc: 'How to obtain: If your damages exceed $1,000,000 JMD, or the case involves complex issues like defamation or land disputes, prepare your mind to file at the Supreme Court in Kingston.' }
    ]
  },
  {
    id: 'phase-4',
    title: 'Phase 4: Initiating the Lawsuit',
    description: 'If they ignored our demand letter, it is time to formally file the lawsuit.',
    items: [
      { id: '4-1', label: 'Prepare the Claim Form', desc: 'How to obtain: This is Form 1 in the courts. You or your lawyer will fill this out at the registry outlining who you are and who you are suing.' },
      { id: '4-2', label: 'Draft the Statement of Claim', desc: 'How to obtain: This must be a masterfully written, concise timeline of facts. It details exactly how they breached the contract or duty. Your lawyer will draft this using the data you collected in Phase 1.' },
      { id: '4-3', label: 'Sign the Certificate of Truth', desc: 'How to obtain: You will physically sign a document swearing that every fact in your Statement of Claim is true to the best of your knowledge. Lying here is perjury.' },
      { id: '4-4', label: 'Pay the Court Filing Fees', desc: 'How to obtain: Head to the court\'s cashier. Fees vary based on the claim type. Always keep the official court receipt in your folder.' }
    ]
  },
  {
    id: 'phase-5',
    title: 'Phase 5: Serving the Defendant',
    description: 'Once the court stamps your claim, you have 6 months to officially hand it to the defendant.',
    items: [
      { id: '5-1', label: 'Execute Personal Service', desc: 'How to obtain: You cannot mail it to an individual. A process server or bailiff must physically hand the document to them, or drop it at their feet if they refuse to take it.' },
      { id: '5-2', label: 'Service on a Company', desc: 'How to obtain: If the target is a business, deliver it to a Director, Company Secretary, or send it via registered post to their registered Office of Business.' },
      { id: '5-3', label: 'Swear the Affidavit of Service', desc: 'How to obtain: The person who handed them the document must take an oath in front of a Justice of the Peace (JP) swearing they delivered it. Bring this affidavit back to the court registry.' }
    ]
  },
  {
    id: 'phase-6',
    title: 'Phase 6: Case Management',
    description: 'You are now officially in litigation. Let the court manage the timeline.',
    items: [
      { id: '6-1', label: 'Track the Acknowledgment of Service', desc: 'How to obtain: Watch your mail/email. The defendant has 14 days after being served to tell the court if they plan to fight back.' },
      { id: '6-2', label: 'Receive their Defence', desc: 'How to obtain: They have 42 days to file their side of the story. Read it carefully. Highlight anywhere they lie using the evidence from Phase 1.' },
      { id: '6-3', label: 'Prepare for Case Management Conference', desc: 'How to obtain: A Judge will order both sides to attend a meeting to set the trial schedule. Dress professionally, bring your folder, and be punctual.' }
    ]
  },
  {
    id: 'phase-7',
    title: 'Phase 7: Trial & Enforcement',
    description: 'The final showdown in front of the judge.',
    items: [
      { id: '7-1', label: 'Execute the Trial', desc: 'How to obtain: You will take the witness stand. Simply tell the truth based exactly on the documents you gathered in Phase 1.' },
      { id: '7-2', label: 'Enforce the Judgment', desc: 'How to obtain: Winning doesn\'t mean they pay automatically. If they refuse, apply for a "Writ of Execution" so the bailiff can legally seize their assets to pay you.' }
    ]
  },
  {
    id: 'phase-8',
    title: 'Final Step: Engaging Your Attorney',
    description: 'You have compiled the data. Now, let a professional take the wheel.',
    items: [
      { id: '8-1', label: 'Verify Licensing (GLC)', desc: 'How to obtain: Go to the General Legal Council (GLC) website and type in the lawyer\'s name to ensure they have a valid Practising Certificate for this year.' },
      { id: '8-2', label: 'Apply for Legal Aid (If Needed)', desc: 'How to obtain: If you cannot afford private fees, visit the Norman Manley Law School Legal Aid Clinic and submit to a financial "means test" to get affordable representation.' },
      { id: '8-3', label: 'Check the Registry for Specialists', desc: 'How to obtain: Contact the Jamaican Bar Association. Ask them if the lawyer you selected is well-regarded for commercial or tort litigation.' }
    ]
  }
];

export default function CanISue() {
  const [checkedItems, setCheckedItems] = useState({});
  const [phaseNotes, setPhaseNotes] = useState({});
  const [expandedPhase, setExpandedPhase] = useState('phase-1');

  // Target Identification State
  const [targetType, setTargetType] = useState('person');
  const [targetName, setTargetName] = useState('');

  // AI Scan State
  const [aiScanStatus, setAiScanStatus] = useState('idle'); // idle, loading, success, error
  const [aiScanResult, setAiScanResult] = useState('');

  const handleToggleCheck = (itemId) => {
    setCheckedItems(prev => ({
      ...prev,
      [itemId]: !prev[itemId]
    }));
  };

  const handleNoteChange = (phaseId, tx) => {
    setPhaseNotes(prev => ({
      ...prev,
      [phaseId]: tx
    }));
  }

  const { totalItems, checkedCount, progress } = useMemo(() => {
    let tItems = 0;
    let cCount = 0;
    legalPhases.forEach(p => {
      p.items.forEach(i => {
        tItems++;
        if (checkedItems[i.id]) cCount++;
      });
    });
    return {
      totalItems: tItems,
      checkedCount: cCount,
      progress: tItems === 0 ? 0 : Math.round((cCount / tItems) * 100)
    };
  }, [checkedItems]);

  const allComplete = progress === 100;

  const handleAIScan = async () => {
    if (!targetName.trim()) {
      alert("Please enter the exact business name first."); return;
    }
    setAiScanStatus('loading');
    setAiScanResult('');
    
    try {
      const response = await fetch("https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.3", {
          headers: {
              "Authorization": `Bearer ${import.meta.env.VITE_HUGGINGFACE_TOKEN}`,
              "Content-Type": "application/json",
          },
          method: "POST",
          body: JSON.stringify({
              inputs: `[INST] You are an expert Jamaican Legal Assistant AI. The user is planning a potential lawsuit against the company "${targetName}". Do a web scan simulation and summarize any common bylaws, terms of service, or policies that "${targetName}" might have regarding consumer rights, and briefly explain how they correlate with Jamaican law (like the Consumer Protection Act). Be concise, authoritative, and helpful. Format your response clearly. [/INST]`,
              parameters: { max_new_tokens: 400, return_full_text: false }
          }),
      });
      
      if (response.status === 503) {
        setAiScanResult("The AI model is currently warming up to perform the deep scan. Please wait 15 seconds and try again.");
        setAiScanStatus('error');
        return;
      }

      if (!response.ok) {
         throw new Error("Failed to scan.");
      }

      const data = await response.json();
      if (data && data[0] && data[0].generated_text) {
        setAiScanResult(data[0].generated_text.trim());
        setAiScanStatus('success');
      } else {
        throw new Error("Invalid response form from AI");
      }
    } catch (error) {
      console.error(error);
      setAiScanStatus('error');
      setAiScanResult("Failed to perform the AI Bylaw Scan. Please check your connection or try again later.");
    }
  };

  return (
    <div className="container mt-8 min-h-[calc(100vh-160px)] flex flex-col pt-4">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-extrabold mb-3 flex items-center justify-center gap-3 drop-shadow-md">
          <div className="icon-orb border-gold/30 bg-gold/10" style={{ width: '48px', height: '48px' }}>
            <Scale size={24} className="text-gold" />
          </div>
          Guided Case Builder
        </h1>
        <p className="text-secondary max-w-2xl mx-auto text-sm leading-relaxed">
          Suing an individual or a company in Jamaica is complex. We will hold your hand through the entire CPR 2002 standard. Use this guided tool to locate your evidence, build your dossier, and perform AI-driven legal scans before sending it to an attorney.
        </p>
      </div>

      <div className="max-w-4xl mx-auto w-full flex-grow flex flex-col pb-12 relative z-10">

        {/* Target Identification Section */}
        <div className="glass-card--strong p-6 rounded-3xl mb-6 border border-white/5 shadow-depth">
            <h2 className="text-xl font-bold mb-5 text-white flex items-center gap-3">
               Target Identification
            </h2>
            <div className="grid grid-cols-2 gap-4 mb-5">
                <button
                    onClick={() => setTargetType('person')}
                    className={`flex flex-col items-center justify-center p-6 gap-3 rounded-2xl transition-all duration-300 border border-solid ${
                        targetType === 'person' 
                        ? 'bg-green/10 border-green shadow-[0_0_20px_rgba(74,222,128,0.1)] text-white' 
                        : 'bg-black/40 border-white/10 text-secondary hover:border-white/30 hover:bg-white/5'
                    }`}
                >
                    <User size={32} className={targetType === 'person' ? 'text-green' : 'text-tertiary'} />
                    <span className="font-semibold text-sm">Individual Person</span>
                </button>
                <button
                    onClick={() => setTargetType('business')}
                    className={`flex flex-col items-center justify-center p-6 gap-3 rounded-2xl transition-all duration-300 border border-solid ${
                        targetType === 'business' 
                        ? 'bg-gold/10 border-gold shadow-[0_0_20px_rgba(251,191,36,0.1)] text-white' 
                        : 'bg-black/40 border-white/10 text-secondary hover:border-white/30 hover:bg-white/5'
                    }`}
                >
                    <Building2 size={32} className={targetType === 'business' ? 'text-gold' : 'text-tertiary'} />
                    <span className="font-semibold text-sm">Company / Business</span>
                </button>
            </div>
            
            <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="mt-2"
            >
                <label className="block text-secondary text-xs uppercase font-semibold tracking-wider mb-2">
                    Exact Name of the {targetType === 'person' ? 'Individual' : 'Business'}
                </label>
                <input
                    type="text"
                    className="premium-input bg-black/50 py-4 w-full"
                    placeholder={`e.g., ${targetType === 'person' ? 'John Doe' : 'Flow Jamaica Ltd'}`}
                    value={targetName}
                    onChange={(e) => setTargetName(e.target.value)}
                />
            </motion.div>
        </div>

        {/* Premium AI Scan Section (Only for Business) */}
        <AnimatePresence>
            {targetType === 'business' && (
                <motion.div 
                    initial={{ opacity: 0, height: 0, scale: 0.95 }}
                    animate={{ opacity: 1, height: 'auto', scale: 1 }}
                    exit={{ opacity: 0, height: 0, scale: 0.95 }}
                    transition={{ duration: 0.4 }}
                    className="mb-8"
                >
                    <div className="relative overflow-hidden glass-card border border-solid border-gold/60 bg-gradient-to-br from-black/60 to-gold/10 rounded-3xl p-6 md:p-8 shadow-[inset_0_0_40px_rgba(212,175,55,0.1),0_10px_30px_-10px_rgba(212,175,55,0.2)]">
                        <div className="absolute top-0 right-[-10%] w-[300px] h-[300px] bg-gold/20 blur-[100px] rounded-full pointer-events-none"></div>
                        <div className="absolute bottom-0 left-[-10%] w-[200px] h-[200px] bg-gold/10 blur-[80px] rounded-full pointer-events-none"></div>

                        <div className="flex items-start justify-between relative z-10 mb-6">
                            <div>
                                <h3 className="text-white font-extrabold text-2xl flex items-center gap-3 mb-3">
                                    <Sparkles className="text-gold" size={24} /> 
                                    Corporate Policy Web Scan
                                    <span className="px-3 py-1 rounded-lg bg-gradient-to-r from-gold to-yellow-400 text-black text-[10px] font-black tracking-widest uppercase shadow-[0_0_15px_rgba(212,175,55,0.5)] ml-3 transform -translate-y-0.5">
                                        Premium
                                    </span>
                                </h3>
                                <p className="text-white/80 text-sm max-w-xl leading-relaxed">
                                    Leverage Hugging Face AI to perform a simulated web-scan of <b className="text-white">{targetName || 'the target company'}</b>'s historical bylaws, terms of service, and public policies. Our AI will correlate these against the <i className="text-gold">Jamaican Consumer Protection Act</i>.
                                </p>
                            </div>
                        </div>

                        <div className="relative z-10">
                            <button 
                                onClick={handleAIScan}
                                disabled={aiScanStatus === 'loading' || !targetName.trim()}
                                className={`premium-button py-4 px-8 text-sm flex items-center justify-center md:justify-start gap-3 w-full md:w-auto transition-all duration-300 font-bold uppercase tracking-wider rounded-xl ${
                                    aiScanStatus === 'loading' || !targetName.trim()
                                    ? 'bg-black/40 border border-white/10 text-white/30 cursor-not-allowed shadow-none' 
                                    : 'bg-gradient-to-r from-gold to-yellow-500 text-black border-none shadow-[0_0_30px_rgba(212,175,55,0.4)] hover:shadow-[0_0_40px_rgba(212,175,55,0.6)] transform hover:-translate-y-1'
                                }`}
                            >
                                {aiScanStatus === 'loading' ? (
                                    <><Loader2 className="animate-spin text-white/50" size={18} /> <span className="text-white/50">Running AI Web Scan...</span></>
                                ) : (
                                    <><Sparkles size={18} /> Initiate Policy Scan</>
                                )}
                            </button>
                            
                            {!targetName.trim() && (
                                <p className="text-white/40 text-xs mt-3 flex items-center gap-1 md:absolute md:left-[260px] md:top-4 md:mt-0">
                                    * Enter the exact business name above to unlock.
                                </p>
                            )}
                        </div>

                        <AnimatePresence>
                            {aiScanStatus !== 'idle' && aiScanStatus !== 'loading' && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={`mt-6 p-6 rounded-2xl border border-solid text-sm leading-relaxed relative z-10 ${aiScanStatus === 'error' ? 'bg-red-500/10 border-red-500/30 text-red-200' : 'bg-black/80 border-gold/30 text-white shadow-[0_4px_20px_rgba(0,0,0,0.5)]'}`}
                                >
                                    {aiScanStatus === 'error' ? (
                                        <div className="flex gap-3 items-start"><AlertCircle className="text-red-400 shrink-0 mt-0.5" size={20} /> {aiScanResult}</div>
                                    ) : (
                                        <div className="whitespace-pre-line font-medium text-white/90">
                                            {aiScanResult}
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
        
        {/* Progress Tracker */}
        <div className="glass-card--strong p-6 rounded-3xl mb-8 border border-white/5 shadow-depth">
          <div className="flex justify-between items-end mb-3 px-1">
             <div className="flex flex-col">
               <span className="text-xs uppercase font-bold tracking-widest text-secondary mb-1">Dossier Completion</span>
               <span className="text-2xl font-black text-white">{progress}% Ready</span>
             </div>
             <div className="ml-auto text-sm text-tertiary">
               {checkedCount} of {totalItems} Tasks Completed
             </div>
          </div>
          <div className="w-full bg-black/50 h-3 rounded-full overflow-hidden border border-white/10 relative">
             <div 
               className="h-full bg-gradient-to-r from-green to-emerald-400 rounded-full transition-all duration-500 shadow-glow-green"
               style={{ width: `${progress}%` }}
             ></div>
          </div>
        </div>

        {/* Phases Accordion */}
        <div className="flex flex-col gap-4">
          {legalPhases.map((phase) => {
            const isExpanded = expandedPhase === phase.id;
            
            // Calculate phase specific progress
            const phaseItemsCount = phase.items.length;
            const phaseCheckedCount = phase.items.filter(i => checkedItems[i.id]).length;
            const phaseComplete = phaseItemsCount === phaseCheckedCount;

            return (
              <div 
                key={phase.id}
                className={`glass-card bg-black/30 border border-solid transition-colors duration-300 rounded-2xl overflow-hidden ${isExpanded ? 'border-gold/30 shadow-[0_0_15px_rgba(251,191,36,0.05)]' : 'border-white/10 hover:border-white/20'}`}
              >
                <div 
                  className="p-5 flex items-center justify-between cursor-pointer select-none"
                  onClick={() => setExpandedPhase(isExpanded ? null : phase.id)}
                >
                  <div className="flex items-center gap-4">
                    <div className={`flex items-center justify-center w-8 h-8 rounded-full border border-solid transition-colors shrink-0 ${phaseComplete ? 'bg-green/10 border-green text-green shadow-[0_0_10px_rgba(74,222,128,0.2)]' : 'bg-black/50 border-white/20 text-tertiary'}`}>
                      {phaseComplete ? <CheckCircle2 size={16} /> : <span className="text-xs font-bold">{phaseCheckedCount}/{phaseItemsCount}</span>}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-white font-bold text-lg">{phase.title}</h3>
                      {!isExpanded && <p className="text-xs text-tertiary mt-1 line-clamp-1 pr-6">{phase.description}</p>}
                    </div>
                  </div>
                  <ChevronDown className={`ml-4 text-tertiary shrink-0 transition-transform duration-300 ${isExpanded ? 'rotate-180 text-white' : ''}`} size={20} />
                </div>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-solid border-white/5 bg-black/40 px-5 pb-5 pt-3"
                    >
                      <p className="text-sm text-secondary mb-6 leading-relaxed bg-white/5 p-4 rounded-xl border border-white/5 border-l-2 border-l-gold block">
                        {phase.description}
                      </p>
                      
                      <div className="flex flex-col gap-3">
                        {phase.items.map(item => (
                          <div 
                            key={item.id}
                            className={`flex items-start gap-4 p-4 rounded-xl border border-solid cursor-pointer transition-all ${checkedItems[item.id] ? 'bg-green/5 border-green/30 shadow-[0_0_15px_rgba(74,222,128,0.03)]' : 'bg-white/5 border-white/5 hover:border-white/10 hover:bg-white/10'}`}
                            onClick={() => handleToggleCheck(item.id)}
                          >
                            <div className="mt-0.5 shrink-0">
                              {checkedItems[item.id] ? (
                                <CheckCircle2 className="text-green transition-transform scale-110" size={20} />
                              ) : (
                                <Circle className="text-tertiary" size={20} />
                              )}
                            </div>
                            <div>
                              <h4 className={`font-semibold mb-2 transition-colors ${checkedItems[item.id] ? 'text-green' : 'text-primary'}`}>{item.label}</h4>
                              <p className="text-sm text-secondary leading-relaxed bg-black/30 p-3 rounded-lg border border-white/5">
                                <span className="text-gold font-bold text-xs uppercase tracking-wider mr-2">Guide:</span>
                                {item.desc.replace('How to obtain:', '')}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-6 pt-4 border-t border-solid border-white/5">
                        <label className="flex items-center gap-2 text-xs uppercase font-bold tracking-widest text-tertiary mb-3">
                          <FileText size={14} /> Phase Notes & Supporting Details
                        </label>
                        <textarea
                          className="premium-input bg-black/50 py-3 resize-none w-full text-sm placeholder:text-white/20"
                          rows="3"
                          placeholder="Type notes for your attorney here. Did you find the receipt? What date did you request it? These notes will be packaged securely..."
                          value={phaseNotes[phase.id] || ''}
                          onChange={(e) => handleNoteChange(phase.id, e.target.value)}
                        ></textarea>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
        
        {/* Compilation Footer */}
        <div className="mt-12 relative text-center">
            {!allComplete && (
               <p className="text-secondary text-sm mb-4">You must meet all requirements above to compile a verified data dossier for legal review.</p>
            )}
            
            <Link
                to={allComplete ? `/directory?target=${encodeURIComponent(targetName)}` : "#"}
                onClick={(e) => {
                    if (!allComplete) {
                        e.preventDefault();
                        alert("Please complete the entire guided checklist before proceeding.");
                    } else {
                        console.log("Compiled Case Dossier for Attorney:", { targetType, targetName, aiScanResult, checkedItems, phaseNotes });
                    }
                }}
                className={`premium-button w-full flex justify-center py-4 text-base rounded-2xl transition-all duration-300 ${
                    allComplete 
                    ? 'premium-button--gold shadow-glow-gold' 
                    : 'bg-black/40 border border-solid border-white/10 text-tertiary/50 cursor-not-allowed pointer-events-none'
                }`}
            >
                <Send size={18} className="mr-2" /> 
                {allComplete ? "Compile Dossier & Route to Attorney" : "Compiling Disabled (Finish Guide)"}
            </Link>
        </div>
      </div>
    </div>
  );
}
