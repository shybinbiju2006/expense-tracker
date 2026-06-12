import React, { useState, useEffect } from 'react';
import { useFinance } from '../context/FinanceContext';
import * as Icons from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SupportTicket {
  id: string;
  category: string;
  subject: string;
  desc: string;
  status: 'Open' | 'Investigating' | 'Replied';
  date: string;
  replies: string[];
}

interface LinkedBank {
  id: string;
  name: string;
  accountNo: string;
  balance: number;
  status: 'Linked' | 'Syncing' | 'Error';
  type: string;
}

export const Profile: React.FC = () => {
  const { profile, updateProfile, resetAll, security, updateSecurity, addTransaction } = useFinance();
  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState(profile.name);
  const [emailInput, setEmailInput] = useState(profile.email);
  const [savingsInput, setSavingsInput] = useState(profile.totalSavings.toString());
  
  // Sub-view Router State
  const [activeSubView, setActiveSubView] = useState<'profile' | 'security' | 'bank' | 'notif' | 'support'>('profile');
  const [pinInput, setPinInput] = useState(security.passcode);
  const [activeFeedback, setActiveFeedback] = useState<string | null>(null);

  // 1. STATEFUL: Notification Preferences Local State
  const [notifPrefs, setNotifPrefs] = useState(() => {
    const stored = localStorage.getItem('spendly_notif_prefs');
    if (stored) return JSON.parse(stored);
    return {
      pushAlerts: true,
      weeklyDigest: true,
      spendingAlertLimit: 85,
      fraudShield: true,
      emailNotifs: false,
    };
  });

  // 2. STATEFUL: Linked Bank Accounts State & Plaid Simulator State
  const [linkedBanks, setLinkedBanks] = useState<LinkedBank[]>(() => {
    const stored = localStorage.getItem('spendly_linked_banks');
    if (stored) return JSON.parse(stored);
    return [
      { id: 'bank-1', name: 'Chase Bank', type: 'Checking Account', accountNo: '•••• 7482', balance: 12450.80, status: 'Linked' }
    ];
  });

  const [isLinkingWizard, setIsLinkingWizard] = useState(false);
  const [wizardStep, setWizardStep] = useState<'select-bank' | 'auth-login' | 'otp-verify' | 'selecting-accounts' | 'loading' | 'success'>('select-bank');
  const [selectedBank, setSelectedBank] = useState<string | null>(null);
  const [mockUsername, setMockUsername] = useState('');
  const [mockPassword, setMockPassword] = useState('');
  const [mockOtp, setMockOtp] = useState('');
  const [otpError, setOtpError] = useState(false);
  const [wizardAccounts, setWizardAccounts] = useState([
    { id: 'checking', name: 'Premium Checking Account', balance: 4850.00, checked: true },
    { id: 'savings', name: 'High-Yield Growth Savings', balance: 15200.00, checked: true },
  ]);

  // 3. STATEFUL: Support Tickets & Help Interactive State
  const [faqSearch, setFaqSearch] = useState('');
  const [activeFaqIndex, setActiveFaqIndex] = useState<number | null>(null);
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketDesc, setTicketDesc] = useState('');
  const [ticketCategory, setTicketCategory] = useState('System Bug');
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(() => {
    const stored = localStorage.getItem('spendly_support_tickets');
    if (stored) return JSON.parse(stored);
    return [
      {
        id: 'TKT-4812',
        category: 'Bank Connector Error',
        subject: 'American Express sync latency',
        desc: 'My monthly transactions take more than 48 hours to sync into the Spendly app.',
        status: 'Replied',
        date: '2026-06-11',
        replies: [
          'Support Bot: Hi Alex! We updated our American Express sync protocol yesterday. Please try disconnecting and re-linking your account to clear the sync latency cache.'
        ]
      }
    ];
  });

  // Sync state mutations to storage
  useEffect(() => {
    localStorage.setItem('spendly_notif_prefs', JSON.stringify(notifPrefs));
  }, [notifPrefs]);

  useEffect(() => {
    localStorage.setItem('spendly_linked_banks', JSON.stringify(linkedBanks));
  }, [linkedBanks]);

  useEffect(() => {
    localStorage.setItem('spendly_support_tickets', JSON.stringify(supportTickets));
  }, [supportTickets]);

  const saveNotifPrefs = (prefs: any) => {
    setNotifPrefs(prefs);
  };

  const triggerFeedback = (message: string) => {
    setActiveFeedback(message);
    setTimeout(() => {
      setActiveFeedback(null);
    }, 2800);
  };

  const handleSaveProfile = () => {
    const rawSavings = parseFloat(savingsInput);
    if (!nameInput.trim() || !emailInput.trim() || isNaN(rawSavings)) {
      alert('Please fill out all fields with valid information.');
      return;
    }
    updateProfile({
      name: nameInput.trim(),
      email: emailInput.trim(),
      totalSavings: rawSavings
    });
    setIsEditing(false);
    triggerFeedback('Account preferences updated!');
  };

  const handleLogoutSim = () => {
    if (confirm('Do you want to reset applet data to default baseline values? This will revert spent aggregates, secure locks, bank links, and tickets.')) {
      resetAll();
      setNameInput('Alex Morgan');
      setEmailInput('alex.morgan@spendly.com');
      setSavingsInput('24580');
      setPinInput('1234');
      
      localStorage.removeItem('spendly_notif_prefs');
      localStorage.removeItem('spendly_linked_banks');
      localStorage.removeItem('spendly_support_tickets');
      
      setNotifPrefs({
        pushAlerts: true,
        weeklyDigest: true,
        spendingAlertLimit: 85,
        fraudShield: true,
        emailNotifs: false,
      });

      setLinkedBanks([
        { id: 'bank-1', name: 'Chase Bank', type: 'Checking Account', accountNo: '•••• 7482', balance: 12450.80, status: 'Linked' }
      ]);

      setSupportTickets([
        {
          id: 'TKT-4812',
          category: 'Bank Connector Error',
          subject: 'American Express sync latency',
          desc: 'My monthly transactions take more than 48 hours to sync into the Spendly app.',
          status: 'Replied',
          date: '2026-06-11',
          replies: [
            'Support Bot: Hi Alex! We updated our American Express sync protocol yesterday. Please try disconnecting and re-linking your account to clear the sync latency cache.'
          ]
        }
      ]);

      setActiveSubView('profile');
      triggerFeedback('Finances loaded with fresh seed defaults.');
    }
  };

  // Banks unlinker helper
  const handleUnlinkBank = (id: string, bankName: string) => {
    if (confirm(`Are you sure you want to decouple details of ${bankName}? This will discontinue syncing automatic transactions.`)) {
      setLinkedBanks(prev => prev.filter(b => b.id !== id));
      triggerFeedback(`${bankName} decoupled from Spend Vault.`);
    }
  };

  // Plaid wizard submission handlers
  const startPlaidWizard = () => {
    setWizardStep('select-bank');
    setSelectedBank(null);
    setMockUsername('');
    setMockPassword('');
    setMockOtp('');
    setOtpError(false);
    setIsLinkingWizard(true);
  };

  const handleSelectWizardBank = (bank: string) => {
    setSelectedBank(bank);
    setWizardStep('auth-login');
  };

  const handleWizardLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mockUsername.trim() || !mockPassword.trim()) {
      alert('Please enter your simulated username and passcode key.');
      return;
    }
    setWizardStep('otp-verify');
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mockOtp === '483294' || mockOtp.trim().length === 6) {
      setWizardStep('selecting-accounts');
    } else {
      setOtpError(true);
      setTimeout(() => setOtpError(false), 800);
    }
  };

  const finishPlaidLinking = () => {
    setWizardStep('loading');
    
    setTimeout(() => {
      // Calculate selected balance totals to feed into Savings/Ledger if requested
      const totalSelectedBalance = wizardAccounts
        .filter(acc => acc.checked)
        .reduce((sum, acc) => sum + acc.balance, 0);

      const newBankObj: LinkedBank = {
        id: 'bank_' + Math.random().toString(36).substr(2, 9),
        name: selectedBank || 'Local Community Capital',
        type: wizardAccounts.find(a => a.checked)?.name || 'Credit Account',
        accountNo: `•••• ${Math.floor(1000 + Math.random() * 9000)}`,
        balance: totalSelectedBalance,
        status: 'Linked'
      };

      // Add to linked institutions list
      setLinkedBanks(prev => [...prev, newBankObj]);

      // Provide dynamic reward transaction: trigger direct credit transfer!
      addTransaction({
        title: `${selectedBank} Connected`,
        amount: totalSelectedBalance,
        type: 'income',
        category: 'Salary', // fits into salary/deposit visual graphs
        notes: 'Seamless encrypted Plaid sync credit transfer'
      });

      // Update saving statistics immediately
      updateProfile({
        totalSavings: profile.totalSavings + totalSelectedBalance
      });

      setWizardStep('success');
    }, 1800);
  };

  // Support Ticket Form submit with response trigger
  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketDesc.trim()) {
      alert('Please fill out the ticket subject and description requirements.');
      return;
    }

    const newTicketId = `TKT-${Math.floor(1000 + Math.random() * 9000)}`;
    const newTicket: SupportTicket = {
      id: newTicketId,
      category: ticketCategory,
      subject: ticketSubject.trim(),
      desc: ticketDesc.trim(),
      status: 'Open',
      date: new Date().toISOString().split('T')[0],
      replies: []
    };

    setSupportTickets(prev => [newTicket, ...prev]);
    setTicketSubject('');
    setTicketDesc('');
    triggerFeedback(`Ticket ${newTicketId} logged in Helpdesk!`);

    // Dynamic diagnostic Smart Bot Auto-Replier Simulation!
    setTimeout(() => {
      setSupportTickets(prev => 
        prev.map(tkt => {
          if (tkt.id === newTicketId) {
            let robotAnswer = 'Support Bot: Thank you for logging this case! Our technical queue is reviewing the ledger traces.';
            
            const lowerDesc = tkt.desc.toLowerCase() + ' ' + tkt.subject.toLowerCase();
            if (lowerDesc.includes('amex') || lowerDesc.includes('bank') || lowerDesc.includes('sync') || lowerDesc.includes('plaid')) {
              robotAnswer = 'Support Bot: We registered a banking gateway ping on your request. If transactions are out of synch, please disconnect and reconnect the provider under profile > Linked Bank Accounts to update the tokenization keys.';
            } else if (lowerDesc.includes('budget') || lowerDesc.includes('warn') || lowerDesc.includes('exceed') || lowerDesc.includes('notif')) {
              robotAnswer = 'Support Bot: Micro budget alarms can be configured statefully using the "Spending Alert alarm Level" slider on settings > Notification Preferences screen. Drag it to your desired trigger boundary!';
            } else if (lowerDesc.includes('security') || lowerDesc.includes('pin') || lowerDesc.includes('lock') || lowerDesc.includes('passcode')) {
              robotAnswer = 'Support Bot: Your passcode hashing keys are stored exclusively in localized sandbox memory. If you forget your code, use "Reset Defaults" or "Purge Client Crypt-Keys" to reset keys safely.';
            }

            return {
              ...tkt,
              status: 'Replied',
              replies: [robotAnswer]
            };
          }
          return tkt;
        })
      );
      triggerFeedback(`Support team responded on case ${newTicketId}!`);
    }, 2800);
  };

  // Static high quality FAQs
  const faqData = [
    { q: 'Is my linked bank data stored safely?', a: 'Yes! Spendly uses absolute client-only isolation. No financial credentials or login attributes ever leave this sandboxed browser frame. Authentication occurs entirely inside simulated secure corridors.' },
    { q: 'How does the Privacy mode cloak hide my data?', a: 'Privacy mode converts all dashboard totals, income sheets, category amounts, and statistics into high-security dots (••••). You can toggle this cloak on/off instantly via the eye button in the main balance tracker card.' },
    { q: 'What happens when my category budget hits 100%?', a: 'Under Budgets, the visual progress rings color-shift from vibrant cyan to warning crimson. If push notices are checked, a browser notification flags the excess immediately.' },
    { q: 'Can I import secondary bank statements?', a: 'Yes! Linking banks simulates standard financial imports. Any cash accounts selected in the link panel will flow as checking deposits and replenish your balance ledger instantly.' },
    { q: 'How do I erase all localized database traces?', a: 'In Profile Settings, click the "Reset Defaults" or "Purge Client Crypt-Keys" action. This wipes all offline caches and resets the application securely.' },
  ];

  const filteredFaqs = faqData.filter(faq => 
    faq.q.toLowerCase().includes(faqSearch.toLowerCase()) || 
    faq.a.toLowerCase().includes(faqSearch.toLowerCase())
  );

  // Settings configurations
  const settingsOptions = [
    { id: 'acc', label: 'Account Settings', icon: <Icons.User className="w-5 h-5 text-on-surface" />, action: () => setIsEditing(true) },
    { id: 'privacy', label: 'Security & Privacy', icon: <Icons.ShieldCheck className="w-5 h-5 text-on-surface" />, action: () => setActiveSubView('security') },
    { id: 'bank', label: 'Linked Bank Accounts', icon: <Icons.Building2 className="w-5 h-5 text-on-surface" />, action: () => setActiveSubView('bank') },
    { id: 'notif', label: 'Notification Preferences', icon: <Icons.BellRing className="w-5 h-5 text-on-surface" />, action: () => setActiveSubView('notif') },
    { id: 'support', label: 'Help & Support Desk', icon: <Icons.HelpCircle className="w-5 h-5 text-on-surface" />, action: () => setActiveSubView('support') }
  ];

  /* ---------------------- SUBVIEW: SECURE SYSTEM & PRIVACY ---------------------- */
  if (activeSubView === 'security') {
    return (
      <div className="space-y-6 pb-24 animate-slide-up relative">
        <AnimatePresence>
          {activeFeedback && (
            <motion.div 
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.9 }}
              className="fixed top-8 left-1/2 -translate-x-1/2 bg-surface-bright text-[#d4e4fa] px-5 py-3 rounded-full shadow-lg border border-primary/25 text-xs font-semibold tracking-wide flex items-center gap-2 z-[200] max-w-sm whitespace-nowrap"
            >
              <Icons.Sparkles className="w-4 h-4 text-[#4edea3]" />
              {activeFeedback}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-3 px-1">
          <button 
            onClick={() => setActiveSubView('profile')}
            className="p-2 bg-surface-container rounded-full border border-outline-variant/30 text-on-surface hover:text-primary hover:bg-surface-bright transition-all active:scale-90"
            aria-label="Back"
          >
            <Icons.ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-base font-extrabold text-on-surface uppercase tracking-wide">Security & Privacy</h2>
            <p className="text-[10px] text-on-surface-variant font-medium tracking-wide">CONFIDENTIAL CIPHER PROTOCOL</p>
          </div>
        </div>

        <section className="p-5 rounded-2xl glass-card relative overflow-hidden flex items-center gap-4">
          <div className="absolute -top-10 -right-10 w-24 h-24 bg-[#4edea3]/5 rounded-full blur-2xl"></div>
          <div className="w-12 h-12 rounded-full bg-[#4edea3]/10 border border-[#4edea3]/30 flex items-center justify-center text-tertiary">
            <Icons.Shield className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-on-surface">Secure Sandbox Ledger</h4>
            <p className="text-xs text-on-surface-variant mt-0.5">End-to-end Local state isolation</p>
          </div>
          <span className="ml-auto text-[10px] font-black text-tertiary px-2.5 py-1 bg-tertiary/10 border border-tertiary/30 rounded-full font-mono">
            AES-256
          </span>
        </section>

        <section className="space-y-4">
          <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/10 flex flex-col space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#bec6e0]/10 flex items-center justify-center text-[#bec6e0]">
                  <Icons.EyeOff className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-on-surface">Privacy Mode Cloak</h4>
                  <p className="text-[11px] text-on-surface-variant mt-0.5">Hides numerical balances on dashboard</p>
                </div>
              </div>
              
              <button 
                onClick={() => {
                  const nowVal = !security.privacyMode;
                  updateSecurity({ privacyMode: nowVal });
                  triggerFeedback(nowVal ? 'Privacy Shield ENABLED' : 'Numbers revealed');
                }}
                className={`w-11 h-6 rounded-full p-1 transition-colors duration-200 ${security.privacyMode ? 'bg-[#4edea3]' : 'bg-surface-bright'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-[#051424] transition-transform duration-200 ${security.privacyMode ? 'translate-x-5' : 'translate-x-0'}`}></div>
              </button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/10 flex flex-col space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#bec6e0]/10 flex items-center justify-center text-[#bec6e0]">
                  <Icons.KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-on-surface">App PIN Lock</h4>
                  <p className="text-[11px] text-on-surface-variant mt-0.5">Encrypt and request PIN on launch</p>
                </div>
              </div>
              
              <button 
                onClick={() => {
                  const nowVal = !security.passcodeEnabled;
                  updateSecurity({ passcodeEnabled: nowVal });
                  triggerFeedback(nowVal ? 'Applock enabled (Code: ' + security.passcode + ')' : 'PIN lock removed');
                }}
                className={`w-11 h-6 rounded-full p-1 transition-colors duration-200 ${security.passcodeEnabled ? 'bg-[#4edea3]' : 'bg-surface-bright'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-[#051424] transition-transform duration-200 ${security.passcodeEnabled ? 'translate-x-5' : 'translate-x-0'}`}></div>
              </button>
            </div>

            <AnimatePresence>
              {security.passcodeEnabled && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="pt-2.5 border-t border-outline-variant/10 flex flex-col space-y-2 overflow-hidden"
                >
                  <label className="text-[10px] font-bold text-[#aeb9d0] uppercase tracking-wider pl-0.5">Change 4-Digit Passcode</label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="text" 
                      maxLength={4}
                      value={pinInput}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '');
                        setPinInput(val);
                      }}
                      className="py-2.5 px-3 bg-surface-container-high rounded-xl text-sm font-mono font-bold text-center tracking-widest text-[#4edea3] border border-outline-variant/20 focus:outline-none w-24"
                      placeholder="XXXX"
                    />
                    <button 
                      onClick={() => {
                        if (pinInput.length !== 4) {
                          alert('Please enter exactly 4 numerical digits.');
                          return;
                        }
                        updateSecurity({ passcode: pinInput });
                        triggerFeedback(`PIN code changed to: ${pinInput}`);
                      }}
                      className="py-2.5 px-4 bg-surface-bright text-xs font-bold text-on-surface rounded-xl hover:text-white hover:bg-surface-container-highest active:scale-95 transition-all text-center flex-1"
                    >
                      Update Passcode
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/10 flex flex-col space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#bec6e0]/10 flex items-center justify-center text-[#bec6e0]">
                  <Icons.ScanFace className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-on-surface">Auto Biometrics Scan</h4>
                  <p className="text-[11px] text-on-surface-variant mt-0.5">Simulate rapid Face ID on boot</p>
                </div>
              </div>
              
              <button 
                onClick={() => {
                  const nowVal = !security.biometricEnabled;
                  if (nowVal && !security.passcodeEnabled) {
                    updateSecurity({ biometricEnabled: true, passcodeEnabled: true });
                    triggerFeedback('Face ID enabled. PIN lock auto-activated.');
                  } else {
                    updateSecurity({ biometricEnabled: nowVal });
                    triggerFeedback(nowVal ? 'Face ID quick verification active' : 'Biometrics off');
                  }
                }}
                className={`w-11 h-6 rounded-full p-1 transition-colors duration-200 ${security.biometricEnabled ? 'bg-[#4edea3]' : 'bg-surface-bright'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-[#051424] transition-transform duration-200 ${security.biometricEnabled ? 'translate-x-5' : 'translate-x-0'}`}></div>
              </button>
            </div>
          </div>
        </section>

        <section className="p-5 rounded-2xl glass-card space-y-3.5">
          <div className="flex items-center gap-1.5 border-b border-outline-variant/10 pb-2">
            <Icons.ShieldAlert className="w-4 h-4 text-[#bec6e0]" />
            <h4 className="text-xs font-black text-[#aeb9d0] uppercase tracking-wider">Device Trust Center</h4>
          </div>
          
          <div className="space-y-3 text-xs font-semibold text-on-surface-variant/80">
            <div className="flex justify-between items-center">
              <span>Cryptographic Hashing</span>
              <span className="text-[#4edea3]">PBKDF2 SHA-256</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Sandbox Isolation status</span>
              <span className="text-tertiary">Verified Safe</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Key Attestation Log</span>
              <span className="text-blue-300 font-mono text-[10px]">Local Keychain Storage</span>
            </div>
          </div>
        </section>

        <section className="pt-2">
          <button 
            onClick={() => {
              updateSecurity({
                privacyMode: false,
                passcodeEnabled: false,
                passcode: '1234',
                biometricEnabled: false
              });
              setPinInput('1234');
              triggerFeedback('Clear credentials successful.');
            }}
            className="w-full h-14 bg-error-container hover:bg-red-400 hover:text-red-950 font-bold text-sm text-[#ffdad6] rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all duration-200 cursor-pointer shadow-lg hover:shadow-red-500/10"
          >
            <Icons.ShieldAlert className="w-4 h-4" />
            Purge Client Crypt-Keys
          </button>
        </section>
      </div>
    );
  }

  /* ---------------------- SUBVIEW: LINKED BANK ACCOUNTS ---------------------- */
  if (activeSubView === 'bank') {
    return (
      <div className="space-y-6 pb-24 animate-slide-up relative">
        <AnimatePresence>
          {activeFeedback && (
            <motion.div 
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.9 }}
              className="fixed top-8 left-1/2 -translate-x-1/2 bg-surface-bright text-[#d4e4fa] px-5 py-3 rounded-full shadow-lg border border-primary/25 text-xs font-semibold tracking-wide flex items-center gap-2 z-[200] max-w-sm whitespace-nowrap"
            >
              <Icons.Sparkles className="w-4 h-4 text-[#4edea3]" />
              {activeFeedback}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setActiveSubView('profile')}
              className="p-2 bg-surface-container rounded-full border border-outline-variant/30 text-on-surface hover:text-primary hover:bg-surface-bright transition-all active:scale-90"
              aria-label="Back"
            >
              <Icons.ChevronLeft className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-base font-extrabold text-on-surface uppercase tracking-wide">Linked Banks</h2>
              <p className="text-[10px] text-on-surface-variant font-medium tracking-wide">PLAID INTEGRATION MATRIX</p>
            </div>
          </div>

          <button 
            onClick={startPlaidWizard}
            className="px-3.5 py-2 bg-primary text-[#002f56] text-xs font-bold rounded-lg hover:bg-primary/95 active:scale-95 flex items-center gap-1.5 transition-all shadow-md"
          >
            <Icons.Plus className="w-4 h-4 stroke-[3]" />
            Link Bank
          </button>
        </div>

        {/* Info card */}
        <section className="p-4 rounded-xl bg-surface-container border border-outline-variant/10 text-xs text-on-surface-variant leading-relaxed">
          <div className="flex gap-2.5 items-start">
            <Icons.Building className="w-5 h-5 text-tertiary shrink-0 mt-0.5" />
            <p>
              Instantly sync your daily checking accounts, high-yield vaults, or credit assets. 
              The connection is securely simulated in memory without ever collecting real passwords.
            </p>
          </div>
        </section>

        {/* Existing Banks List */}
        <section className="space-y-3">
          <h3 className="text-[10px] font-black text-[#aeb9d0] uppercase tracking-widest pl-1">
            Linked Institutions ({linkedBanks.length})
          </h3>

          {linkedBanks.length === 0 ? (
            <div className="p-8 text-center rounded-2xl border-2 border-dashed border-outline-variant/30 flex flex-col items-center justify-center text-on-surface-variant/60 gap-3">
              <Icons.Building2 className="w-10 h-10 stroke-[1.5]" />
              <div>
                <p className="text-xs font-bold text-on-surface mb-0.5">No Linked Accounts</p>
                <p className="text-[10px]">Link an account via the secure portal above to populate balances</p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {linkedBanks.map((bank) => (
                <div 
                  key={bank.id}
                  className="p-4 rounded-xl bg-surface-container hover:bg-[#2c3a4c]/30 border border-outline-variant/15 flex items-center justify-between transition-colors duration-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-surface-bright border border-outline-variant/20 flex items-center justify-center text-primary">
                      <Icons.Building2 className="w-5 h-5 text-tertiary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="text-sm font-bold text-on-surface">{bank.name}</h4>
                        <span className="text-[9px] font-bold text-[#4edea3] bg-[#4edea3]/10 border border-[#4edea3]/20 px-1.5 py-0.5 rounded-full uppercase scale-90">
                          {bank.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-on-surface-variant/85 mt-0.5 font-medium">
                        {bank.type} • {bank.accountNo}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-right">
                    <div>
                      <p className="text-sm font-black text-on-surface font-sans">
                        {security.privacyMode ? '••••' : `$${bank.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                      </p>
                      <p className="text-[9px] text-on-surface-variant/50 uppercase tracking-wide">Encrypted Synced</p>
                    </div>

                    <button 
                      onClick={() => handleUnlinkBank(bank.id, bank.name)}
                      className="p-1.5 text-on-surface-variant hover:text-[#ffdad6] hover:bg-error-container/20 rounded-md transition-colors"
                      title="Unlink institution"
                    >
                      <Icons.Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* PLAID SIMULATOR MODAL OVERLAY */}
        <AnimatePresence>
          {isLinkingWizard && (
            <div className="fixed inset-0 bg-[#051424]/90 backdrop-blur-md z-[200] flex items-center justify-center p-5 select-none font-sans">
              
              <motion.div 
                initial={{ scale: 0.95, opacity: 0, y: 15 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 15 }}
                className="w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl flex flex-col bg-[#05172a] border border-[#3e495d]/30"
              >
                {/* Plaid Brand header */}
                <header className="px-5 py-4 bg-surface border-b border-outline-variant/15 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center font-black text-black text-xs tracking-tighter">
                      P
                    </div>
                    <span className="text-sm font-black text-white uppercase tracking-wider">PLAID GATEWAY</span>
                  </div>
                  
                  <button 
                    onClick={() => setIsLinkingWizard(false)}
                    className="p-1 text-on-surface-variant hover:text-white rounded-full hover:bg-surface-bright"
                  >
                    <Icons.X className="w-4.5 h-4.5" />
                  </button>
                </header>

                {/* Wizard main slider space */}
                <div className="p-5 flex-1 min-h-[300px] flex flex-col justify-center">
                  
                  {/* STEP 1: Select Institution */}
                  {wizardStep === 'select-bank' && (
                    <div className="space-y-4">
                      <div className="text-center space-y-1">
                        <h3 className="text-sm font-black text-on-surface uppercase tracking-wide">Select your Bank</h3>
                        <p className="text-[11px] text-on-surface-variant">Choose a partner integration system below</p>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        {[
                          { name: 'Chase Bank', color: 'bg-blue-600/90 text-white hover:bg-blue-600', icon: <Icons.Hexagon className="w-4 h-4 text-white" /> },
                          { name: 'Wells Fargo', color: 'bg-red-700/90 text-white hover:bg-red-700', icon: <Icons.Crown className="w-4 h-4 text-yellow-400" /> },
                          { name: 'American Express', color: 'bg-cyan-700/90 text-white hover:bg-cyan-700', icon: <Icons.Box className="w-4 h-4 text-cyan-200" /> },
                          { name: 'Bank of America', color: 'bg-red-600/90 text-white hover:bg-red-600', icon: <Icons.Award className="w-4 h-4 text-white" /> },
                          { name: 'Fidelity Investments', color: 'bg-emerald-700/90 text-white hover:bg-emerald-700', icon: <Icons.Compass className="w-4 h-4 text-green-200" /> },
                          { name: 'Capital One', color: 'bg-indigo-600/90 text-white hover:bg-indigo-600', icon: <Icons.Layers className="w-4 h-4 text-indigo-200" /> },
                        ].map((b) => (
                          <button 
                            key={b.name}
                            onClick={() => handleSelectWizardBank(b.name)}
                            className={`p-3 rounded-xl border border-outline-variant/10 text-xs font-bold text-left flex items-center gap-2 transition-all active:scale-95 ${b.color}`}
                          >
                            {b.icon}
                            {b.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* STEP 2: Credentials Login */}
                  {wizardStep === 'auth-login' && (
                    <form onSubmit={handleWizardLoginSubmit} className="space-y-4">
                      <div className="text-center space-y-1">
                        <span className="text-[10px] bg-primary/10 text-primary border border-primary/25 px-2 py-0.5 rounded-full font-bold uppercase">
                          {selectedBank}
                        </span>
                        <h3 className="text-sm font-bold text-on-surface">Enter Online Banking logs</h3>
                        <p className="text-[10px] text-on-surface-variant italic">
                          Safe-sandbox shield: enter mock passwords only
                        </p>
                      </div>

                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-on-surface-variant uppercase tracking-wider pl-0.5">Online ID</label>
                          <input 
                            type="text"
                            required
                            placeholder="e.g., alex_morgan"
                            value={mockUsername}
                            onChange={(e) => setMockUsername(e.target.value)}
                            className="w-full py-2.5 px-3 bg-[#0d2138] rounded-xl text-xs text-on-surface border border-outline-variant/30 focus:outline-none focus:border-primary font-semibold"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-on-surface-variant uppercase tracking-wider pl-0.5">Secure Password</label>
                          <input 
                            type="password"
                            required
                            placeholder="••••••••"
                            value={mockPassword}
                            onChange={(e) => setMockPassword(e.target.value)}
                            className="w-full py-2.5 px-3 bg-[#0d2138] rounded-xl text-xs text-on-surface border border-outline-variant/30 focus:outline-none focus:border-primary"
                          />
                        </div>
                      </div>

                      <button 
                        type="submit"
                        className="w-full py-3 bg-primary text-[#002f56] font-bold text-xs rounded-xl hover:opacity-95 transition-all text-center uppercase tracking-wider"
                      >
                        Authenticate Link
                      </button>
                    </form>
                  )}

                  {/* STEP 3: OTP Code verification */}
                  {wizardStep === 'otp-verify' && (
                    <form onSubmit={handleOtpSubmit} className="space-y-4">
                      <div className="text-center space-y-1">
                        <Icons.Smartphone className="w-8 h-8 text-tertiary mx-auto mb-1 animate-bounce" />
                        <h3 className="text-sm font-bold text-on-surface">Security MFA Code</h3>
                        <p className="text-[10px] text-on-surface-variant">We dispatched a 6-digit verification key to your profile</p>
                      </div>

                      <div className="space-y-2">
                        <input 
                          type="text"
                          maxLength={6}
                          required
                          value={mockOtp}
                          onChange={(e) => setMockOtp(e.target.value.replace(/\D/g, ''))}
                          className={`w-full py-3 px-3 bg-[#0d2138] rounded-xl text-sm font-bold text-center tracking-widest text-primary border focus:outline-none ${
                            otpError ? 'border-red-400 focus:border-red-400' : 'border-outline-variant/30 focus:border-primary'
                          }`}
                          placeholder="XXXXXX"
                        />
                        <p className="text-center text-[10px] text-[#bec6e0]/60 uppercase tracking-widest">
                          Sim-Hint: Enter <strong className="text-tertiary font-mono">483294</strong>
                        </p>
                      </div>

                      <button 
                        type="submit"
                        className="w-full py-3 bg-primary text-[#002f56] font-bold text-xs rounded-xl hover:opacity-95 transition-all text-center uppercase tracking-wider"
                      >
                        Confirm Security Key
                      </button>
                    </form>
                  )}

                  {/* STEP 4: Choose accounts to synchronize */}
                  {wizardStep === 'selecting-accounts' && (
                    <div className="space-y-4">
                      <div className="text-center space-y-1">
                        <h3 className="text-sm font-bold text-on-surface">Select accounts to fetch</h3>
                        <p className="text-[10px] text-on-surface-variant">Check which accounts will sync balances</p>
                      </div>

                      <div className="space-y-2">
                        {wizardAccounts.map((acc, index) => (
                          <div 
                            key={acc.id}
                            onClick={() => {
                              const updated = [...wizardAccounts];
                              updated[index].checked = !updated[index].checked;
                              setWizardAccounts(updated);
                            }}
                            className={`p-3 rounded-xl border text-left flex items-center justify-between cursor-pointer transition-all ${
                              acc.checked ? 'bg-primary/5 border-primary text-on-surface' : 'bg-transparent border-outline-variant/20 text-on-surface-variant'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <div className={`w-4 h-4 rounded border flex items-center justify-center ${acc.checked ? 'bg-primary border-primary text-black' : 'border-outline-variant'}`}>
                                {acc.checked && <Icons.Check className="w-3 h-3 stroke-[3]" />}
                              </div>
                              <span className="text-xs font-bold">{acc.name}</span>
                            </div>
                            <span className="text-xs font-bold font-mono text-primary">${acc.balance.toLocaleString('en-US')}</span>
                          </div>
                        ))}
                      </div>

                      <button 
                        onClick={finishPlaidLinking}
                        className="w-full py-3 bg-[#4edea3] text-[#003824] font-bold text-xs rounded-xl hover:opacity-95 transition-all text-center uppercase tracking-wider"
                      >
                        Sync Selected Assets
                      </button>
                    </div>
                  )}

                  {/* STEP 5: Loading Progress */}
                  {wizardStep === 'loading' && (
                    <div className="flex flex-col items-center justify-center space-y-4">
                      <div className="w-12 h-12 rounded-full border-4 border-[#3e495d]/30 border-t-primary animate-spin"></div>
                      <p className="text-xs text-on-surface-variant font-bold animate-pulse uppercase tracking-wider">
                        Locking secure token and import feeds...
                      </p>
                    </div>
                  )}

                  {/* STEP 6: Successful result */}
                  {wizardStep === 'success' && (
                    <div className="text-center space-y-4">
                      <div className="w-14 h-14 rounded-full bg-[#4edea3]/20 border border-[#4edea3]/40 flex items-center justify-center text-[#4edea3] mx-auto">
                        <Icons.CheckCircle className="w-8 h-8" />
                      </div>

                      <div className="space-y-1">
                        <h3 className="text-sm font-black text-on-surface uppercase">Asset Sync Finished!</h3>
                        <p className="text-xs text-on-surface-variant">
                          Your account balance increased by <b className="text-[#4edea3] font-mono">${(wizardAccounts.filter(a => a.checked).reduce((s, a) => s + a.balance, 0)).toLocaleString()}</b>.
                        </p>
                      </div>

                      <button 
                        onClick={() => {
                          setIsLinkingWizard(false);
                          triggerFeedback(`${selectedBank} synchronizer pipeline online.`);
                        }}
                        className="w-full py-2.5 bg-surface-bright text-on-surface text-xs font-bold rounded-xl active:scale-95 transition-all"
                      >
                        Return to Vault
                      </button>
                    </div>
                  )}

                </div>
              </motion.div>

            </div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  /* ---------------------- SUBVIEW: NOTIFICATION PRIVACY PREFERENCES ---------------------- */
  if (activeSubView === 'notif') {
    return (
      <div className="space-y-6 pb-24 animate-slide-up relative">
        <AnimatePresence>
          {activeFeedback && (
            <motion.div 
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.9 }}
              className="fixed top-8 left-1/2 -translate-x-1/2 bg-surface-bright text-[#d4e4fa] px-5 py-3 rounded-full shadow-lg border border-primary/25 text-xs font-semibold tracking-wide flex items-center gap-2 z-[200] max-w-sm whitespace-nowrap"
            >
              <Icons.Sparkles className="w-4 h-4 text-[#4edea3]" />
              {activeFeedback}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-3 px-1">
          <button 
            onClick={() => setActiveSubView('profile')}
            className="p-2 bg-surface-container rounded-full border border-outline-variant/30 text-on-surface hover:text-primary hover:bg-surface-bright transition-all active:scale-90"
            aria-label="Back"
          >
            <Icons.ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-base font-extrabold text-on-surface uppercase tracking-wide">Notifications</h2>
            <p className="text-[10px] text-on-surface-variant font-medium tracking-wide">ALERTS & SPENDING DISPATCHES</p>
          </div>
        </div>

        {/* Stateful Switches Section */}
        <section className="space-y-4">
          
          {/* Toggle 1: Push Notices */}
          <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#bec6e0]/10 flex items-center justify-center text-[#bec6e0]">
                <Icons.Bell className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-on-surface">System Push Alerts</h4>
                <p className="text-[11px] text-on-surface-variant mt-0.5">Real-time alerts on budget warnings</p>
              </div>
            </div>
            
            <button 
              onClick={() => {
                const nextPrefs = { ...notifPrefs, pushAlerts: !notifPrefs.pushAlerts };
                saveNotifPrefs(nextPrefs);
                triggerFeedback(nextPrefs.pushAlerts ? 'Push alerts enabled' : 'Push alerts quieted');
              }}
              className={`w-11 h-6 rounded-full p-1 transition-colors duration-200 ${notifPrefs.pushAlerts ? 'bg-[#4edea3]' : 'bg-surface-bright'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-[#051424] transition-transform duration-200 ${notifPrefs.pushAlerts ? 'translate-x-5' : 'translate-x-0'}`}></div>
            </button>
          </div>

          {/* Toggle 2: Weekly Digest */}
          <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#bec6e0]/10 flex items-center justify-center text-[#bec6e0]">
                <Icons.Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-on-surface">Weekly Balance Digest</h4>
                <p className="text-[11px] text-on-surface-variant mt-0.5">Send overall spend intelligence metrics</p>
              </div>
            </div>
            
            <button 
              onClick={() => {
                const nextPrefs = { ...notifPrefs, weeklyDigest: !notifPrefs.weeklyDigest };
                saveNotifPrefs(nextPrefs);
                triggerFeedback(nextPrefs.weeklyDigest ? 'Weekly summary active' : 'Weekly summary deactivated');
              }}
              className={`w-11 h-6 rounded-full p-1 transition-colors duration-200 ${notifPrefs.weeklyDigest ? 'bg-[#4edea3]' : 'bg-surface-bright'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-[#051424] transition-transform duration-200 ${notifPrefs.weeklyDigest ? 'translate-x-5' : 'translate-x-0'}`}></div>
            </button>
          </div>

          {/* Stateful SLIDER: Spending Warning Budget Ceiling */}
          <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/10 flex flex-col space-y-3">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-tertiary/10 flex items-center justify-center text-tertiary">
                  <Icons.Percent className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-on-surface">Spending Alarm Level</h4>
                  <p className="text-[11px] text-on-surface-variant mt-0.5">Warning is triggered past this percent</p>
                </div>
              </div>

              <span className="text-sm font-black text-tertiary font-mono bg-tertiary/10 px-2.5 py-1 rounded-lg border border-tertiary/30">
                {notifPrefs.spendingAlertLimit}%
              </span>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <span className="text-[10px] text-on-surface-variant font-bold">50%</span>
              <input 
                type="range"
                min="50"
                max="100"
                value={notifPrefs.spendingAlertLimit}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  saveNotifPrefs({ ...notifPrefs, spendingAlertLimit: val });
                }}
                className="flex-1 accent-[#4edea3] h-1.5 bg-[#0d2138] rounded-lg cursor-pointer"
              />
              <span className="text-[10px] text-[#4edea3] font-bold">100%</span>
            </div>
          </div>

          {/* Toggle 3: Geographic Fraud Alert */}
          <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-error/10 flex items-center justify-center text-[#ffdad6]">
                <Icons.Locate className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-on-surface">Anomalous Location Lock</h4>
                <p className="text-[11px] text-on-surface-variant mt-0.5">Flag payments out of hometown perimeter</p>
              </div>
            </div>
            
            <button 
              onClick={() => {
                const nextPrefs = { ...notifPrefs, fraudShield: !notifPrefs.fraudShield };
                saveNotifPrefs(nextPrefs);
                triggerFeedback(nextPrefs.fraudShield ? 'Location shield ACTIVE' : 'Location check bypassed');
              }}
              className={`w-11 h-6 rounded-full p-1 transition-colors duration-200 ${notifPrefs.fraudShield ? 'bg-[#4edea3]' : 'bg-surface-bright'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-[#051424] transition-transform duration-200 ${notifPrefs.fraudShield ? 'translate-x-5' : 'translate-x-0'}`}></div>
            </button>
          </div>

          {/* Toggle 4: Transaction summaries to email */}
          <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#bec6e0]/10 flex items-center justify-center text-[#bec6e0]">
                <Icons.Mail className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-on-surface">Email Dispatch Updates</h4>
                <p className="text-[11px] text-on-surface-variant mt-0.5">Recurrent emails on account activity</p>
              </div>
            </div>
            
            <button 
              onClick={() => {
                const nextPrefs = { ...notifPrefs, emailNotifs: !notifPrefs.emailNotifs };
                saveNotifPrefs(nextPrefs);
                triggerFeedback(nextPrefs.emailNotifs ? 'Email alerts enabled' : 'Mailing muted');
              }}
              className={`w-11 h-6 rounded-full p-1 transition-colors duration-200 ${notifPrefs.emailNotifs ? 'bg-[#4edea3]' : 'bg-surface-bright'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-[#051424] transition-transform duration-200 ${notifPrefs.emailNotifs ? 'translate-x-5' : 'translate-x-0'}`}></div>
            </button>
          </div>

        </section>
      </div>
    );
  }

  /* ---------------------- SUBVIEW: HELP & SUPPORT DESK ---------------------- */
  if (activeSubView === 'support') {
    return (
      <div className="space-y-6 pb-24 animate-slide-up relative">
        <AnimatePresence>
          {activeFeedback && (
            <motion.div 
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.9 }}
              className="fixed top-8 left-1/2 -translate-x-1/2 bg-surface-bright text-[#d4e4fa] px-5 py-3 rounded-full shadow-lg border border-primary/25 text-xs font-semibold tracking-wide flex items-center gap-2 z-[200] max-w-sm whitespace-nowrap"
            >
              <Icons.Sparkles className="w-4 h-4 text-[#4edea3]" />
              {activeFeedback}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-3 px-1">
          <button 
            onClick={() => setActiveSubView('profile')}
            className="p-2 bg-surface-container rounded-full border border-outline-variant/30 text-on-surface hover:text-primary hover:bg-surface-bright transition-all active:scale-90"
            aria-label="Back"
          >
            <Icons.ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-base font-extrabold text-on-surface uppercase tracking-wide">Help & Support</h2>
            <p className="text-[10px] text-on-surface-variant font-medium tracking-wide">SYSTEM USER DESK ASSISTANT</p>
          </div>
        </div>

        {/* Searching FAQ section */}
        <section className="space-y-3.5">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-on-surface-variant">
              <Icons.Search className="w-4 h-4" />
            </span>
            <input 
              type="text"
              placeholder="Search knowledge support articles..."
              value={faqSearch}
              onChange={(e) => setFaqSearch(e.target.value)}
              className="w-full py-3 pl-10 pr-4 bg-surface-container rounded-xl text-xs text-on-surface border border-outline-variant/20 focus:outline-none focus:ring-1 focus:ring-primary font-medium"
            />
          </div>

          {/* Interactive FAQ list */}
          <div className="bg-surface-container rounded-xl overflow-hidden border border-outline-variant/15">
            {filteredFaqs.length === 0 ? (
              <p className="p-5 text-center text-xs text-on-surface-variant font-medium">
                No matching help articles found. Generate a support ticket below!
              </p>
            ) : (
              filteredFaqs.map((faq, idx) => {
                const isOpen = activeFaqIndex === idx;
                return (
                  <div key={idx} className="border-b border-outline-variant/10 last:border-0">
                    <button 
                      onClick={() => setActiveFaqIndex(isOpen ? null : idx)}
                      className="w-full p-4 text-left flex justify-between items-center text-xs font-bold text-on-surface hover:bg-[#2c3a4c]/20 transition-colors"
                    >
                      <span>{faq.q}</span>
                      <Icons.ChevronDown className={`w-4 h-4 text-on-surface-variant transition-transform duration-200 ${isOpen ? 'rotate-180 text-primary' : ''}`} />
                    </button>
                    
                    <AnimatePresence>
                      {isOpen && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="px-4 pb-4 overflow-hidden"
                        >
                          <p className="text-[11px] text-on-surface-variant leading-relaxed bg-[#0d2138] p-3 rounded-lg border border-outline-variant/10">
                            {faq.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Stateful Support Ticket Creator */}
        <section className="p-4.5 rounded-2xl glass-card space-y-4">
          <div className="flex items-center gap-1.5 border-b border-outline-variant/10 pb-2">
            <Icons.PlusSquare className="w-4.5 h-4.5 text-tertiary" />
            <h4 className="text-xs font-black text-[#aeb9d0] uppercase tracking-wider">Configure New Ticket</h4>
          </div>

          <form onSubmit={handleCreateTicket} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-on-surface-variant uppercase tracking-wider">Inquiry Topic</label>
                <select 
                  value={ticketCategory}
                  onChange={(e) => setTicketCategory(e.target.value)}
                  className="w-full py-2.5 px-3 bg-surface-container rounded-xl text-xs text-on-surface border border-outline-variant/20 focus:outline-none"
                >
                  <option value="System Bug">System Bug</option>
                  <option value="Budget Alert Query">Budget Alert Query</option>
                  <option value="Bank Connector Error">Bank Connector Error</option>
                  <option value="Privacy Request">Privacy Request</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-on-surface-variant uppercase tracking-wider">Brief Subject</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g., Ledger duplication"
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  className="w-full py-2.5 px-3 bg-surface-container rounded-xl text-xs text-on-surface border border-outline-variant/20 focus:outline-none focus:border-primary font-medium"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-bold text-on-surface-variant uppercase tracking-wider pl-0.5">Detailed Summary</label>
              <textarea 
                required
                rows={3}
                placeholder="Give descriptive traces of what went wrong so the sandbox bot can run diagnostic audits..."
                value={ticketDesc}
                onChange={(e) => setTicketDesc(e.target.value)}
                className="w-full py-2.5 px-3 bg-surface-container rounded-xl text-xs text-on-surface border border-outline-variant/20 focus:outline-none focus:border-primary leading-relaxed"
              ></textarea>
            </div>

            <button 
              type="submit"
              className="w-full py-3 bg-[#4edea3] text-[#003824] hover:bg-opacity-95 font-bold text-xs uppercase rounded-xl transition-all active:scale-95 text-center flex items-center justify-center gap-1.5 shadow-md"
            >
              <Icons.Send className="w-3.5 h-3.5" />
              Submit Help Ticket
            </button>
          </form>
        </section>

        {/* Stateful Case Logs list view */}
        <section className="space-y-3">
          <h3 className="text-[10px] font-black text-[#aeb9d0] uppercase tracking-widest pl-1">
            Logged Cases ({supportTickets.length})
          </h3>

          <div className="flex flex-col gap-3">
            {supportTickets.map((tkt) => (
              <div 
                key={tkt.id}
                className="p-4 rounded-xl bg-surface-container border border-outline-variant/15 space-y-3"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[9px] font-black text-tertiary uppercase tracking-wider font-mono">
                      {tkt.id} • {tkt.category}
                    </span>
                    <h4 className="text-xs font-extrabold text-on-surface mt-0.5">{tkt.subject}</h4>
                  </div>
                  
                  <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${
                    tkt.status === 'Replied' ? 'bg-[#4edea3]/10 text-[#4edea3] border border-[#4edea3]/30' : 'bg-yellow-400/10 text-yellow-300 border border-yellow-400/30'
                  }`}>
                    {tkt.status}
                  </span>
                </div>

                <p className="text-[11px] text-on-surface-variant leading-relaxed">
                  {tkt.desc}
                </p>

                {/* Sub replies inside ticket */}
                {tkt.replies.length > 0 && (
                  <div className="pt-2.5 border-t border-outline-variant/10 space-y-2">
                    {tkt.replies.map((rep, rIdx) => (
                      <div 
                        key={rIdx}
                        className="p-3 bg-[#0d2138] rounded-lg border border-[#3e495d]/20 text-[10.5px] text-[#bec6e0] leading-relaxed"
                      >
                        {rep}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

      </div>
    );
  }

  /* ---------------------- DEFAULT VIEW: PROFILE SETTINGS GRID ---------------------- */
  return (
    <div className="space-y-6 pb-24 animate-slide-up relative">

      <AnimatePresence>
        {activeFeedback && (
          <motion.div 
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-8 left-1/2 -translate-x-1/2 bg-surface-bright text-[#d4e4fa] px-5 py-3 rounded-full shadow-lg border border-primary/25 text-xs font-semibold tracking-wide flex items-center gap-2 z-[200] max-w-sm whitespace-nowrap"
          >
            <Icons.Sparkles className="w-4 h-4 text-[#4edea3]" />
            {activeFeedback}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Profile Hero Avatar section */}
      <section className="flex flex-col items-center pt-2">
        <div className="relative mb-4">
          <div className="w-28 h-28 rounded-full p-1 bg-gradient-to-tr from-tertiary to-[#bec6e0] shadow-lg">
            <div className="w-full h-full rounded-full overflow-hidden border-4 border-surface">
              <img 
                src={profile.avatarUrl} 
                alt="Alex Morgan Avatar" 
                className="w-full h-full object-cover select-none"
              />
            </div>
          </div>
          <button 
            onClick={() => setIsEditing(true)}
            className="absolute bottom-0 right-0 bg-[#bec6e0] text-[#283044] p-2 rounded-full shadow-md active:scale-90 hover:opacity-95 transition-all"
            title="Edit Profile"
          >
            <Icons.Edit3 className="w-4 h-4" />
          </button>
        </div>

        <h2 className="text-xl font-bold text-on-surface">{profile.name}</h2>
        <p className="text-xs text-on-surface-variant font-medium mt-1">{profile.email}</p>
      </section>

      {/* Profile Statistics Cards row */}
      <section>
        <h3 className="text-[10px] font-black text-[#aeb9d0] uppercase tracking-widest pl-1 mb-3">
          Statistics
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="glass-card p-4 rounded-xl flex flex-col gap-1.5 shadow-md">
            <Icons.Calendar className="w-5 h-5 text-tertiary" />
            <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mt-1">
              Member since
            </span>
            <span className="text-base font-black text-on-surface text-tertiary">
              {profile.memberSince}
            </span>
          </div>

          <div className="glass-card p-4 rounded-xl flex flex-col gap-1.5 shadow-md">
            <Icons.Wallet className="w-5 h-5 text-[#bec6e0]" />
            <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mt-1">
              Total Savings
            </span>
            <span className="text-base font-black text-on-surface font-sans">
              {security.privacyMode ? '••••' : `$${profile.totalSavings.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
            </span>
          </div>
        </div>
      </section>

      {/* Settings list buttons */}
      <section className="space-y-3">
        <h3 className="text-[10px] font-black text-[#aeb9d0] uppercase tracking-widest pl-1">
          Settings
        </h3>
        <div className="flex flex-col gap-2.5">
          {settingsOptions.map((opt) => (
            <button 
              key={opt.id}
              onClick={opt.action}
              className="w-full flex items-center justify-between p-4 glass-card rounded-xl hover:bg-[#2c3a4c]/50 transition-colors active:scale-[0.99] border border-white/5 active:bg-white/5 animate-slide-up"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-surface-container-high flex items-center justify-center">
                  {opt.icon}
                </div>
                <span className="text-sm font-semibold text-on-surface">
                  {opt.label}
                </span>
              </div>
              <Icons.ChevronRight className="w-4 h-4 text-on-surface-variant" />
            </button>
          ))}
        </div>
      </section>

      {/* Reset Cache/Log Out Button */}
      <section className="pt-2">
        <button 
          onClick={handleLogoutSim}
          className="w-full h-14 bg-error-container hover:bg-red-400 hover:text-red-950 font-bold text-sm text-[#ffdad6] rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all duration-200 cursor-pointer shadow-lg hover:shadow-red-500/10"
        >
          <Icons.RefreshCw className="w-4 h-4" />
          Reset Defaults
        </button>
        <p className="text-center text-[10px] font-semibold text-on-surface-variant mt-4 opacity-50 uppercase tracking-widest select-none">
          Version 2.4.1 (Stable)
        </p>
      </section>

      {/* Edit Profile pop-up overlay drawer */}
      <AnimatePresence>
        {isEditing && (
          <div className="fixed inset-0 bg-[#051424]/85 backdrop-blur-md z-[100] flex items-center justify-center p-6 animate-fade-in">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card w-full max-w-sm rounded-2xl p-6 flex flex-col space-y-4 border border-white/10"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-base font-extrabold text-on-surface flex items-center gap-1.5 uppercase tracking-wide">
                  <Icons.Settings className="w-5 h-5 text-primary" /> Edit Account
                </h3>
                <button onClick={() => setIsEditing(false)} className="text-on-surface-variant hover:text-white">
                  <Icons.X className="w-4 h-4" />
                </button>
              </div>

              {/* Name field */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Account name</label>
                <input 
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full py-3 px-4 bg-surface-container rounded-xl text-sm font-semibold text-on-surface border border-outline-variant/20 focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="Insert full name"
                />
              </div>

              {/* Email field */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Email address</label>
                <input 
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full py-3 px-4 bg-surface-container rounded-xl text-sm font-semibold text-on-surface border border-[#3e495d] focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="alex.morgan@domain.com"
                />
              </div>

              {/* Total Savings field */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Total Savings Balance</label>
                <input 
                  type="number"
                  value={savingsInput}
                  onChange={(e) => setSavingsInput(e.target.value)}
                  className="w-full py-3 px-4 bg-surface-container rounded-xl text-sm font-semibold text-on-surface border border-outline-variant/20 focus:outline-none focus:ring-1 focus:ring-primary font-mono"
                  placeholder="Savings Balance"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button 
                  onClick={() => setIsEditing(false)} 
                  className="py-3 bg-surface-bright text-xs font-semibold text-on-surface rounded-full active:scale-95 transition-all text-center"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSaveProfile} 
                  className="py-3 bg-[#4edea3] text-[#003824] text-xs font-semibold rounded-full hover:bg-opacity-80 active:scale-95 transition-all text-center font-bold"
                >
                  Apply Changes
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
